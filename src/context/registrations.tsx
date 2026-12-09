import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { MOCK_REGISTRATIONS, type MockRegistration } from '@/data/mock';
import { api } from '@/lib/api';

/**
 * Registration + attendance store backed by the EventFlow API (`server/`).
 *
 * Records are loaded from SQLite on mount and written back on every change, so
 * registrations and check-ins survive a refresh. If the API is unreachable the
 * provider keeps the in-memory sample data for an offline demo.
 */

let keySequence = 0;

function nextRegistrationKey(): string {
  keySequence += 1;
  return `r_${Date.now().toString(36)}${keySequence}`;
}

/** Builds the QR payload for a participant/event pair. */
function qrFor(eventKey: string, userKey: string): string {
  return `EF-${eventKey.toUpperCase()}-${userKey.toUpperCase()}`;
}

type RegistrationsContextValue = {
  registrations: MockRegistration[];
  /** Registers a participant for an event; returns null when already registered. */
  register: (
    userKey: string,
    eventKey: string,
    name: string,
    participationRole?: 'participant' | 'representative' | 'contestant'
  ) => MockRegistration | null;
  /** Marks a registration present; returns false when already checked in or unknown code. */
  markAttended: (qrCode: string) => boolean;
  findByQr: (qrCode: string) => MockRegistration | undefined;
  registrationsForUser: (userKey: string) => MockRegistration[];
  registrationsForEvent: (eventKey: string) => MockRegistration[];
  isRegistered: (userKey: string, eventKey: string) => boolean;
};

const RegistrationsContext = createContext<RegistrationsContextValue>({
  registrations: MOCK_REGISTRATIONS,
  register: () => null,
  markAttended: () => false,
  findByQr: () => undefined,
  registrationsForUser: () => [],
  registrationsForEvent: () => [],
  isRegistered: () => false,
});

export function RegistrationsProvider({ children }: { children: React.ReactNode }) {
  const [registrations, setRegistrations] = useState<MockRegistration[]>(MOCK_REGISTRATIONS);
  const changedLocally = useRef(false);

  useEffect(() => {
    let active = true;

    void api.getRegistrations().then((remote) => {
      if (active && remote && !changedLocally.current) {
        setRegistrations(remote);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const register = useCallback<RegistrationsContextValue['register']>(
    (userKey, eventKey, name, participationRole = 'participant') => {
      const existing = registrations.find(
        (item) => item.userKey === userKey && item.eventKey === eventKey
      );
      if (existing) {
        return null;
      }

      const created: MockRegistration = {
        key: nextRegistrationKey(),
        eventKey,
        userKey,
        name,
        qrCode: qrFor(eventKey, userKey),
        attended: false,
        status: 'pending',
        participationRole,
      };

      changedLocally.current = true;
      setRegistrations((prev) => [...prev, created]);
      void api.createRegistration(created);
      return created;
    },
    [registrations]
  );

  const markAttended = useCallback<RegistrationsContextValue['markAttended']>((qrCode) => {
    const target = registrations.find((item) => item.qrCode === qrCode);
    if (!target || target.attended) {
      return false;
    }

    changedLocally.current = true;
    setRegistrations((prev) =>
      prev.map((item) => (item.qrCode === qrCode ? { ...item, attended: true } : item))
    );
    void api.checkIn(qrCode);
    return true;
  }, [registrations]);

  const value = useMemo<RegistrationsContextValue>(
    () => ({
      registrations,
      register,
      markAttended,
      findByQr: (qrCode) => registrations.find((item) => item.qrCode === qrCode),
      registrationsForUser: (userKey) =>
        registrations.filter((item) => item.userKey === userKey),
      registrationsForEvent: (eventKey) =>
        registrations.filter((item) => item.eventKey === eventKey),
      isRegistered: (userKey, eventKey) =>
        registrations.some((item) => item.userKey === userKey && item.eventKey === eventKey),
    }),
    [registrations, register, markAttended]
  );

  return (
    <RegistrationsContext.Provider value={value}>{children}</RegistrationsContext.Provider>
  );
}

export function useRegistrations(): RegistrationsContextValue {
  return useContext(RegistrationsContext);
}
