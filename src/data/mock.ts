export type UserRole = 'admin' | 'organizer' | 'staff' | 'participant';

export const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Admin',
  organizer: 'Event Organizer',
  staff: 'Staff / Assistant',
  participant: 'Participant / Contestant',
};

export type MockUser = {
  key: string;
  name: string;
  email: string;
  role: UserRole;
  /** Name parts returned by the server for accounts created through the API. */
  firstName?: string;
  middleName?: string;
  lastName?: string;
  displayName?: string;
  /** The signed-in user; session state is kept in memory. */
  isCurrent?: boolean;
};

export const CURRENT_USER: MockUser = {
  key: 'u1',
  name: 'Dave Archie Magsayo',
  firstName: 'Dave',
  middleName: 'Archie',
  lastName: 'Magsayo',
  displayName: 'Dave Archie Magsayo',
  email: 'dave.magsayo@jmsu.edu.ph',
  role: 'admin',
  isCurrent: true,
};

export const MOCK_USERS: MockUser[] = [
  CURRENT_USER,
  {
    key: 'u2',
    name: 'John Harvy Baje',
    firstName: 'John',
    middleName: 'Harvy',
    lastName: 'Baje',
    displayName: 'John Harvy Baje',
    email: 'harvy.baje@jmsu.edu.ph',
    role: 'staff',
  },
  {
    key: 'u3',
    name: 'Marian Muit',
    firstName: 'Marian',
    middleName: '',
    lastName: 'Muit',
    displayName: 'Marian Muit',
    email: 'marian.muit@jmsu.edu.ph',
    role: 'organizer',
  },
  {
    key: 'u4',
    name: 'Ana Reyes',
    firstName: 'Ana',
    middleName: '',
    lastName: 'Reyes',
    displayName: 'Ana Reyes',
    email: 'ana.reyes@jmsu.edu.ph',
    role: 'organizer',
  },
  {
    key: 'u5',
    name: 'Bea Andilab',
    firstName: 'Bea',
    middleName: '',
    lastName: 'Andilab',
    displayName: 'Bea Andilab',
    email: 'bea.andilab@jmsu.edu.ph',
    role: 'participant',
  },
];

export type MockEvent = {
  key: string;
  title: string;
  description: string;
  category: string;
  organizer: string;
  /** Reliable creator user key for ownership checks. */
  organizerId: string;
  day: string;
  month: string;
  year: string;
  time: string;
  venue: string;
  registrationDeadline: string;
  capacity: number;
  maxParticipants: number;
  registered: number;
  /** Participants who scanned in at the event. */
  attended: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  assignedStaff: string[];
};

export const MOCK_EVENTS: MockEvent[] = [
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
    registered: 3,
    attended: 3,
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
    registered: 2,
    attended: 0,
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
    registered: 0,
    attended: 0,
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
    registered: 1,
    attended: 0,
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
    registered: 0,
    attended: 0,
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
    registered: 0,
    attended: 0,
    status: 'upcoming',
    assignedStaff: [],
  },
];

/** Participants registered to an event, with their check-in state. */
export type MockRegistration = {
  key: string;
  eventKey: string;
  userKey: string;
  name: string;
  qrCode: string;
  attended: boolean;
  /** Registration status: Pending, Approved, Rejected, Cancelled. */
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  /** Event-specific participation role (separate from account role). */
  participationRole?: 'participant' | 'representative' | 'contestant';
};

export const MOCK_REGISTRATIONS: MockRegistration[] = [
  { key: 'r1', eventKey: 'e1', userKey: 'u3', name: 'Marian Muit', qrCode: 'EF-E1-U3', attended: true, status: 'approved', participationRole: 'participant' },
  { key: 'r2', eventKey: 'e1', userKey: 'u4', name: 'Ana Reyes', qrCode: 'EF-E1-U4', attended: true, status: 'approved', participationRole: 'participant' },
  { key: 'r3', eventKey: 'e1', userKey: 'u5', name: 'Bea Andilab', qrCode: 'EF-E1-U5', attended: true, status: 'approved', participationRole: 'participant' },
  { key: 'r4', eventKey: 'e2', userKey: 'u3', name: 'Marian Muit', qrCode: 'EF-E2-U3', attended: false, status: 'pending', participationRole: 'representative' },
  { key: 'r5', eventKey: 'e2', userKey: 'u4', name: 'Ana Reyes', qrCode: 'EF-E2-U4', attended: false, status: 'pending', participationRole: 'contestant' },
  { key: 'r6', eventKey: 'e4', userKey: 'u5', name: 'Bea Andilab', qrCode: 'EF-E4-U5', attended: false, status: 'pending', participationRole: 'participant' },
];

/** Quick actions shown on the dashboard, per role and user capabilities. */
export function quickActionsForRole(role: UserRole, user?: MockUser | null) {
  if (role === 'admin') {
    return [
      { key: 'create', label: 'Create Event', caption: 'Add a new event', icon: 'plus-circle', route: '/create-event' },
      { key: 'participants', label: 'Participants', caption: 'Registered list', icon: 'users', route: '/participants' },
      { key: 'attendance', label: 'Attendance', caption: 'Check-in records', icon: 'check-square', route: '/attendance' },
      { key: 'reports', label: 'Reports', caption: 'Summary & export', icon: 'bar-chart-2', route: '/reports' },
      { key: 'users', label: 'Users', caption: 'Manage accounts', icon: 'user-check', route: '/user-management' },
    ] as const;
  }

  if (role === 'organizer') {
    return [
      { key: 'create', label: 'Create Event', caption: 'Add a new event', icon: 'plus-circle', route: '/create-event' },
      { key: 'events', label: 'Events', caption: 'Browse all events', icon: 'calendar', route: '/events' },
      { key: 'participants', label: 'Participants', caption: 'Registered list', icon: 'users', route: '/participants' },
      { key: 'attendance', label: 'Attendance', caption: 'Check-in records', icon: 'check-square', route: '/attendance' },
      { key: 'my-qr', label: 'My QR Code', caption: 'Show at check-in', icon: 'grid', route: '/my-qr' },
      { key: 'my-reg', label: 'My Registrations', caption: 'My registrations', icon: 'calendar', route: '/my-registrations' },
    ] as const;
  }

  if (role === 'staff') {
    return [
      { key: 'scan', label: 'Scan QR', caption: 'Check in a participant', icon: 'maximize', route: '/scan-qr' },
      { key: 'attendance', label: 'Attendance', caption: 'Check-in records', icon: 'check-square', route: '/attendance' },
      { key: 'participants', label: 'Participants', caption: 'Registered list', icon: 'users', route: '/participants' },
    ] as const;
  }

  // participant
  return [
    { key: 'register', label: 'Register', caption: 'Join an event', icon: 'edit-3', route: '/register-event' },
    { key: 'my-qr', label: 'My QR Code', caption: 'Show at check-in', icon: 'grid', route: '/my-qr' },
    { key: 'my-reg', label: 'My Registrations', caption: 'My registrations', icon: 'calendar', route: '/my-registrations' },
  ] as const;
}
