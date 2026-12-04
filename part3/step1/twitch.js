function connect() {
    var socket = new WebSocket('ws://localhost:3000');
    socket.onmessage = (msg) => {
        // Inspect the incoming message
        const data = JSON.parse(msg.data);
        console.log(data);
    }
    socket.onclose = () => {
        // Automatically reconnect after a second, if the connection closes
        setInterval(connect, 1000);
    }
}

connect();