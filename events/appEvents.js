const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}

const appEvents = new AppEventEmitter();

appEvents.on('user:registered', ({ id, username, email }) => {
  console.log(`[EVENT] user:registered -> ${username} (${email}) [id=${id}]`);
});

appEvents.on('user:loggedIn', ({ id, username }) => {
  console.log(`[EVENT] user:loggedIn -> ${username} [id=${id}]`);
});

appEvents.on('note:created', ({ noteId, owner }) => {
  console.log(`[EVENT] note:created -> noteId=${noteId} by owner=${owner}`);
});

appEvents.on('note:updated', ({ noteId, owner }) => {
  console.log(`[EVENT] note:updated -> noteId=${noteId} by owner=${owner}`);
});

appEvents.on('note:deleted', ({ noteId, owner }) => {
  console.log(`[EVENT] note:deleted -> noteId=${noteId} by owner=${owner}`);
});

appEvents.on('chat:message', ({ room, username, message }) => {
  console.log(`[${room}] ${username}: ${message}`);
});

module.exports = appEvents;
