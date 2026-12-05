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
                // Inspect the different fragment types
                console.log(fragment);
                if('text' === fragment.type){
                    // Handle text normally
                    const span = document.createElement('span');
                    span.innerText = fragment.text;
                    li.appendChild(span)
                }else if('emote' === fragment.type){
                    // Handle emotes as actual images!
                    const url = `https://static-cdn.jtvnw.net/emoticons/v2/${fragment.emote.id}/default/dark/1.0`;
                    const img = document.createElement('img');
                    img.src = url;
                    li.appendChild(img);
                }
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