const express = require('express');
const path = require('path')
const childProcess = require('node:child_process');
const fs = require('fs');
const { WebSocket, createServer } = require('http');
const { WebSocketServer } = require('ws');

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server: server });

const PORT = 3000;
const TOKEN_PATH = path.join(getFilePath(), 'config.json'); 

var token;
var refresh;
var client_id;
var client_secret;
var scopes;

var user_id;

app.get('/auth/twitch', async (req, res) => {
  const code = req.query.code;
  const newToken = await fetch('https://id.twitch.tv/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      'client_id': client_id,
      'client_secret': client_secret,
      'code': code,
      'grant_type': 'authorization_code',
      'redirect_uri': `http://localhost:${PORT}/auth/twitch`
    })
  });
  if(newToken.ok){
    const response = JSON.parse(await newToken.text());
    token = response.access_token;
    refresh = response.refresh_token;
    await validateToken();
    res.sendStatus(200);
  }else{
    res.sendStatus(newToken.status);
  }
});

server.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  await readToken();
});

function getFilePath(){
  return process.env.APPDATA || 
    (process.platform == 'darwin' 
    ? process.env.HOME + '/Library/Preferences' 
    : process.env.HOME + "/.local/share")
}

function writeToken(){
  fs.writeFileSync(TOKEN_PATH, JSON.stringify({
    token: token ?? 'NO_TOKEN',
    refresh: refresh ?? 'NO_REFRESH',
    client_id: client_id ?? 'NO_CLIENT_ID',
    client_secret: client_secret ?? 'NO_CLIENT_SECRET',
    scopes: scopes ?? ['user:read:chat']
  }, null, 2));
  //openUrl(TOKEN_PATH);
}

async function readToken(){
  if(fs.existsSync(TOKEN_PATH)){
    const content = JSON.parse(fs.readFileSync(TOKEN_PATH));
    token = content.token;
    refresh = content.refresh;
    client_id = content.client_id;
    client_secret = content.client_secret;
    scopes = content.scopes;
  }
  writeToken();
  await validateToken();
}

async function validateToken(){
  console.log('we are validating our token!');
  try{
    const validation = await fetch('https://id.twitch.tv/oauth2/validate',{
      method: 'GET',
      headers: {
        'Authorization': `OAuth ${token}`
      }
    });
    if(validation.ok){
      console.log('Token is valid!');
      const response = JSON.parse(await validation.text());
      user_id = response.user_id;
      writeToken();
      subscribeToEventSub();
    }else{
      throw validation.statusText
    }
  }catch(e){
    console.log("Token is invalid, trying refresh token...");
    try {
      const refresh = await fetch('', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          'client_id': client_id,
          'client_secret': client_secret,
          'grant_type': 'refresh_token',
          'refresh_token': refresh
        })
      });
      if(refresh.ok){
        const response = JSON.parse(await refresh.text());
        token = response.access_token;
        refresh = response.refresh_token;
        validateToken();
      }else{
        throw refresh.statusText;
      }
    }catch(e2){
      console.log('Refresh failed, requesting new token from user login!');
      openUrl(`https://id.twitch.tv/oauth2/authorize?client_id=${client_id}&response_type=code&scope=${encodeURIComponent(scopes)}&redirect_uri=http://localhost:${PORT}/auth/twitch`);
    }
  }
}

function openUrl(url){
  const command =
    process.platform === 'darwin' ? `open "${url}"` :
    process.platform === 'win32' ? `start "" "${url}"` :
    `xdg-open "${url}"`;
  childProcess.exec(command);
}

function subscribeToEventSub(){
  const sock = new WebSocket('wss://eventsub.wss.twitch.tv/ws');
  sock.onmessage = async (msg) => {
    const data = JSON.parse(msg.data);
    if('session_welcome' === data.metadata.message_type){
      const id = data.payload.session.id;
      console.log("EventSub ID received!");
      const subscription = await fetch('https://api.twitch.tv/helix/eventsub/subscriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Client-Id': client_id,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type: "channel.chat.message",
          version: 1,
          condition: {
            broadcaster_user_id:  user_id,
            user_id: user_id,
          },
          transport: {
            method: "websocket",
            session_id: id
          }
        })
      });
      console.log(await subscription.text());
    }else if('notification' === data.metadata.message_type){
      console.log(data.payload);
      for(const client of wss.clients){
        client.send(JSON.stringify(data));
      }
    }
  }
}