require('dotenv').config();
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
const setupChat = require('./socket/chat');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Secure Connect and Communication Platform API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

setupChat(io);

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });
}

module.exports = { app, server, io };
