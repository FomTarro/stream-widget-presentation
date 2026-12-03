const express = require('express');
const { createServer } = require('http');

const app = express();
const server = createServer(app);
const PORT = 3000;

app.get('/auth/twitch', async (req, res) => {

});

server.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});