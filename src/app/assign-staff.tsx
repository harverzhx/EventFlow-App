import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { BlurTargetView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnimatedPressable } from '@/components/animated-pressable';
import { AuroraBackground } from '@/components/aurora-background';
import { FormField } from '@/components/form-field';
import { GlassSurface } from '@/components/glass-surface';
import { PrimaryButton } from '@/components/primary-button';
import { useDemoSession } from '@/context/demo-session';
import { useEvents } from '@/context/events';
import { MOCK_USERS } from '@/data/mock';
import { useResponsive } from '@/hooks/use-responsive';
import { useRouteGuard } from '@/hooks/use-route-guard';
import { BottomNav } from '@/components/bottom-nav';
import styles from '@/styles/assign-staff.styles';

import Animated,
  { FadeInDown } from 'react-native-reanimated';

type StaffAssignment = {
  userKey: string;
  name: string;
  role: 'Judge' | 'Emcee' | 'Coordinator' | 'Assistant';
};

export default function AssignStaffScreen() {
  useRouteGuard('/assign-staff');
  const { eventKey: eventKeyParam } = useLocalSearchParams<{ eventKey?: string }>();
  const { user } = useDemoSession();
  const { events, updateEvent } = useEvents();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const { contentWidth, inset } = useResponsive();

  const [eventKey, setEventKey] = useState<string | null>(eventKeyParam ?? null);
  const [assignments, setAssignments] = useState<StaffAssignment[]>(() =>
    seedAssignments(eventKeyParam ?? null)
  );
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'Judge' | 'Emcee' | 'Coordinator' | 'Assistant'>('Assistant');

  const event = eventKey ? events.find((e) => e.key === eventKey) : undefined;

  // Already-saved staff for an event, resolved to display names.
  function seedAssignments(key: string | null): StaffAssignment[] {
    const current = key ? events.find((e) => e.key === key) : undefined;
    return (current?.assignedStaff ?? []).map((staffKey) => ({
      userKey: staffKey,
      name: MOCK_USERS.find((u) => u.key === staffKey)?.name ?? staffKey,
      role: 'Assistant' as StaffAssignment['role'],
    }));
  }
  const isOwner = user ? event?.organizerId === user.key : false;
  const isAdmin = user?.role === 'admin';

  const staffRoles: { value: 'Judge' | 'Emcee' | 'Coordinator' | 'Assistant'; label: string }[] = [
    { value: 'Judge', label: 'Judge' },
    { value: 'Emcee', label: 'Emcee' },
    { value: 'Coordinator', label: 'Coordinator' },
    { value: 'Assistant', label: 'Assistant' },
  ];

  function addAssignment() {
    const name = newStaffName.trim();
    if (!name || !event) {
      return;
    }

    const already = assignments.some((a) => a.name.toLowerCase() === name.toLowerCase());
    if (already) {
      Alert.alert('Duplicate', 'This staff member is already assigned.');
      return;
    }

    // Reuse a real demo account key when the typed name matches one, so the
    // assignment-details screen can resolve it.
    const match = MOCK_USERS.find((u) => u.name.toLowerCase() === name.toLowerCase());
    const key = match?.key ?? `staff-${Date.now()}`;

    setAssignments([...assignments, { userKey: key, name: match?.name ?? name, role: newStaffRole }]);
    setNewStaffName('');
  }

  function removeAssignment(index: number) {
    setAssignments(assignments.filter((_, i) => i !== index));
  }

  function saveAssignments() {
    if (!event) {
      return;
    }
    updateEvent(event.key, {
      assignedStaff: assignments.map((a) => a.userKey),
    });
    Alert.alert('Saved', 'Staff assignments saved to the event.');
  }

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
              <Text style={styles.title}>Assign Staff</Text>
              <Text style={styles.subtitle}>Assign staff roles to your event.</Text>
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
                You can only assign staff to events you organize.
              </Text>
            </GlassSurface>
          </ScrollView>
        </View>
      </SafeAreaView>
    );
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
              <Text style={styles.title}>Assign Staff</Text>
              <Text style={styles.subtitle}>{event.title}</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(480)} style={styles.section}>
            <Text style={styles.sectionTitle}>Select Event</Text>
            <Text style={styles.sectionHint}>Choose an event you organize to assign staff.</Text>
          </Animated.View>

          <View style={styles.eventList}>
            {events
              .filter((e) => e.organizerId === user?.key || user?.role === 'admin')
              .map((ev, index) => {
                const selected = eventKey === ev.key;
                return (
                  <AnimatedPressable
                    key={ev.key}
                    entering={FadeInDown.delay(180 + index * 60).duration(440)}
                    onPress={() => {
                      setEventKey(ev.key);
                      setAssignments(seedAssignments(ev.key));
                    }}
                    style={[styles.eventRow, selected && styles.eventRowSelected]}>
                    <View style={styles.eventRowInner}>
                      <View style={styles.dateBadge}>
                        <Text style={styles.dateDay}>{ev.day}</Text>
                        <Text style={styles.dateMonth}>{ev.month}</Text>
                      </View>
                      <View style={styles.eventInfo}>
                        <Text style={styles.eventTitle} numberOfLines={1}>{ev.title}</Text>
                        <Text style={styles.eventMeta} numberOfLines={1}>
                          {ev.time} · {ev.venue}
                        </Text>
                      </View>
                      <View style={[styles.radio, selected && styles.radioSelected]}>
                        {selected ? <Feather name="check" size={14} color={Colors.white} /> : null}
                      </View>
                    </View>
                  </AnimatedPressable>
                );
              })}
          </View>

          {eventKey ? (
            <>
              <Animated.View entering={FadeInDown.delay(240).duration(440)} style={styles.section}>
                <Text style={styles.sectionTitle}>Add Staff Member</Text>
                <Text style={styles.sectionHint}>Assign a role and responsibility.</Text>
              </Animated.View>

              <GlassSurface
                style={styles.card}
                borderRadius={Radius.lg}
                blurTarget={blurTarget}
                intensity={40}
                overlayColor="rgba(255, 255, 255, 0.7)"
                tintColor="rgba(255, 255, 255, 0.7)">
                <View style={styles.form}>
                  <Text style={styles.formLabel}>Staff Name</Text>
                  <FormField
                    label=""
                    icon="user"
                    value={newStaffName}
                    onChangeText={setNewStaffName}
                    placeholder="e.g. Ana Reyes"
                    autoCapitalize="words"
                  />
                  <View style={styles.roleSelector}>
                    {staffRoles.map((r) => (
                      <Pressable
                        key={r.value}
                        accessibilityRole="button"
                        style={[styles.roleChip, newStaffRole === r.value && styles.roleChipSelected]}
                        onPress={() => setNewStaffRole(r.value)}>
                        <Text style={[styles.roleChipText, newStaffRole === r.value && styles.roleChipTextSelected]}>
                          {r.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <PrimaryButton
                    label="Add Staff"
                    icon="user-plus"
                    onPress={addAssignment}
                  />
                </View>
              </GlassSurface>

              <Animated.View entering={FadeInDown.delay(320).duration(440)} style={styles.section}>
                <Text style={styles.sectionTitle}>Current Assignments</Text>
                <Text style={styles.sectionHint}>Staff assigned to this event.</Text>
              </Animated.View>

              <View style={styles.list}>
                {assignments.length === 0 ? (
                  <GlassSurface
                    style={styles.emptyCard}
                    borderRadius={Radius.lg}
                    blurTarget={blurTarget}
                    intensity={40}
                    overlayColor="rgba(255, 255, 255, 0.7)"
                    tintColor="rgba(255, 255, 255, 0.7)">
                    <Feather name="user" size={40} color={Colors.textMuted} />
                    <Text style={styles.emptyTitle}>No staff assigned yet</Text>
                    <Text style={styles.emptyText}>Add a staff member above.</Text>
                  </GlassSurface>
                ) : (
                  assignments.map((a, index) => (
                    <GlassSurface
                      key={a.userKey}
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
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Remove staff"
                        hitSlop={8}
                        style={styles.removeButton}
                        onPress={() => removeAssignment(index)}>
                        <Feather name="trash-2" size={16} color={Colors.danger} />
                      </Pressable>
                    </GlassSurface>
                  ))
                )}
              </View>

              <PrimaryButton
                label="Save Assignments"
                icon="save"
                onPress={saveAssignments}
              />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View assignment details"
                style={({ pressed }) => (pressed ? { opacity: 0.85 } : undefined)}
                onPress={() =>
                  router.push({ pathname: '/assignment-details', params: { eventKey } })
                }>
                <GlassSurface
                  style={styles.detailsLink}
                  borderRadius={Radius.lg}
                  blurTarget={blurTarget}
                  intensity={40}
                  overlayColor="rgba(255, 255, 255, 0.7)"
                  tintColor="rgba(255, 255, 255, 0.7)">
                  <View style={styles.detailsIcon}>
                    <Feather name="clipboard" size={18} color={Colors.primary} />
                  </View>
                  <View style={styles.detailsText}>
                    <Text style={styles.detailsTitle}>View Assignment Details</Text>
                    <Text style={styles.detailsMeta}>Event info and assigned staff</Text>
                  </View>
                  <Feather name="chevron-right" size={18} color={Colors.textMuted} />
                </GlassSurface>
              </Pressable>
            </>
          ) : null}

          <View style={styles.spacer} />
        </ScrollView>
      </View>

      <BottomNav activeKey="home" blurTargetRef={blurTarget} />
    </SafeAreaView>
  );
}
