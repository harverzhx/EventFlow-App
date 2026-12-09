import Constants from 'expo-constants';
import { Platform } from 'react-native';

import type { MockEvent, MockRegistration, MockUser, UserRole } from '@/data/mock';

/**
 * Thin client for the EventFlow API in `server/`.
 *
 * The base URL is discovered from the Expo dev server host, so a phone running
 * Expo Go reaches the laptop on the same Wi-Fi without any configuration.
 * Set `EXPO_PUBLIC_API_URL` to override it (for example a deployed server).
 */

const PORT = 4000;
const TIMEOUT_MS = 2500;

function resolveBaseUrl(): string {
  const explicit = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { expoGoConfig?: { debuggerHost?: string } }).expoGoConfig
      ?.debuggerHost;

  const host = hostUri?.split(':')[0];
  if (host) return `http://${host}:${PORT}`;

  // Android emulators map the host machine to 10.0.2.2.
  return Platform.OS === 'android' ? `http://10.0.2.2:${PORT}` : `http://localhost:${PORT}`;
}

export const API_BASE_URL = resolveBaseUrl();

async function request<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers ?? {}),
      },
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    // Server not running or unreachable — callers fall back to demo data.
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export type ApiAuthResult = {
  token: string;
  user: MockUser;
};

export type ApiHealth = {
  ok: boolean;
  storage: string;
  counts: { users: number; events: number; registrations: number };
};

export const api = {
  baseUrl: API_BASE_URL,

  health: () => request<ApiHealth>('/api/health'),

  getEvents: () => request<MockEvent[]>('/api/events'),
  createEvent: (event: MockEvent) =>
    request<MockEvent>('/api/events', { method: 'POST', body: JSON.stringify(event) }),
  updateEvent: (key: string, patch: Partial<MockEvent>) =>
    request<MockEvent>(`/api/events/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteEvent: (key: string) =>
    request<{ ok: boolean }>(`/api/events/${encodeURIComponent(key)}`, { method: 'DELETE' }),

  getRegistrations: () => request<MockRegistration[]>('/api/registrations'),
  createRegistration: (registration: MockRegistration) =>
    request<MockRegistration>('/api/registrations', {
      method: 'POST',
      body: JSON.stringify(registration),
    }),
  checkIn: (qrCode: string) =>
    request<MockRegistration>('/api/registrations/checkin', {
      method: 'POST',
      body: JSON.stringify({ qrCode }),
    }),

  getUsers: () => request<MockUser[]>('/api/users'),
  updateUser: (
    key: string,
    patch: {
      firstName?: string;
      middleName?: string;
      lastName?: string;
      email?: string;
      role?: UserRole;
    }
  ) =>
    request<MockUser>(`/api/users/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  signUp: (input: {
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    password: string;
    role?: UserRole;
  }) =>
    request<ApiAuthResult>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  login: (email: string, password: string) =>
    request<ApiAuthResult>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};
