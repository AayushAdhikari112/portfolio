const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const auth = require('./lib/auth');
const store = require('./lib/store');
const schema = require('./lib/schema');
const render = require('./lib/render');
const visits = require('./lib/visits');
const seo = require('./lib/seo');
const mail = require('./lib/mail');
const projectPage = require('./lib/project-page');

const PUBLIC = path.join(__dirname, 'public');
const UPLOADS = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });

const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; frame-ancestors 'none'",
  });
  next();
});

app.use(express.static(PUBLIC, { index: false }));
app.use('/uploads', express.static(UPLOADS));
app.use('/fonts', express.static(path.join(__dirname, 'node_modules', '@fontsource')));
app.use(express.json({ limit: '200kb' }));

// Allow `max` requests per IP in each time window.
function limit(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const entry = hits.get(req.ip);
    if (!entry || entry.reset <= now) hits.set(req.ip, { count: 1, reset: now + windowMs });
    else if (++entry.count > max) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    next();
  };
}

// Your own visits (while logged in) and crawlers are not counted.
const counts = (req) => !auth.isLoggedIn(req) && !/bot|crawl|spider|preview/i.test(req.get('user-agent') || '');

app.get('/', (req, res) => {
  if (req.method === 'GET' && counts(req)) visits.view();
  res.send(render(store.getContent()));
});
app.get('/projects/:slug', (req, res) => {
  const content = store.getContent();
  const project = projectPage.find(content, req.params.slug);
  if (!project) return res.status(404).type('text/plain').send('Project not found.');
  if (req.method === 'GET' && counts(req)) visits.project(project.title);
  res.send(projectPage.render(content, project));
});
app.get('/favicon.svg', (req, res) => res.type('image/svg+xml').send(seo.favicon(store.getContent())));
app.get('/robots.txt', (req, res) => res.type('text/plain').send(seo.robots()));
app.get('/sitemap.xml', (req, res) => {
  const xml = seo.sitemap(store.getContent().projects.map((p) => projectPage.slug(p.title)));
  if (!xml) return res.sendStatus(404);
  res.type('application/xml').send(xml);
});
app.post('/api/track', limit(60, 10 * 60 * 1000), (req, res) => {
  const title = req.body?.project;
  if (counts(req) && store.getContent().projects.some((p) => p.title === title)) visits.project(title);
  res.sendStatus(204);
});
app.get('/admin', (req, res) => res.sendFile(path.join(PUBLIC, 'admin.html')));

app.post('/api/contact', limit(5, 10 * 60 * 1000), (req, res) => {
  const { name, email, message, company } = req.body || {};
  if (company) return res.json({ ok: true }); // bot filled the hidden field
  const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const entry = {
    id: crypto.randomUUID(),
    name: clean(name, 100),
    email: clean(email, 200),
    message: clean(message, 3000),
    date: new Date().toISOString(),
  };
  if (!entry.name || !entry.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email)) {
    return res.status(400).json({ error: 'Enter your name, a valid email and a message.' });
  }
  store.saveMessages([entry, ...store.getMessages()].slice(0, 500));
  mail.notify(entry, store.getContent().profile.email);
  res.json({ ok: true });
});

app.post('/api/login', limit(10, 15 * 60 * 1000), (req, res) => {
  const { username, password } = req.body || {};
  if (!auth.login(res, username, password)) return res.status(401).json({ error: 'Wrong username or password.' });
  res.json({ ok: true });
});

// Everything below needs a login. The custom header blocks cross-site requests.
const admin = express.Router();
admin.use((req, res, next) => {
  if (!auth.isLoggedIn(req)) return res.status(401).json({ error: 'Please log in.' });
  if (req.method !== 'GET' && req.get('X-Requested-With') !== 'admin') return res.status(403).json({ error: 'Forbidden.' });
  next();
});

admin.post('/logout', (req, res) => {
  auth.logout(req, res);
  res.json({ ok: true });
});

admin.get('/content', (req, res) => res.json({ schema, content: store.getContent() }));

const safeUrl = (value) => value === '' || /^(https?:\/\/|\/uploads\/)/i.test(value);

function cleanItem(fields, input) {
  const item = {};
  for (const f of fields) {
    const value = String(input?.[f.key] ?? '').trim().slice(0, f.max);
    if ((f.type === 'url' || f.type === 'file') && !safeUrl(value)) {
      throw new Error(`${f.label} must start with http:// or https://`);
    }
    item[f.key] = value;
  }
  return item;
}

admin.put('/content/:section', (req, res) => {
  const key = req.params.section;
  if (!Object.hasOwn(schema, key)) return res.status(404).json({ error: 'Unknown section.' });
  const { fields, list } = schema[key];
  const data = req.body?.data;
  let value;
  try {
    if (list) {
      if (!Array.isArray(data) || data.length > 100) throw new Error('Invalid list.');
      value = data.map((item) => cleanItem(fields, item));
    } else {
      value = cleanItem(fields, data);
    }
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  const content = store.getContent();
  content[key] = value;
  store.saveContent(content);
  res.json({ ok: true, data: value });
});

// The file type is decided by the file's first bytes, never by its name.
function detectType(buf) {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (buf.subarray(0, 4).toString() === 'GIF8') return 'gif';
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp';
  if (buf.subarray(0, 5).toString() === '%PDF-') return 'pdf';
  return null;
}

admin.post('/upload', express.raw({ type: () => true, limit: '5mb' }), (req, res) => {
  const type = Buffer.isBuffer(req.body) ? detectType(req.body) : null;
  if (!type) return res.status(400).json({ error: 'Only PNG, JPG, GIF, WEBP or PDF files are allowed.' });
  const name = `${crypto.randomUUID()}.${type}`;
  fs.writeFileSync(path.join(UPLOADS, name), req.body);
  res.json({ url: `/uploads/${name}` });
});

admin.get('/overview', (req, res) => {
  const messages = store.getMessages();
  res.json({ ...visits.summary(), emailAlerts: mail.configured(), messages: messages.length, latest: messages.slice(0, 3) });
});

admin.get('/messages', (req, res) => res.json(store.getMessages()));
admin.delete('/messages/:id', (req, res) => {
  store.saveMessages(store.getMessages().filter((m) => m.id !== req.params.id));
  res.json({ ok: true });
});

app.use('/api/admin', admin);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status === 413 ? 'File is too large (5 MB max).' : 'Request failed.' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Site: http://localhost:${port}\nAdmin: http://localhost:${port}/admin`));
