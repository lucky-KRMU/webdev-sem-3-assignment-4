const express = require('express');
const { readCollection, writeCollection, generateId } = require('../utils/store');
const { authenticateToken } = require('../middleware/auth');
const appEvents = require('../events/appEvents');

const router = express.Router();

router.use(authenticateToken);

router.get('/', (req, res) => {
  const notes = readCollection('notes');
  const visibleNotes =
    req.user.role === 'admin'
      ? notes
      : notes.filter((note) => note.owner === req.user.id);

  return res.status(200).json(visibleNotes);
});

router.post('/', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required' });
  }

  const now = new Date().toISOString();
  const newNote = {
    _id: generateId(),
    title,
    content,
    owner: req.user.id,
    createdAt: now,
    updatedAt: now,
  };

  const notes = readCollection('notes');
  notes.push(newNote);
  writeCollection('notes', notes);

  appEvents.emit('note:created', { noteId: newNote._id, owner: req.user.id });

  return res.status(201).json(newNote);
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;

  const notes = readCollection('notes');
  const index = notes.findIndex((n) => n._id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Note not found' });
  }

  const note = notes[index];
  if (note.owner !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: not the note owner' });
  }

  notes[index] = {
    ...note,
    title: title !== undefined ? title : note.title,
    content: content !== undefined ? content : note.content,
    updatedAt: new Date().toISOString(),
  };

  writeCollection('notes', notes);
  appEvents.emit('note:updated', { noteId: id, owner: req.user.id });

  return res.status(200).json(notes[index]);
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;

  const notes = readCollection('notes');
  const index = notes.findIndex((n) => n._id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Note not found' });
  }

  const note = notes[index];
  if (note.owner !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: not the note owner' });
  }

  notes.splice(index, 1);
  writeCollection('notes', notes);
  appEvents.emit('note:deleted', { noteId: id, owner: req.user.id });

  return res.status(200).json({ message: 'Note deleted' });
});

module.exports = router;
