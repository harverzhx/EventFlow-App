import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useDemoSession } from '@/context/demo-session';
import { MOCK_EVENTS, type MockEvent } from '@/data/mock';
import { api } from '@/lib/api';

/**
 * Event store backed by the EventFlow API (`server/` → SQLite).
 *
 * Events are loaded from the server on mount and every change is written back,
 * so they survive a refresh. When the API is unreachable the provider keeps
 * using the in-memory sample data, which keeps an offline demo working.
 */

let keySequence = 0;

function nextEventKey(): string {
  keySequence += 1;
  return `e_${Date.now().toString(36)}${keySequence}`;
}

type EventsContextValue = {
  events: MockEvent[];
  addEvent: (draft: Omit<MockEvent, 'key' | 'registered' | 'attended'>) => MockEvent;
  updateEvent: (key: string, patch: Partial<MockEvent>) => void;
  deleteEvent: (key: string) => void;
  getEvent: (key: string) => MockEvent | undefined;
};

const EventsContext = createContext<EventsContextValue>({
  events: MOCK_EVENTS,
  addEvent: (draft) => ({ ...draft, key: 'x', registered: 0, attended: 0 }),
  updateEvent: () => {},
  deleteEvent: () => {},
  getEvent: () => undefined,
});

export function EventsProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<MockEvent[]>(MOCK_EVENTS);
  const changedLocally = useRef(false);
  const { user } = useDemoSession();

  // Pull the persisted events once on mount. Offline → keep the sample data.
  useEffect(() => {
    let active = true;

    void api.getEvents().then((remote) => {
      if (active && remote && !changedLocally.current) {
        setEvents(remote);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const addEvent = useCallback<EventsContextValue['addEvent']>((draft) => {
    const created: MockEvent = {
      ...draft,
      key: nextEventKey(),
      registered: 0,
      attended: 0,
      organizerId: user?.key ?? '',
    };

    changedLocally.current = true;
    setEvents((prev) => [...prev, created]);
    void api.createEvent(created);
    return created;
  }, [user]);

  const updateEvent = useCallback<EventsContextValue['updateEvent']>((key, patch) => {
    if (!user) return;

    const target = events.find((event) => event.key === key);
    if (!target) return;

    const isOwner = target.organizerId === user.key;
    if (user.role !== 'admin' && !isOwner) return;

    changedLocally.current = true;
    setEvents((prev) => prev.map((event) => (event.key === key ? { ...event, ...patch } : event)));
    void api.updateEvent(key, patch);
  }, [events, user]);

  const deleteEvent = useCallback<EventsContextValue['deleteEvent']>((key) => {
    if (!user) return;

    const target = events.find((event) => event.key === key);
    const isOwner = target ? target.organizerId === user.key : false;
    if (user.role !== 'admin' && !isOwner) return;

    changedLocally.current = true;
    setEvents((prev) => prev.filter((event) => event.key !== key));
    void api.deleteEvent(key);
  }, [events, user]);

  const getEvent = useCallback<EventsContextValue['getEvent']>(
    (key) => events.find((event) => event.key === key),
    [events]
  );

  const value = useMemo(
    () => ({ events, addEvent, updateEvent, deleteEvent, getEvent }),
    [events, addEvent, updateEvent, deleteEvent, getEvent]
  );

  return <EventsContext.Provider value={value}>{children}</EventsContext.Provider>;
}

export function useEvents(): EventsContextValue {
  return useContext(EventsContext);
}
