const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ENV_FILE = path.join(__dirname, '..', '.env');
const SESSION_MS = 8 * 60 * 60 * 1000;
const COOKIE = 'session';

// Local first run: create .env with a random password.
if (!process.env.ADMIN_PASSWORD && !fs.existsSync(ENV_FILE) && process.env.NODE_ENV !== 'production') {
  const password = crypto.randomBytes(12).toString('base64url');
  fs.writeFileSync(ENV_FILE, `PORT=3000\nADMIN_USERNAME=admin\nADMIN_PASSWORD=${password}\nNODE_ENV=development\n`);
  console.log('Created .env with a random admin password. Open that file to see it.');
}
if (fs.existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

const USERNAME = process.env.ADMIN_USERNAME || 'admin';
const PASSWORD = process.env.ADMIN_PASSWORD || '';
if (PASSWORD.length < 10) {
  throw new Error('Set ADMIN_PASSWORD (at least 10 characters) in .env or the environment.');
}

const sessions = new Map();

// Hash both sides so the comparison takes the same time for any input.
const digest = (value) => crypto.createHash('sha256').update(String(value)).digest();
const same = (a, b) => crypto.timingSafeEqual(digest(a), digest(b));

function readToken(req) {
  const match = (req.headers.cookie || '').match(/(?:^|;\s*)session=([^;]+)/);
  return match ? match[1] : null;
}

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

module.exports = {
  isLoggedIn(req) {
    const expires = sessions.get(readToken(req));
    return Boolean(expires && expires > Date.now());
  },
  login(res, username, password) {
    const userOk = same(username, USERNAME);
    const passOk = same(password, PASSWORD);
    if (!userOk || !passOk) return false;
    for (const [token, expires] of sessions) if (expires <= Date.now()) sessions.delete(token);
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, Date.now() + SESSION_MS);
    res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: SESSION_MS });
    return true;
  },
  logout(req, res) {
    sessions.delete(readToken(req));
    res.clearCookie(COOKIE, cookieOptions());
  },
};
