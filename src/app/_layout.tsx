import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Colors } from '@/constants/theme';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EventsProvider } from '@/context/events';
import { RegistrationsProvider } from '@/context/registrations';
import {
  DemoSessionContext,
  DEMO_SESSION_INITIAL,
  type DemoSession,
} from '@/context/demo-session';
import type { MockUser } from '@/data/mock';
import styles from '@/styles/_layout.styles';

export default function RootLayout() {
  const [session, setSession] = useState<DemoSession>(DEMO_SESSION_INITIAL);

  function signIn(user: MockUser) {
    setSession({ user, role: user.role, isDemo: true });
  }

  function updateUser(user: MockUser) {
    setSession((previous) => (previous.user ? { ...previous, user } : previous));
  }

  function signOut() {
    setSession(DEMO_SESSION_INITIAL);
  }

  const screenOptions = useMemo(
    () => ({
      headerShown: false,
      contentStyle: { backgroundColor: Colors.background },
      animation: 'slide_from_right' as const,
    }),
    []
  );

  return (
    <DemoSessionContext.Provider value={{ ...session, signIn, updateUser, signOut }}>
      <EventsProvider>
        <RegistrationsProvider>
          <View style={styles.root}>
            <StatusBar style="dark" />
            <Stack screenOptions={screenOptions}>
              <Stack.Screen name="login" />
              <Stack.Screen name="sign-up" />
              <Stack.Screen name="dashboard" />
              <Stack.Screen name="organizer-dashboard" />
              <Stack.Screen name="staff-dashboard" />
              <Stack.Screen name="participant-dashboard" />
              <Stack.Screen name="events" />
              <Stack.Screen name="assign-staff" />
              <Stack.Screen name="assignment-details" />
              <Stack.Screen name="event-detail" />
              <Stack.Screen name="edit-event" />
              <Stack.Screen name="profile" />
              <Stack.Screen name="create-event" />
              <Stack.Screen name="register-event" />
              <Stack.Screen name="my-qr" />
              <Stack.Screen name="scan-qr" />
              <Stack.Screen name="participants" />
              <Stack.Screen name="attendance" />
              <Stack.Screen name="reports" />
              <Stack.Screen name="my-registrations" />
              <Stack.Screen name="user-management" />
            </Stack>
          </View>
        </RegistrationsProvider>
      </EventsProvider>
    </DemoSessionContext.Provider>
  );
}
