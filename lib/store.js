const fs = require('node:fs');
const path = require('node:path');
const defaults = require('./defaults');

const DATA_DIR = path.join(__dirname, '..', 'data');
const CONTENT = path.join(DATA_DIR, 'content.json');
const MESSAGES = path.join(DATA_DIR, 'messages.json');
const VISITS = path.join(DATA_DIR, 'visits.json');

fs.mkdirSync(DATA_DIR, { recursive: true });

function read(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return structuredClone(fallback);
    throw err;
  }
}

// Write to a temp file then rename, so a crash never leaves half a file.
function write(file, value) {
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(value, null, 2));
  fs.renameSync(`${file}.tmp`, file);
}

module.exports = {
  // Sections missing from an older save fall back to the defaults.
  getContent: () => ({ ...defaults, ...read(CONTENT, {}) }),
  saveContent: (content) => write(CONTENT, content),
  getVisits: () => read(VISITS, {}),
  saveVisits: (days) => write(VISITS, days),
  getMessages: () => read(MESSAGES, []),
  saveMessages: (messages) => write(MESSAGES, messages),
};
