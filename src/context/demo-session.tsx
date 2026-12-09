import { createContext, useContext } from 'react';

import type { MockUser, UserRole } from '@/data/mock';

/**
 * Session state for the EventFlow demo build.
 *
 * The signed-in user comes from the EventFlow API (`POST /api/auth/login`).
 * When the API is unreachable the app falls back to the seeded demo accounts
 * so the presentation still works offline.
 */

export type DemoSession = {
  user: MockUser | null;
  role: UserRole | null;
  isDemo: boolean;
};

export const DEMO_SESSION_INITIAL: DemoSession = {
  user: null,
  role: null,
  isDemo: true,
};

/** Password shared by the seeded demo accounts in `server/src/db.js`. */
export const DEMO_PASSWORD = 'eventflow123';

/** Seeded demo accounts — also used as the offline fallback. */
export const DEMO_ACCOUNTS: Record<UserRole, MockUser> = {
  admin: {
    key: 'u1',
    name: 'Dave Archie Magsayo',
    firstName: 'Dave',
    middleName: 'Archie',
    lastName: 'Magsayo',
    email: 'dave.magsayo@jmsu.edu.ph',
    role: 'admin',
    isCurrent: true,
  },
  organizer: {
    key: 'u3',
    name: 'Marian Muit',
    firstName: 'Marian',
    middleName: '',
    lastName: 'Muit',
    email: 'marian.muit@jmsu.edu.ph',
    role: 'organizer',
    isCurrent: true,
  },
  staff: {
    key: 'u2',
    name: 'John Harvy Baje',
    firstName: 'John',
    middleName: 'Harvy',
    lastName: 'Baje',
    email: 'harvy.baje@jmsu.edu.ph',
    role: 'staff',
    isCurrent: true,
  },
  participant: {
    key: 'u5',
    name: 'Bea Andilab',
    firstName: 'Bea',
    middleName: '',
    lastName: 'Andilab',
    email: 'bea.andilab@jmsu.edu.ph',
    role: 'participant',
    isCurrent: true,
  },
};

/** Offline fallback: find a seeded demo account by email address. */
export function findDemoAccount(email: string): MockUser | null {
  const needle = email.trim().toLowerCase();
  return (
    Object.values(DEMO_ACCOUNTS).find(
      (account) => account.email.toLowerCase() === needle
    ) ?? null
  );
}

type DemoSessionContextValue = DemoSession & {
  signIn: (user: MockUser) => void;
  updateUser: (user: MockUser) => void;
  signOut: () => void;
};

export const DemoSessionContext = createContext<DemoSessionContextValue>({
  ...DEMO_SESSION_INITIAL,
  signIn: () => {},
  updateUser: () => {},
  signOut: () => {},
});

export function useDemoSession(): DemoSessionContextValue {
  return useContext(DemoSessionContext);
}
