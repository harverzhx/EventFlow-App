import {
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';

const KEY_LENGTH = 64;

/** Hashes a password with a per-user random salt. */
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(String(password), salt, KEY_LENGTH).toString('hex');

  return { salt, hash };
}

/** Constant-time check of a plain password against a stored salt + hash. */
export function verifyPassword(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;

  const candidate = scryptSync(String(password), salt, KEY_LENGTH);
  const stored = Buffer.from(expectedHash, 'hex');

  if (candidate.length !== stored.length) return false;
  return timingSafeEqual(candidate, stored);
}

export function createToken() {
  return randomBytes(32).toString('hex');
}

export function newUserKey() {
  return `u_${randomUUID()}`;
}
