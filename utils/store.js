const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');

function ensureFile(filePath) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf8');
  }
}

function readCollection(name) {
  const filePath = path.join(DATA_DIR, `${name}.json`);
  ensureFile(filePath);
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw || '[]');
}

function writeCollection(name, items) {
  const filePath = path.join(DATA_DIR, `${name}.json`);
  ensureFile(filePath);
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
}

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = {
  readCollection,
  writeCollection,
  generateId,
};
