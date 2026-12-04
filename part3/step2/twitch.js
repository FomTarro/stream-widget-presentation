function connect() {
    var socket = new WebSocket('ws://localhost:3000');
    socket.onmessage = (msg) => {
        const data = JSON.parse(msg.data);
        console.log(data);
        // Filter for chat messages
        if('channel.chat.message' === data.metadata.subscription_type){
            const username = data.payload.event.chatter_user_name;
            const li = document.createElement('li');
            const userSpan = document.createElement('span');
            userSpan.innerText = username + ":"
            li.appendChild(userSpan);
            for(const fragment of data.payload.event.message.fragments){
                // Print out the text in a list
                console.log(fragment);
                li.innerText += fragment.text;
            }
            document.getElementById('chat').appendChild(li);
        }
    }
    socket.onclose = () => {
        // Automatically reconnect after a second, if the connection closes
        setInterval(connect, 1000);
    }
}

connect();