import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
const options = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 };
const dummySalt = randomBytes(16).toString('hex');
const dummyHash = randomBytes(64);

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await deriveKey(password, salt, 64, options);
  return { salt, passwordHash: hash.toString('hex') };
}

export async function verifyPassword(password, account) {
  const hash = await deriveKey(password, account?.salt ?? dummySalt, 64, options);
  const expected = account ? Buffer.from(account.passwordHash, 'hex') : dummyHash;
  return expected.length === hash.length && timingSafeEqual(expected, hash) && !!account;
}
