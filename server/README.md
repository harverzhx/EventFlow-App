# EventFlow backend

A small REST API that gives EventFlow a real, persistent store. It uses
**Express** for routing and **SQLite** (Node's built-in `node:sqlite`) for the
database, so there is no separate database server to install.

```
server/
├── data/            # generated database (gitignored)
├── src/
│   ├── auth.js      # password hashing + session tokens
│   ├── db.js        # schema, seed data, row mappers
│   ├── index.js     # Express routes
│   └── reset.js     # delete the database
└── package.json
```

## Requirements

- Node.js **22.5 or newer** (the project is on Node 24)
- Nothing else — SQLite ships with Node

## Run it

From the project root:

```bash
npm run server
```

The first start creates `server/data/eventflow.db` and seeds it with the same
six events, six registrations, and five accounts the app used to keep in
memory. The console prints the URL to use:

```
EventFlow API listening on port 4000
  local:   http://localhost:4000/api/health
  network: http://192.168.x.x:4000/api/health
```

Start the app in a second terminal with `npm start`. The app finds the API
automatically from the Expo dev server host, so a phone on the same Wi-Fi
works without editing anything.

To point at a deployed server instead, set:

```bash
EXPO_PUBLIC_API_URL=https://your-server.example.com
```

### Reset the demo data

Stop the server, then:

```bash
npm run server:reset
```

The next `npm run server` recreates and reseeds the database.

## Demo accounts

All seeded accounts use the password **`eventflow123`**:

| Role | Email |
| --- | --- |
| Admin | dave.magsayo@jmsu.edu.ph |
| Organizer | marian.muit@jmsu.edu.ph |
| Staff | harvy.baje@jmsu.edu.ph |
| Participant | bea.andilab@jmsu.edu.ph |

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Status + row counts |
| GET | `/api/events` | List events with live registration/attendance counts |
| GET | `/api/events/:key` | One event |
| POST | `/api/events` | Create an event |
| PATCH | `/api/events/:key` | Update an event (including `assignedStaff`) |
| DELETE | `/api/events/:key` | Delete an event (registrations cascade) |
| GET | `/api/registrations` | List registrations |
| POST | `/api/registrations` | Register a participant (409 if already registered) |
| POST | `/api/registrations/checkin` | Check in by `qrCode` (409 if already attended) |
| PATCH | `/api/registrations/:key` | Update attendance or status |
| GET | `/api/users` | List accounts |
| POST | `/api/auth/signup` | Create an account with a hashed password |
| POST | `/api/auth/login` | Verify a password and issue a token |
| GET | `/api/auth/me` | Resolve a `Bearer` token |
| POST | `/api/auth/logout` | Revoke a token |

`registered` and `attended` are computed from the `registrations` table, so the
numbers can never drift from the actual records.

## How the app behaves

- **Server running** — events, registrations, check-ins, and new accounts are
  saved to SQLite and survive a refresh or a full restart.
- **Server not running** — the app silently falls back to the original
  in-memory sample data, so an offline demo still works. Nothing is saved in
  that mode.

## Authentication status

Passwords are hashed with `scrypt` and login issues a random session token that
is stored in the `sessions` table. The current app UI still signs in with the
demo role selector, so data routes are intentionally left open for the demo;
the auth routes are ready for the app to adopt next.
