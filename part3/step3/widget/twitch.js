var socket = new WebSocket('ws://localhost:3000');
socket.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    console.log(data);
    if('channel.chat.message' === data.metadata.subscription_type){
        const username = data.payload.event.chatter_user_name;
        const li = document.createElement('li');
        for(const fragment of data.payload.event.message.fragments){
            console.log(fragment);
            if('text' === fragment.type){
                const span = document.createElement('span');
                span.innerText = fragment.text;
                li.appendChild(span)
            }else if('emote' === fragment.type){
                const url = `https://static-cdn.jtvnw.net/emoticons/v2/${fragment.emote.id}/default/dark/1.0`;
                const img = document.createElement('img');
                img.src = url;
                li.appendChild(img);
            }
        }
        document.getElementById('chat').appendChild(li);
    }
}