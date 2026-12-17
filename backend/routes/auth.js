import { createHash, randomBytes } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { verifyPassword } from '../services/passwords.js';

const cookieName = 'lingome_session';
const sessionAge = 7 * 24 * 60 * 60 * 1000;
const attemptWindow = 15 * 60 * 1000;
const attemptsAllowed = 8;
const digest = (token) => createHash('sha256').update(token).digest('hex');
const collection = (name) => mongoose.connection.db.collection(name);
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});

function sessionId(req) {
  const cookie = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookieName + '='));
  const token = cookie?.slice(cookieName.length + 1);
  return token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
}

async function currentSession(req) {
  const id = sessionId(req);
  if (!id) return null;
  return collection('authSessions').findOne({ _id: id, expiresAt: { $gt: new Date() } });
}

export async function requireAuth(req, res, next) {
  res.set('Cache-Control', 'private, no-store');
  if (!(await currentSession(req))) return res.sendStatus(401);
  return next();
}

const router = Router();
router.use((req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  if (
    req.method === 'POST' &&
    (req.get('sec-fetch-site') === 'cross-site' || !req.is('application/json'))
  )
    return res.sendStatus(403);
  return next();
});

router.get('/session', async (req, res) => {
  const session = await currentSession(req);
  res.json({ username: session?.username ?? null });
});

router.post('/login', async (req, res) => {
  const username =
    typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
  const password = req.body?.password;
  if (
    !/^[a-z0-9._-]{3,40}$/.test(username) ||
    typeof password !== 'string' ||
    !password ||
    Buffer.byteLength(password) > 256
  )
    return res.sendStatus(401);

  const bucket = Math.floor(Date.now() / attemptWindow);
  const limits = collection('authAttempts');
  const attempt = await limits.findOneAndUpdate(
    { _id: String(bucket) },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * attemptWindow) } },
    { upsert: true, returnDocument: 'after' },
  );
  if (attempt.count > attemptsAllowed) {
    res.set('Retry-After', String(Math.ceil(((bucket + 1) * attemptWindow - Date.now()) / 1000)));
    return res.sendStatus(429);
  }

  const account = await collection('authAccounts').findOne({ _id: username });
  if (!(await verifyPassword(password, account))) return res.sendStatus(401);
  const token = randomBytes(32).toString('hex');
  const sessions = collection('authSessions');
  const previous = sessionId(req);
  await sessions.insertOne({
    _id: digest(token),
    username,
    expiresAt: new Date(Date.now() + sessionAge),
  });
  if (previous) await sessions.deleteOne({ _id: previous });
  res.cookie(cookieName, token, { ...cookieOptions(), maxAge: sessionAge });
  return res.json({ username });
});

router.post('/logout', requireAuth, async (req, res) => {
  const id = sessionId(req);
  if (id) await collection('authSessions').deleteOne({ _id: id });
  res.clearCookie(cookieName, cookieOptions());
  res.sendStatus(204);
});

export default router;
