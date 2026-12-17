import mongoose from 'mongoose';
import { connectDB } from '../db/mongo.js';
import { hashPassword } from '../services/passwords.js';

const username = process.argv[2]?.trim().toLowerCase();
if (!username || !/^[a-z0-9._-]{3,40}$/.test(username) || process.stdin.isTTY) {
  console.error('Usage: node backend/scripts/createAuthUser.mjs <username> (password on stdin)');
  process.exit(1);
}

process.stdin.setEncoding('utf8');
let password = '';
for await (const chunk of process.stdin) password += chunk;
password = password.replace(/\r?\n$/, '');
if (password.length < 6 || Buffer.byteLength(password) > 256) {
  console.error('Use a password of at least six characters and at most 256 bytes.');
  process.exit(1);
}

try {
  await connectDB();
  const db = mongoose.connection.db;
  await Promise.all(
    ['authSessions', 'authAttempts'].map((name) =>
      db.collection(name).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ),
  );
  await db.collection('authAccounts').insertOne({
    _id: username,
    ...(await hashPassword(password)),
    createdAt: new Date(),
  });
  console.log('Created account:', username);
} catch (error) {
  console.error(error.code === 11000 ? 'Account already exists.' : 'Could not create the account.');
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
