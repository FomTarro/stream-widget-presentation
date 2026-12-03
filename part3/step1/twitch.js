var socket = new WebSocket('ws://localhost:3000');
socket.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    console.log(data);
}