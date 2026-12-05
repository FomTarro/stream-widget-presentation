const express = require('express');
const { join, resolve } = require('path')
const { writeFileSync, existsSync, readFileSync } = require('fs');
const { createServer } = require('http');

// Create our HTTP and Websocket Servers
const app = express();
const server = createServer(app);

const PORT = 3000;

// Our configuration properties
var token;
var refresh;
var client_id;
var client_secret;
var scopes;

// Out user ID, which we will get from the token we generate
var user_id;

// The Redirect URI, for getting the token from Twitch
app.get('/auth/twitch', async (req, res) => {

});

// Start up our servers
server.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  await readConfig();
});

// Helper functions to read and write config data 
const CONFIG_PATH = join(getFilePath(), 'config.json'); 

function getFilePath(){
  return resolve('..');
  // return process.env.APPDATA || 
  //   (process.platform == 'darwin' 
  //   ? process.env.HOME + '/Library/Preferences' 
  //   : process.env.HOME + "/.local/share")
}

function writeConfig(){
  writeFileSync(CONFIG_PATH, JSON.stringify({
    token: token ?? 'NO_TOKEN',
    refresh: refresh ?? 'NO_REFRESH',
    client_id: client_id ?? 'NO_CLIENT_ID',
    client_secret: client_secret ?? 'NO_CLIENT_SECRET',
    scopes: scopes ?? ['user:read:chat']
  }, null, 2));
}

async function readConfig(){
  if(existsSync(CONFIG_PATH)){
    const content = JSON.parse(readFileSync(CONFIG_PATH));
    token = content.token;
    refresh = content.refresh;
    client_id = content.client_id;
    client_secret = content.client_secret;
    scopes = content.scopes;
  }
  writeConfig();
}