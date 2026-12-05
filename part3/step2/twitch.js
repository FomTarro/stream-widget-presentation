function connect() {
    var socket = new WebSocket('ws://localhost:3000');
    socket.onmessage = (msg) => {
        const data = JSON.parse(msg.data);
        console.log(data);
        // Filter for chat messages
        if('channel.chat.message' === data.metadata.subscription_type){
            // Create a chat message container
            const li = document.createElement('li');
            li.classList.add('chat-message');
            // Get the username to prepend
            const username = data.payload.event.chatter_user_name;
            const userSpan = document.createElement('span');
            userSpan.innerText = username + ": "
            userSpan.style.color = data.payload.event.color;
            userSpan.classList.add('chat-username');
            li.appendChild(userSpan);
            // Iterate over the message content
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