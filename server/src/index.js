import { randomUUID } from 'node:crypto';
import { networkInterfaces } from 'node:os';

import cors from 'cors';
import express from 'express';

import { createToken, hashPassword, verifyPassword } from './auth.js';
import {
  db,
  getEvent,
  getRegistrationByKey,
  getRegistrationByQr,
  getUserByEmail,
  getUserByKey,
  listEvents,
  listRegistrations,
  listUsers,
  mapUser,
  seedIfEmpty,
} from './db.js';

const PORT = Number(process.env.PORT ?? 4000);
const ROLES = new Set(['admin', 'organizer', 'staff', 'participant']);

/** Columns a PATCH /api/events body is allowed to change. */
const EVENT_COLUMNS = {
  title: 'title',
  description: 'description',
  category: 'category',
  organizer: 'organizer',
  organizerId: 'organizer_id',
  day: 'day',
  month: 'month',
  year: 'year',
  time: 'time',
  venue: 'venue',
  registrationDeadline: 'registration_deadline',
  capacity: 'capacity',
  maxParticipants: 'max_participants',
  status: 'status',
};

seedIfEmpty();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

function asText(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function asInt(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback;
}

function replaceStaff(eventKey, staffKeys) {
  db.prepare('DELETE FROM event_staff WHERE event_key = ?').run(eventKey);
  const insert = db.prepare(
    'INSERT OR IGNORE INTO event_staff (event_key, user_key) VALUES (?, ?)'
  );

  for (const staffKey of staffKeys) {
    if (typeof staffKey === 'string' && staffKey) {
      insert.run(eventKey, staffKey);
    }
  }
}

function readToken(req) {
  const header = req.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : '';
}

/** Returns the signed-in user for a valid Bearer token, or null. */
function currentUser(req) {
  const token = readToken(req);
  if (!token) return null;

  const session = db.prepare('SELECT user_key FROM sessions WHERE token = ?').get(token);
  if (!session) return null;

  return mapUser(getUserByKey(session.user_key));
}

function issueSession(userKey) {
  const token = createToken();
  db.prepare('INSERT INTO sessions (token, user_key) VALUES (?, ?)').run(token, userKey);
  return token;
}

/* ------------------------------------------------------------------ */
/* Health                                                              */
/* ------------------------------------------------------------------ */

app.get('/api/health', (_req, res) => {
  const counts = {
    users: db.prepare('SELECT COUNT(*) AS total FROM users').get().total,
    events: db.prepare('SELECT COUNT(*) AS total FROM events').get().total,
    registrations: db.prepare('SELECT COUNT(*) AS total FROM registrations').get().total,
  };

  res.json({ ok: true, storage: 'sqlite', counts });
});

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

app.get('/api/events', (_req, res) => {
  res.json(listEvents());
});

app.get('/api/events/:key', (req, res) => {
  const event = getEvent(req.params.key);
  if (!event) return res.status(404).json({ error: 'event_not_found' });
  res.json(event);
});

app.post('/api/events', (req, res) => {
  const body = req.body ?? {};
  const title = asText(body.title).trim();
  if (!title) return res.status(400).json({ error: 'title_required' });

  const key = asText(body.key).trim() || `e_${randomUUID()}`;
  if (getEvent(key)) return res.status(409).json({ error: 'event_exists' });

  db.prepare(`
    INSERT INTO events
      (key, title, description, category, organizer, organizer_id, day, month, year,
       "time", venue, registration_deadline, capacity, max_participants, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    key,
    title,
    asText(body.description),
    asText(body.category),
    asText(body.organizer),
    asText(body.organizerId),
    asText(body.day),
    asText(body.month),
    asText(body.year),
    asText(body.time),
    asText(body.venue),
    asText(body.registrationDeadline),
    asInt(body.capacity),
    asInt(body.maxParticipants),
    asText(body.status, 'upcoming')
  );

  if (Array.isArray(body.assignedStaff)) {
    replaceStaff(key, body.assignedStaff);
  }

  res.status(201).json(getEvent(key));
});

app.patch('/api/events/:key', (req, res) => {
  const event = getEvent(req.params.key);
  if (!event) return res.status(404).json({ error: 'event_not_found' });

  const body = req.body ?? {};
  const assignments = [];
  const values = [];

  for (const [field, column] of Object.entries(EVENT_COLUMNS)) {
    if (body[field] === undefined) continue;
    assignments.push(`"${column}" = ?`);
    values.push(
      column === 'capacity' || column === 'max_participants'
        ? asInt(body[field])
        : String(body[field] ?? '')
    );
  }

  if (assignments.length > 0) {
    db.prepare(`UPDATE events SET ${assignments.join(', ')} WHERE key = ?`).run(
      ...values,
      event.key
    );
  }

  if (Array.isArray(body.assignedStaff)) {
    replaceStaff(event.key, body.assignedStaff);
  }

  res.json(getEvent(event.key));
});

app.delete('/api/events/:key', (req, res) => {
  const event = getEvent(req.params.key);
  if (!event) return res.status(404).json({ error: 'event_not_found' });

  db.prepare('DELETE FROM events WHERE key = ?').run(event.key);
  res.json({ ok: true, key: event.key });
});

/* ------------------------------------------------------------------ */
/* Registrations + attendance                                          */
/* ------------------------------------------------------------------ */

app.get('/api/registrations', (_req, res) => {
  res.json(listRegistrations());
});

app.post('/api/registrations', (req, res) => {
  const body = req.body ?? {};
  const eventKey = asText(body.eventKey).trim();
  const userKey = asText(body.userKey).trim();

  if (!eventKey || !userKey) {
    return res.status(400).json({ error: 'event_and_user_required' });
  }
  if (!getEvent(eventKey)) {
    return res.status(400).json({ error: 'event_not_found' });
  }

  const duplicate = db
    .prepare('SELECT * FROM registrations WHERE event_key = ? AND user_key = ?')
    .get(eventKey, userKey);

  if (duplicate) {
    return res.status(409).json({
      error: 'already_registered',
      registration: getRegistrationByKey(duplicate.key),
    });
  }

  const key = asText(body.key).trim() || `r_${randomUUID()}`;
  const qrCode =
    asText(body.qrCode).trim() || `EF-${eventKey.toUpperCase()}-${userKey.toUpperCase()}`;
  const status = asText(body.status, 'pending');
  const participationRole = asText(body.participationRole) || null;

  try {
    db.prepare(`
      INSERT INTO registrations
        (key, event_key, user_key, name, qr_code, attended, status, participation_role)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      key,
      eventKey,
      userKey,
      asText(body.name, userKey),
      qrCode,
      body.attended ? 1 : 0,
      status,
      participationRole
    );
  } catch (error) {
    return res.status(409).json({ error: 'registration_conflict', detail: String(error.message) });
  }

  res.status(201).json(getRegistrationByKey(key));
});

