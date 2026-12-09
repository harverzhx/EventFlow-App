import { AuroraBackground } from '@/components/aurora-background';
import { GlassSurface } from '@/components/glass-surface';
import { Colors, Radius } from '@/constants/theme';
import { useDemoSession } from '@/context/demo-session';
import { useEvents } from '@/context/events';
import { useResponsive } from '@/hooks/use-responsive';
import { useRouteGuard } from '@/hooks/use-route-guard';
import styles from '@/styles/assignment-details.styles';
import { Feather } from '@expo/vector-icons';
import { BlurTargetView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Animated, { FadeInDown } from 'react-native-reanimated';

export default function AssignmentDetailsScreen() {
  useRouteGuard('/assignment-details');
  const { eventKey } = useLocalSearchParams<{ eventKey: string }>();
  const { user } = useDemoSession();
  const { events } = useEvents();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const { contentWidth, inset } = useResponsive();

  const event = eventKey ? events.find((e) => e.key === eventKey) : undefined;
  const isOwner = user ? event?.organizerId === user.key : false;
  const isAdmin = user?.role === 'admin';

  if (!event || (!isOwner && !isAdmin)) {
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
              <Text style={styles.eyebrow}>EVENTFLOW</Text>
              <Text style={styles.title}>Assignment Details</Text>
              <Text style={styles.subtitle}>View staff assignments for this event.</Text>
            </Animated.View>
            <GlassSurface
              style={styles.emptyCard}
              borderRadius={Radius.lg}
              blurTarget={blurTarget}
              intensity={40}
              overlayColor="rgba(255, 255, 255, 0.75)"
              tintColor="rgba(255, 255, 255, 0.75)">
              <Feather name="user" size={40} color={Colors.textMuted} />
              <Text style={styles.emptyTitle}>Not authorized</Text>
              <Text style={styles.emptyText}>
                You can only view assignments for events you organize.
              </Text>
            </GlassSurface>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  const assignedStaff = (event.assignedStaff ?? []).map((key) => {
    const u = [
      { key: 'u1', name: 'Dave Archie Magsayo', role: 'Admin' },
      { key: 'u2', name: 'John Harvy Baje', role: 'Staff / Assistant' },
      { key: 'u3', name: 'Marian Muit', role: 'Event Organizer' },
      { key: 'u4', name: 'Ana Reyes', role: 'Event Organizer' },
      { key: 'u5', name: 'Bea Andilab', role: 'Participant / Contestant' },
    ].find((x) => x.key === key);
    return u ?? { key, name: `Staff ${key}`, role: 'Staff' };
  });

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
              <Text style={styles.title}>Assignment Details</Text>
              <Text style={styles.subtitle}>{event.title}</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(480)} style={styles.section}>
            <Text style={styles.sectionTitle}>Event Information</Text>
            <Text style={styles.sectionHint}>Details and assigned staff for this event.</Text>
          </Animated.View>

          <GlassSurface
            style={styles.card}
            borderRadius={Radius.lg}
            blurTarget={blurTarget}
            intensity={40}
            overlayColor="rgba(255, 255, 255, 0.7)"
            tintColor="rgba(255, 255, 255, 0.7)">
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Event</Text>
              <Text style={styles.detailValue}>{event.title}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Date</Text>
              <Text style={styles.detailValue}>{event.day} {event.month}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Time</Text>
              <Text style={styles.detailValue}>{event.time}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Venue</Text>
              <Text style={styles.detailValue}>{event.venue}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status</Text>
              <Text style={styles.detailValue}>{event.status}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Organizer</Text>
              <Text style={styles.detailValue}>{event.organizer}</Text>
            </View>
          </GlassSurface>

          <Animated.View entering={FadeInDown.delay(200).duration(480)} style={styles.section}>
            <Text style={styles.sectionTitle}>Assigned Staff</Text>
            <Text style={styles.sectionHint}>Staff members and their roles.</Text>
          </Animated.View>

          <View style={styles.list}>
            {assignedStaff.length === 0 ? (
              <GlassSurface
                style={styles.emptyCard}
                borderRadius={Radius.lg}
                blurTarget={blurTarget}
                intensity={40}
                overlayColor="rgba(255, 255, 255, 0.7)"
                tintColor="rgba(255, 255, 255, 0.7)">
                <Feather name="user" size={40} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>No staff assigned</Text>
                <Text style={styles.emptyText}>Assign staff to this event.</Text>
              </GlassSurface>
            ) : (
              assignedStaff.map((a, index) => (
                <GlassSurface
                  key={a.key}
                  style={styles.row}
                  borderRadius={Radius.lg}
                  blurTarget={blurTarget}
                  intensity={40}
                  overlayColor="rgba(255, 255, 255, 0.7)"
                  tintColor="rgba(255, 255, 255, 0.7)">
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowName}>{a.name}</Text>
                    <Text style={styles.rowMeta}>{a.role}</Text>
                  </View>
                  <Feather name="user-check" size={18} color={Colors.primary} />
                </GlassSurface>
              ))
            )}
          </View>

          <View style={styles.spacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
