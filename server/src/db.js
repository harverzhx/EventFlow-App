import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { hashPassword } from './auth.js';

const here = dirname(fileURLToPath(import.meta.url));

export const DATA_DIR = join(here, '..', 'data');
export const DB_PATH = process.env.EVENTFLOW_DB ?? join(DATA_DIR, 'eventflow.db');

mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    key            TEXT PRIMARY KEY,
    first_name     TEXT NOT NULL,
    middle_name    TEXT NOT NULL DEFAULT '',
    last_name      TEXT NOT NULL,
    email          TEXT NOT NULL UNIQUE COLLATE NOCASE,
    role           TEXT NOT NULL CHECK (role IN ('admin', 'organizer', 'staff', 'participant')),
    password_salt  TEXT NOT NULL,
    password_hash  TEXT NOT NULL,
    created_at     TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS events (
    key                    TEXT PRIMARY KEY,
    title                  TEXT NOT NULL,
    description            TEXT NOT NULL DEFAULT '',
    category               TEXT NOT NULL DEFAULT '',
    organizer              TEXT NOT NULL DEFAULT '',
    organizer_id           TEXT NOT NULL DEFAULT '',
    day                    TEXT NOT NULL DEFAULT '',
    month                  TEXT NOT NULL DEFAULT '',
    year                   TEXT NOT NULL DEFAULT '',
    "time"                 TEXT NOT NULL DEFAULT '',
    venue                  TEXT NOT NULL DEFAULT '',
    registration_deadline  TEXT NOT NULL DEFAULT '',
    capacity               INTEGER NOT NULL DEFAULT 0,
    max_participants       INTEGER NOT NULL DEFAULT 0,
    status                 TEXT NOT NULL DEFAULT 'upcoming',
    created_at             TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS event_staff (
    event_key  TEXT NOT NULL REFERENCES events(key) ON DELETE CASCADE,
    user_key   TEXT NOT NULL,
    PRIMARY KEY (event_key, user_key)
  );

  CREATE TABLE IF NOT EXISTS registrations (
    key                 TEXT PRIMARY KEY,
    event_key           TEXT NOT NULL REFERENCES events(key) ON DELETE CASCADE,
    user_key            TEXT NOT NULL,
    name                TEXT NOT NULL,
    qr_code             TEXT NOT NULL UNIQUE,
    attended            INTEGER NOT NULL DEFAULT 0,
    status              TEXT NOT NULL DEFAULT 'pending',
    participation_role  TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token       TEXT PRIMARY KEY,
    user_key    TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

/* ------------------------------------------------------------------ */
/* Seed data — mirrors src/data/mock.ts so the app looks identical.     */
/* Every demo account starts with the password "eventflow123".          */
/* ------------------------------------------------------------------ */

const DEMO_PASSWORD = 'eventflow123';

const SEED_USERS = [
  ['u1', 'Dave', 'Archie', 'Magsayo', 'dave.magsayo@jmsu.edu.ph', 'admin'],
  ['u2', 'John', 'Harvy', 'Baje', 'harvy.baje@jmsu.edu.ph', 'staff'],
  ['u3', 'Marian', '', 'Muit', 'marian.muit@jmsu.edu.ph', 'organizer'],
  ['u4', 'Ana', '', 'Reyes', 'ana.reyes@jmsu.edu.ph', 'organizer'],
  ['u5', 'Bea', '', 'Andilab', 'bea.andilab@jmsu.edu.ph', 'participant'],
];

const SEED_EVENTS = [
  {
    key: 'e1',
    title: 'Tech Seminar 2026',
    description: 'A morning seminar on emerging technologies and career paths for IT students.',
    category: 'Barangay Events',
    organizer: 'Dave Archie Magsayo',
    organizerId: 'u1',
    day: '12',
    month: 'SEP',
    year: '2026',
    time: '9:00 AM – 12:00 PM',
    venue: 'JRMSU Main Auditorium',
    registrationDeadline: '10 SEP 2026',
    capacity: 200,
    maxParticipants: 200,
    status: 'completed',
    assignedStaff: ['u2'],
  },
  {
    key: 'e2',
    title: 'Product Launch',
    description: 'Official launch of the new campus event platform.',
    category: 'Pageants',
    organizer: 'John Harvy Baje',
    organizerId: 'u2',
    day: '18',
    month: 'SEP',
    year: '2026',
    time: '2:30 PM – 5:00 PM',
    venue: 'Grand Hall',
    registrationDeadline: '16 SEP 2026',
    capacity: 100,
    maxParticipants: 100,
    status: 'upcoming',
    assignedStaff: [],
  },
  {
    key: 'e3',
    title: 'Quarterly Review',
    description: 'Quarterly organizational review with event committees.',
    category: 'Barangay Events',
    organizer: 'Dave Archie Magsayo',
    organizerId: 'u1',
    day: '25',
    month: 'SEP',
    year: '2026',
    time: '10:00 AM – 11:30 AM',
    venue: 'Meeting Room A',
    registrationDeadline: '23 SEP 2026',
    capacity: 40,
    maxParticipants: 40,
    status: 'upcoming',
    assignedStaff: [],
  },
  {
    key: 'e4',
    title: 'Expo Go Workshop',
    description: 'Hands-on workshop about building mobile apps with Expo.',
    category: 'Sports Events',
    organizer: 'John Harvy Baje',
    organizerId: 'u2',
    day: '02',
    month: 'OCT',
    year: '2026',
    time: '1:00 PM – 4:00 PM',
    venue: 'Lab 3',
    registrationDeadline: '30 SEP 2026',
    capacity: 60,
    maxParticipants: 60,
    status: 'upcoming',
    assignedStaff: [],
  },
  {
    key: 'e5',
    title: 'Project Defense',
    description: 'Capstone project defense schedule for senior students.',
    category: 'Ms. and Mr. Contests',
    organizer: 'Dave Archie Magsayo',
    organizerId: 'u1',
    day: '09',
    month: 'OCT',
    year: '2026',
    time: '8:30 AM – 4:00 PM',
    venue: 'Room 204',
    registrationDeadline: '07 OCT 2026',
    capacity: 50,
    maxParticipants: 50,
    status: 'upcoming',
    assignedStaff: [],
  },
  {
    key: 'e6',
    title: 'Hackathon Night',
    description: 'Overnight hackathon open to all enrolled students.',
    category: 'Barangay Events',
    organizer: 'Marian Muit',
    organizerId: 'u3',
    day: '16',
    month: 'OCT',
    year: '2026',
    time: '5:00 PM – 10:00 PM',
    venue: 'Innovation Hub',
    registrationDeadline: '14 OCT 2026',
    capacity: 120,
    maxParticipants: 120,
    status: 'upcoming',
    assignedStaff: [],
  },
];

const SEED_REGISTRATIONS = [
  ['r1', 'e1', 'u3', 'Marian Muit', 'EF-E1-U3', 1, 'approved', 'participant'],
  ['r2', 'e1', 'u4', 'Ana Reyes', 'EF-E1-U4', 1, 'approved', 'participant'],
  ['r3', 'e1', 'u5', 'Bea Andilab', 'EF-E1-U5', 1, 'approved', 'participant'],
  ['r4', 'e2', 'u3', 'Marian Muit', 'EF-E2-U3', 0, 'pending', 'representative'],
  ['r5', 'e2', 'u4', 'Ana Reyes', 'EF-E2-U4', 0, 'pending', 'contestant'],
  ['r6', 'e4', 'u5', 'Bea Andilab', 'EF-E4-U5', 0, 'pending', 'participant'],
];

function count(table) {
  return db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total;
}

export function seedIfEmpty() {
  if (count('users') === 0) {
    const insert = db.prepare(
      'INSERT INTO users (key, first_name, middle_name, last_name, email, role, password_salt, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const [key, firstName, middleName, lastName, email, role] of SEED_USERS) {
      const { salt, hash } = hashPassword(DEMO_PASSWORD);
      insert.run(key, firstName, middleName, lastName, email, role, salt, hash);
    }
  }

  if (count('events') === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO events
        (key, title, description, category, organizer, organizer_id, day, month, year,
         "time", venue, registration_deadline, capacity, max_participants, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertStaff = db.prepare(
      'INSERT OR IGNORE INTO event_staff (event_key, user_key) VALUES (?, ?)'
    );

    for (const event of SEED_EVENTS) {
      insertEvent.run(
        event.key,
        event.title,
        event.description,
        event.category,
        event.organizer,
        event.organizerId,
        event.day,
        event.month,
        event.year,
        event.time,
        event.venue,
        event.registrationDeadline,
        event.capacity,
        event.maxParticipants,
        event.status
      );
      for (const staffKey of event.assignedStaff) {
        insertStaff.run(event.key, staffKey);
      }
    }
  }

  if (count('registrations') === 0) {
    const insert = db.prepare(`
      INSERT INTO registrations
        (key, event_key, user_key, name, qr_code, attended, status, participation_role)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const row of SEED_REGISTRATIONS) {
      insert.run(...row);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Row mappers — the JSON shape is exactly what the app's types expect. */
/* ------------------------------------------------------------------ */

const eventCountsStmt = db.prepare(`
  SELECT
    COALESCE(SUM(CASE WHEN status IN ('pending', 'approved') THEN 1 ELSE 0 END), 0) AS registered,
    COALESCE(SUM(CASE WHEN attended = 1 THEN 1 ELSE 0 END), 0) AS attended
  FROM registrations
  WHERE event_key = ?
`);

const eventStaffStmt = db.prepare(
  'SELECT user_key FROM event_staff WHERE event_key = ? ORDER BY rowid'
);

export function mapEvent(row) {
  if (!row) return null;
  const counts = eventCountsStmt.get(row.key);

  return {
    key: row.key,
    title: row.title,
    description: row.description,
    category: row.category,
    organizer: row.organizer,
    organizerId: row.organizer_id,
    day: row.day,
    month: row.month,
    year: row.year,
    time: row.time,
    venue: row.venue,
    registrationDeadline: row.registration_deadline,
    capacity: row.capacity,
    maxParticipants: row.max_participants,
    registered: counts.registered,
    attended: counts.attended,
    status: row.status,
    assignedStaff: eventStaffStmt.all(row.key).map((staff) => staff.user_key),
  };
}

export function mapRegistration(row) {
  if (!row) return null;

  return {
    key: row.key,
    eventKey: row.event_key,
    userKey: row.user_key,
    name: row.name,
    qrCode: row.qr_code,
    attended: row.attended === 1,
    status: row.status,
    participationRole: row.participation_role ?? undefined,
  };
}

export function mapUser(row) {
  if (!row) return null;

  const displayName = [row.first_name, row.middle_name, row.last_name]
    .map((part) => (part ? String(part).trim() : ''))
    .filter(Boolean)
    .join(' ');

  return {
    key: row.key,
    firstName: row.first_name,
    middleName: row.middle_name || '',
    lastName: row.last_name,
    displayName,
    // Kept for screens that render a single name; same value as displayName.
    name: displayName,
    email: row.email,
    role: row.role,
  };
}

export function listEvents() {
  return db.prepare('SELECT * FROM events ORDER BY rowid').all().map(mapEvent);
}

export function listRegistrations() {
  return db.prepare('SELECT * FROM registrations ORDER BY rowid').all().map(mapRegistration);
}

export function listUsers() {
  return db.prepare('SELECT * FROM users ORDER BY rowid').all().map(mapUser);
}

export function getEvent(key) {
  return mapEvent(db.prepare('SELECT * FROM events WHERE key = ?').get(key));
}

export function getRegistrationByKey(key) {
  return mapRegistration(db.prepare('SELECT * FROM registrations WHERE key = ?').get(key));
}

export function getRegistrationByQr(qrCode) {
  return mapRegistration(db.prepare('SELECT * FROM registrations WHERE qr_code = ?').get(qrCode));
}

export function getUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE').get(email);
}

export function getUserByKey(key) {
  return db.prepare('SELECT * FROM users WHERE key = ?').get(key);
}