app.post('/api/registrations/checkin', (req, res) => {
  const qrCode = asText(req.body?.qrCode).trim();
  if (!qrCode) return res.status(400).json({ error: 'qr_code_required' });

  const registration = getRegistrationByQr(qrCode);
  if (!registration) return res.status(404).json({ error: 'registration_not_found' });

  if (registration.attended) {
    return res.status(409).json({
      error: 'already_checked_in',
      registration,
    });
  }

  db.prepare('UPDATE registrations SET attended = 1 WHERE key = ?').run(registration.key);
  res.json(getRegistrationByKey(registration.key));
});

app.patch('/api/registrations/:key', (req, res) => {
  const registration = getRegistrationByKey(req.params.key);
  if (!registration) return res.status(404).json({ error: 'registration_not_found' });

  const body = req.body ?? {};

  if (body.attended !== undefined) {
    db.prepare('UPDATE registrations SET attended = ? WHERE key = ?').run(
      body.attended ? 1 : 0,
      registration.key
    );
  }
  if (typeof body.status === 'string') {
    db.prepare('UPDATE registrations SET status = ? WHERE key = ?').run(
      body.status,
      registration.key
    );
  }
  if (typeof body.participationRole === 'string') {
    db.prepare('UPDATE registrations SET participation_role = ? WHERE key = ?').run(
      body.participationRole,
      registration.key
    );
  }

  res.json(getRegistrationByKey(registration.key));
});

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

app.get('/api/users', (_req, res) => {
  res.json(listUsers());
});

