const appEvents = require('../events/appEvents');

function setupChat(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join_room', (room = 'general') => {
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
    });

    socket.on('send_message', ({ room = 'general', username = 'Anonymous', message }) => {
      if (!message) return;

      const payload = {
        room,
        username,
        message,
        timestamp: new Date().toISOString(),
      };

      appEvents.emit('chat:message', payload);
      io.to(room).emit('receive_message', payload);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = setupChat;
