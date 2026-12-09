import type { MockEvent, MockUser, UserRole } from '@/data/mock';

/**
 * Frontend route access map.
 *
 * These guards only control which screens the UI reveals for the signed-in
 * role. They are not a security boundary — the Express API is the source of
 * truth for stored data, and authorization is enforced here only in the app.
 *
 * `public` routes are reachable without a session (login, sign-up).
 * All other routes require a signed-in role.
 */
export const ROUTE_ACCESS: Record<string, UserRole[] | 'public'> = {
  '/login': 'public',
  '/sign-up': 'public',
  '/dashboard': ['admin', 'staff', 'participant', 'organizer'],
  '/organizer-dashboard': ['admin', 'organizer'],
  '/staff-dashboard': ['admin', 'staff'],
  '/participant-dashboard': ['admin', 'participant'],
  '/events': ['admin', 'staff', 'participant', 'organizer'],
  '/profile': ['admin', 'staff', 'participant', 'organizer'],
  '/create-event': ['admin', 'organizer'],
  '/edit-event': ['admin', 'organizer'],
  '/event-detail': ['admin', 'staff', 'participant', 'organizer'],
  '/register-event': ['admin', 'participant', 'organizer'],
  '/my-qr': ['admin', 'participant', 'organizer'],
  '/my-registrations': ['admin', 'participant', 'organizer'],
  '/scan-qr': ['admin', 'staff'],
  '/participants': ['admin', 'staff', 'organizer'],
  '/attendance': ['admin', 'staff', 'organizer'],
  '/reports': ['admin', 'organizer'],
  '/assign-staff': ['admin', 'organizer'],
  '/assignment-details': ['admin', 'organizer'],
  '/user-management': ['admin'],
};

/** Can this role open this route? No role = no session = public routes only. */
export function canAccess(route: string, role: UserRole | null, user?: MockUser | null): boolean {
  const access = ROUTE_ACCESS[route];

  if (!access || access === 'public') {
    return true;
  }
  if (!role) {
    return false;
  }

  if (route === '/create-event') {
    return canCreateEvent(user);
  }

  return access.includes(role);
}

/** Can the user create a new event? Admin or Event Organizer. */
export function canCreateEvent(user: MockUser | null | undefined): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return user.role === 'organizer';
}

/** Can the user edit this event? Admin or the event's owner (organizerId). */
export function canEditEvent(user: MockUser | null, event: MockEvent | undefined): boolean {
  if (!user || !event) return false;
  if (user.role === 'admin') return true;
  return event.organizerId === user.key;
}

/** Can the user delete this event? Admin or the event's owner (organizerId). */
export function canDeleteEvent(user: MockUser | null, event: MockEvent | undefined): boolean {
  return canEditEvent(user, event);
}