app.patch('/api/users/:key', (req, res) => {
  const row = getUserByKey(req.params.key);
  if (!row) return res.status(404).json({ error: 'user_not_found' });

  const body = req.body ?? {};

  if (body.firstName !== undefined) {
    const firstName = asText(body.firstName).trim();
    if (firstName.length < 2) {
      return res.status(400).json({ error: 'first_name_too_short' });
    }
    db.prepare('UPDATE users SET first_name = ? WHERE key = ?').run(firstName, row.key);
  }

  if (body.middleName !== undefined) {
    db.prepare('UPDATE users SET middle_name = ? WHERE key = ?').run(
      asText(body.middleName).trim(),
      row.key
    );
  }

  if (body.lastName !== undefined) {
    const lastName = asText(body.lastName).trim();
    if (lastName.length < 2) {
      return res.status(400).json({ error: 'last_name_too_short' });
    }
    db.prepare('UPDATE users SET last_name = ? WHERE key = ?').run(lastName, row.key);
  }

  if (body.email !== undefined) {
    const email = asText(body.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'invalid_email' });
    }

    const taken = getUserByEmail(email);
    if (taken && taken.key !== row.key) {
      return res.status(409).json({ error: 'email_taken' });
    }

    db.prepare('UPDATE users SET email = ? WHERE key = ?').run(email, row.key);
  }

  if (body.role !== undefined) {
    const role = asText(body.role);
    if (!ROLES.has(role)) return res.status(400).json({ error: 'invalid_role' });
    db.prepare('UPDATE users SET role = ? WHERE key = ?').run(role, row.key);
  }

  res.json(mapUser(getUserByKey(row.key)));
});

/* ------------------------------------------------------------------ */
/* Auth                                                                */
/* ------------------------------------------------------------------ */

app.post('/api/auth/signup', (req, res) => {
  const body = req.body ?? {};
  const firstName = asText(body.firstName).trim();
  const middleName = asText(body.middleName).trim();
  const lastName = asText(body.lastName).trim();
  const email = asText(body.email).trim().toLowerCase();
  const password = asText(body.password);
  const role = asText(body.role, 'participant');

  if (firstName.length < 2) {
    return res.status(400).json({ error: 'first_name_too_short' });
  }
  if (lastName.length < 2) {
    return res.status(400).json({ error: 'last_name_too_short' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'invalid_email' });
  }
  if (password.length < 6) return res.status(400).json({ error: 'password_too_short' });
  if (!ROLES.has(role)) return res.status(400).json({ error: 'invalid_role' });
  if (getUserByEmail(email)) return res.status(409).json({ error: 'email_taken' });

  const key = `u_${randomUUID()}`;
  const { salt, hash } = hashPassword(password);

  db.prepare(`
    INSERT INTO users (key, first_name, middle_name, last_name, email, role, password_salt, password_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(key, firstName, middleName, lastName, email, role, salt, hash);

  const user = mapUser(getUserByKey(key));
  res.status(201).json({ token: issueSession(key), user });
});

app.post('/api/auth/login', (req, res) => {
  const email = asText(req.body?.email).trim();
  const password = asText(req.body?.password);
  if (!email || !password) return res.status(400).json({ error: 'credentials_required' });

  const row = getUserByEmail(email);
  if (!row || !verifyPassword(password, row.password_salt, row.password_hash)) {
    return res.status(401).json({ error: 'invalid_credentials' });
  }

  res.json({ token: issueSession(row.key), user: mapUser(row) });
});

app.get('/api/auth/me', (req, res) => {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ error: 'invalid_session' });

  res.json({ user });
});

app.post('/api/auth/logout', (req, res) => {
  const token = readToken(req);
  if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);

  res.json({ ok: true });
});

/* ------------------------------------------------------------------ */
/* Fallbacks                                                           */
/* ------------------------------------------------------------------ */

app.use((_req, res) => {
  res.status(404).json({ error: 'not_found' });
});

app.use((error, _req, res, _next) => {
  console.error('[eventflow]', error);
  res.status(500).json({ error: 'server_error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`EventFlow API listening on port ${PORT}`);
  console.log(`  local:   http://localhost:${PORT}/api/health`);

  for (const iface of Object.values(networkInterfaces()).flat()) {
    if (iface && iface.family === 'IPv4' && !iface.internal) {
      console.log(`  network: http://${iface.address}:${PORT}/api/health`);
    }
  }
});
