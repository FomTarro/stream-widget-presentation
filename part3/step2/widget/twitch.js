var socket = new WebSocket('ws://localhost:3000');
socket.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    console.log(data);
    if('channel.chat.message' === data.metadata.subscription_type){
        const username = data.payload.event.chatter_user_name;
        const li = document.createElement('li');
        for(const fragment of data.payload.event.message.fragments){
            console.log(fragment);
            li.innerText += fragment.text;
        }
        document.getElementById('chat').appendChild(li);
    }
}