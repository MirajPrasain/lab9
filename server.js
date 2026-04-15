const express = require('express');
const app = express();
const server = require('http').Server(app);
const io = require('socket.io')(server);
const { v4: uuidv4 } = require('uuid');
const { PeerServer } = require('peer');

// Initialize PeerJS server on port 3001
const peerServer = PeerServer({ port: 3001, path: '/' });

app.set('view engine', 'ejs');
app.use(express.static('public'));

// Root route: Renders the sleek home lobby!
app.get('/', (req, res) => {
  res.render('home');
});

// Create a new meeting: Generates UUID and redirects
app.get('/create-meeting', (req, res) => {
  res.redirect(`/${uuidv4()}`);
});

// Room route: Renders the room view with the generated Room ID
app.get('/:room', (req, res) => {
  res.render('room', { roomId: req.params.room });
});

// Socket.io connection logic
io.on('connection', socket => {
  // Event listener for when a user joins a room
  socket.on('join-room', (roomId, userId) => {
    socket.join(roomId); // Connect to the specific room
    // Broadcast to everyone else in the room that a user connected
    socket.to(roomId).emit('user-connected', userId);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`PeerJS Server is running on port 3001`);
});
