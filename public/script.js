const socket = io('/');
const videoGrid = document.getElementById('video-grid');
const myVideo = document.createElement('video');
myVideo.muted = true; // Mute ourselves so we don't hear our own echo

let myVideoStream;

// 1. Initialize PeerJS client
const peer = new Peer(undefined, {
    host: '/',
    port: '3001'
});

// 2. Request Camera and Microphone
navigator.mediaDevices.getUserMedia({
    video: true,
    audio: true
}).then(stream => {
    myVideoStream = stream;
    addVideoStream(myVideo, stream); // Add our own video

    // 3. Answer incoming calls from new users
    peer.on('call', call => {
        // Answer the call with our own stream
        call.answer(stream);
        
        const video = document.createElement('video');
        // When they send back their stream, add it to our grid!
        call.on('stream', userVideoStream => {
            addVideoStream(video, userVideoStream);
        });
    });

    // 4. Listen for when a new user joins
    socket.on('user-connected', userId => {
        console.log("New user joined, connecting to: " + userId);
        connectToNewUser(userId, stream);
    });
});

// 5. Connect to the new user who joined
function connectToNewUser(userId, stream) {
    // We initiate a PeerJS call to their ID, sending our stream
    const call = peer.call(userId, stream);
    const video = document.createElement('video');
    
    // When they answer and send their stream, add it
    call.on('stream', userVideoStream => {
        addVideoStream(video, userVideoStream);
    });

    // If they leave, remove their video from the grid
    call.on('close', () => {
        video.remove();
    });
}

// Emits to Socket.io when we successfully get a PeerJS ID
peer.on('open', id => {
    socket.emit('join-room', ROOM_ID, id);
});

function addVideoStream(video, stream) {
    video.srcObject = stream;
    video.addEventListener('loadedmetadata', () => {
        video.play();
    });
    videoGrid.append(video);
}

// --- UI Controls Logic ---

function toggleMute() {
    // Get the audio track from our local stream
    const audioTrack = myVideoStream.getAudioTracks()[0];
    
    // Toggle the .enabled property
    if (audioTrack.enabled) {
        audioTrack.enabled = false;
        document.getElementById('mute-button').innerText = "Unmute Microphone";
        document.getElementById('mute-button').classList.add('active'); // Turn red
    } else {
        audioTrack.enabled = true;
        document.getElementById('mute-button').innerText = "Mute Microphone";
        document.getElementById('mute-button').classList.remove('active');
    }
}

function toggleVideo() {
    // Get the video track from our local stream
    const videoTrack = myVideoStream.getVideoTracks()[0];
    
    // Toggle the .enabled property
    if (videoTrack.enabled) {
        videoTrack.enabled = false;
        document.getElementById('video-button').innerText = "Start Camera";
        document.getElementById('video-button').classList.add('active'); // Turn red
    } else {
        videoTrack.enabled = true;
        document.getElementById('video-button').innerText = "Stop Camera";
        document.getElementById('video-button').classList.remove('active');
    }
}
