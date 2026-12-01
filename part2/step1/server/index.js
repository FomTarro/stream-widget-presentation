const express = require('express');
const path = require('path')

const app = express();
const PORT = 3000;

// Serve everything inside the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

app.get('/auth/twitch', async (req, res) => {

});

app.listen(PORT, async () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});