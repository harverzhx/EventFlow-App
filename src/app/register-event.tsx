import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { BlurTargetView } from 'expo-blur';
import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuroraBackground } from '@/components/aurora-background';
import { GlassSurface } from '@/components/glass-surface';
import { PrimaryButton } from '@/components/primary-button';
import { useEvents } from '@/context/events';
import { useRegistrations } from '@/context/registrations';
import { useDemoSession } from '@/context/demo-session';
import { useResponsive } from '@/hooks/use-responsive';
import { useRouteGuard } from '@/hooks/use-route-guard';
import { computeEventStats } from '@/utils/event-stats';
import styles from '@/styles/register-event.styles';

import Animated,
  { FadeInDown } from 'react-native-reanimated';

const ROLE_PARTICIPATION_TYPES: ('participant' | 'representative' | 'contestant')[] = [
  'participant',
  'representative',
  'contestant',
];

export default function RegisterEventScreen() {
  useRouteGuard('/register-event');
  const { events } = useEvents();
  const { register, isRegistered, registrations } = useRegistrations();
  const { user } = useDemoSession();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const { contentWidth, inset } = useResponsive();

  const eventStats = computeEventStats(events, registrations);

  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [participationRole, setParticipationRole] = useState<'participant' | 'representative' | 'contestant'>('participant');

  function handleRegister() {
    if (!selectedEvent || !user) {
      return;
    }

    if (isRegistered(user.key, selectedEvent)) {
      setDuplicate(true);
      Alert.alert(
        'Already registered',
        'You are already registered for this event. (Duplicate registration prevented.)'
      );
      return;
    }

    register(user.key, selectedEvent, user.name, participationRole);
    setRegistered(true);
    Alert.alert(
      'Registration complete',
      'Your QR code is ready. Show it at the check-in table.'
    );
  }

  function selectEvent(key: string) {
    setSelectedEvent(key);
    setRegistered(false);
    setDuplicate(false);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <AuroraBackground intensity={0.7} />
      </BlurTargetView>

      <View style={[styles.root, { paddingHorizontal: inset }]}>
        <ScrollView
          style={[styles.shell, { width: contentWidth }]}
          contentContainerStyle={styles.shellContent}
          showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.duration(520)} style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              style={styles.backButton}
              onPress={() => router.back()}>
              <Feather name="chevron-left" size={22} color={Colors.navy} />
            </Pressable>

            <View style={styles.headerText}>
              <Text style={styles.eyebrow}>EVENTFLOW</Text>
              <Text style={styles.title}>Register for an Event</Text>
              <Text style={styles.subtitle}>Participant: {user?.name ?? 'Unknown'}</Text>
            </View>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(120).duration(480)}
            style={styles.section}>
            <Text style={styles.sectionTitle}>Select an event</Text>
            <Text style={styles.sectionHint}>Choose which event you want to join.</Text>
          </Animated.View>

          <View style={styles.eventList}>
            {events.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="calendar" size={40} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No events available</Text>
                <Text style={styles.emptyText}>
                  There are no events open for registration right now.
                </Text>
              </View>
            ) : (
              events.map((event, index) => {
                const selected = selectedEvent === event.key;

                return (
                  <Animated.View
                    key={event.key}
                    entering={FadeInDown.delay(180 + index * 60).duration(440)}>
                    <GlassSurface
                      style={[styles.eventRow, selected && styles.eventRowSelected]}
                      borderRadius={Radius.lg}
                      blurTarget={blurTarget}
                      intensity={40}
                      overlayColor="rgba(255, 255, 255, 0.7)"
                      tintColor="rgba(255, 255, 255, 0.7"
                      isInteractive>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Select ${event.title}`}
                        onPress={() => selectEvent(event.key)}>
                        <View style={styles.eventRowInner}>
                          <View style={styles.dateBadge}>
                            <Text style={styles.dateDay}>{event.day}</Text>
                            <Text style={styles.dateMonth}>{event.month}</Text>
                          </View>

                          <View style={styles.eventInfo}>
                            <Text style={styles.eventTitle} numberOfLines={1}>
                              {event.title}
                            </Text>
                            <Text style={styles.eventMeta} numberOfLines={1}>
                              {event.time} · {event.venue}
                            </Text>
                            <Text style={styles.eventMeta} numberOfLines={1}>
                              {eventStats.get(event.key)?.registered ?? 0}/{event.capacity} registered
                              {user && isRegistered(user.key, event.key) ? ' · You joined' : ''}
                            </Text>
                          </View>

                          <View style={[styles.radio, selected && styles.radioSelected]}>
                            {selected ? <Feather name="check" size={14} color={Colors.white} /> : null}
                          </View>
                        </View>
                      </Pressable>
                    </GlassSurface>
                  </Animated.View>
                );
              })
            )}
          </View>

          {selectedEvent ? (
            <Animated.View entering={FadeInDown.delay(240).duration(440)} style={styles.actions}>
              <GlassSurface
                style={styles.roleCard}
                borderRadius={Radius.lg}
                blurTarget={blurTarget}
                intensity={40}
                overlayColor="rgba(255, 255, 255, 0.7)"
                tintColor="rgba(255, 255, 255, 0.7)">
                <Text style={styles.roleLabel}>Participation role</Text>
                <View style={styles.roleOptions}>
                  {ROLE_PARTICIPATION_TYPES.map((value) => (
                    <Pressable
                      key={value}
                      accessibilityRole="button"
                      accessibilityLabel={`Participate as ${value}`}
                      style={[
                        styles.roleChip,
                        participationRole === value && styles.roleChipSelected,
                      ]}
                      onPress={() => setParticipationRole(value)}>
                      <Text style={[styles.roleChipText, participationRole === value && styles.roleChipTextSelected]}>
                        {value.charAt(0).toUpperCase() + value.slice(1)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </GlassSurface>
              <PrimaryButton
                label={registered ? 'View My QR Code' : 'Register Now'}
                icon={registered ? 'grid' : 'user-plus'}
                onPress={() => (registered ? router.push('/my-qr') : handleRegister())}
              />
              {duplicate ? (
                <Text style={styles.duplicateNote}>
                  You are already registered for this event.
                </Text>
              ) : null}
            </Animated.View>
          ) : null}

          <View style={styles.spacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
