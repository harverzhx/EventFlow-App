import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { BlurTargetView } from 'expo-blur';
import { router } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuroraBackground } from '@/components/aurora-background';
import { FormField } from '@/components/form-field';
import { GlassSurface } from '@/components/glass-surface';
import { useDemoSession } from '@/context/demo-session';
import {
  MOCK_USERS,
  ROLE_LABEL,
  type MockUser,
  type UserRole,
} from '@/data/mock';
import { api } from '@/lib/api';
import { useResponsive } from '@/hooks/use-responsive';
import { useRouteGuard } from '@/hooks/use-route-guard';
import styles from '@/styles/user-management.styles';

import Animated,
  { FadeInDown } from 'react-native-reanimated';

const ROLE_TINT: Record<MockUser['role'], string> = {
  admin: '#FEF3C7',
  organizer: '#E0E7FF',
  staff: '#DBEAFE',
  participant: '#DCFCE7',
};

const ROLE_TEXT: Record<MockUser['role'], string> = {
  admin: '#92400E',
  organizer: '#3730A3',
  staff: '#1E40AF',
  participant: '#166534',
};

const ROLE_SHORT: Record<MockUser['role'], string> = {
  admin: 'Admin',
  organizer: 'Organizer',
  staff: 'Staff',
  participant: 'Participant',
};

const ROLE_OPTIONS: UserRole[] = ['admin', 'organizer', 'staff', 'participant'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Draft = {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  role: UserRole;
};

function nameOf(user: MockUser): string {
  return user.displayName ?? user.name;
}

function draftFrom(user: MockUser): Draft {
  const parts = user.name.split(' ').filter(Boolean);

  return {
    firstName: user.firstName ?? parts[0] ?? '',
    middleName: user.middleName ?? '',
    lastName: user.lastName ?? parts[parts.length - 1] ?? '',
    email: user.email,
    role: user.role,
  };
}

export default function UserManagementScreen() {
  useRouteGuard('/user-management');
  const { user: sessionUser, updateUser } = useDemoSession();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const { contentWidth, inset } = useResponsive();
  const [users, setUsers] = useState<MockUser[]>(MOCK_USERS);
  const [serverOnline, setServerOnline] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    void api.getUsers().then((remote) => {
      if (!active || !remote) return;
      setUsers(remote);
      setServerOnline(true);
    });

    return () => {
      active = false;
    };
  }, []);

  function startEdit(user: MockUser) {
    setEditingKey(user.key);
    setDraft(draftFrom(user));
  }

  function cancelEdit() {
    setEditingKey(null);
    setDraft(null);
  }

  function applyUser(next: MockUser) {
    setUsers((previous) =>
      previous.map((item) => (item.key === next.key ? next : item))
    );

    if (sessionUser?.key === next.key) {
      updateUser(next);
    }

    cancelEdit();
  }

  async function saveEdit(user: MockUser) {
    if (!draft || saving) return;

    const patch = {
      firstName: draft.firstName.trim(),
      middleName: draft.middleName.trim(),
      lastName: draft.lastName.trim(),
      email: draft.email.trim(),
      role: draft.role,
    };

    if (patch.firstName.length < 2) {
      Alert.alert('Check the details', 'First name must be at least 2 characters.');
      return;
    }
    if (patch.lastName.length < 2) {
      Alert.alert('Check the details', 'Last name must be at least 2 characters.');
      return;
    }
    if (!EMAIL_PATTERN.test(patch.email)) {
      Alert.alert('Check the details', 'Enter a valid email address.');
      return;
    }

    const duplicate = users.some(
      (item) => item.key !== user.key && item.email.toLowerCase() === patch.email.toLowerCase()
    );
    if (duplicate) {
      Alert.alert('Email already used', 'Another account already uses that email address.');
      return;
    }

    setSaving(true);
    const updated = await api.updateUser(user.key, patch);
    setSaving(false);

    if (!updated) {
      if (serverOnline) {
        Alert.alert(
          'Not saved',
          'The server could not update this account. Check the details and try again.'
        );
        return;
      }

      // Offline fallback: keep the edit in the in-memory sample list.
      const fullName = [patch.firstName, patch.middleName, patch.lastName]
        .filter(Boolean)
        .join(' ');

      applyUser({
        ...user,
        ...patch,
        name: fullName,
        displayName: fullName,
      });

      Alert.alert(
        'Saved locally',
        'The EventFlow server is offline, so this edit only lasts until the app reloads.'
      );
      return;
    }

    applyUser(updated);
    Alert.alert('Saved', `${nameOf(updated)}'s account was updated.`);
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
          keyboardShouldPersistTaps="handled"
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
              <Text style={styles.title}>User Management</Text>
              <Text style={styles.subtitle}>
                {serverOnline
                  ? 'Accounts stored by the EventFlow server'
                  : 'Sample accounts — server offline'}
              </Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(80).duration(480)} style={styles.noteWrap}>
            <Feather name="info" size={15} color={Colors.textMuted} />
            <Text style={styles.noteText}>
              {serverOnline
                ? 'Tap the pencil to edit a name, email address, or role. Changes are saved to the SQLite database.'
                : 'The server is offline. Edits stay in memory for this session only.'}
            </Text>
          </Animated.View>

          <View style={styles.list}>
            {users.map((user, index) => {
              const editing = editingKey === user.key && draft !== null;

              return (
                <Animated.View
                  key={user.key}
                  entering={FadeInDown.delay(140 + index * 60).duration(440)}>
                  <GlassSurface
                    style={styles.row}
                    borderRadius={Radius.lg}
                    blurTarget={blurTarget}
                    intensity={40}
                    overlayColor="rgba(255, 255, 255, 0.7)"
                    tintColor="rgba(255, 255, 255, 0.7)">
                    <View style={styles.rowMain}>
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                          {nameOf(user)
                            .split(' ')
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()}
                        </Text>
                      </View>

                      <View style={styles.rowInfo}>
                        <Text style={styles.rowName} numberOfLines={1}>
                          {nameOf(user)}
                        </Text>
                        <Text style={styles.rowMeta} numberOfLines={1}>
                          {user.email}
                        </Text>

                        <View
                          style={[
                            styles.roleBadge,
                            { backgroundColor: ROLE_TINT[user.role] },
                          ]}>
                          <Text style={[styles.roleBadgeText, { color: ROLE_TEXT[user.role] }]}>
                            {ROLE_SHORT[user.role]}
                          </Text>
                        </View>
                      </View>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${nameOf(user)}`}
                        accessibilityState={{ expanded: editing }}
                        hitSlop={8}
                        style={styles.editButton}
                        onPress={() => {
                          if (editing) {
                            cancelEdit();
                          } else {
                            startEdit(user);
                          }
                        }}>
                        <Feather
                          name={editing ? 'x' : 'edit-2'}
                          size={17}
                          color={Colors.primary}
                        />
                      </Pressable>
                    </View>

                    {editing ? (
                      <View style={styles.editPanel}>
                        <FormField
                          label="First Name"
                          icon="user"
                          placeholder="Juan"
                          value={draft.firstName}
                          autoCapitalize="words"
                          autoCorrect={false}
                          onChangeText={(value) =>
                            setDraft((previous) =>
                              previous ? { ...previous, firstName: value } : previous
                            )
                          }
                        />

                        <FormField
                          label="Middle Name (optional)"
                          icon="user"
                          placeholder="Santos"
                          value={draft.middleName}
                          autoCapitalize="words"
                          autoCorrect={false}
                          onChangeText={(value) =>
                            setDraft((previous) =>
                              previous ? { ...previous, middleName: value } : previous
                            )
                          }
                        />

                        <FormField
                          label="Last Name"
                          icon="user"
                          placeholder="Dela Cruz"
                          value={draft.lastName}
                          autoCapitalize="words"
                          autoCorrect={false}
                          onChangeText={(value) =>
                            setDraft((previous) =>
                              previous ? { ...previous, lastName: value } : previous
                            )
                          }
                        />

                        <FormField
                          label="Email"
                          icon="mail"
                          placeholder="you@example.com"
                          value={draft.email}
                          autoCapitalize="none"
                          autoCorrect={false}
                          keyboardType="email-address"
                          onChangeText={(value) =>
                            setDraft((previous) =>
                              previous ? { ...previous, email: value } : previous
                            )
                          }
                        />

                        <Text style={styles.fieldLabel}>Role</Text>
                        <View style={styles.rolePicker}>
                          {ROLE_OPTIONS.map((role) => {
                            const active = draft.role === role;

                            return (
                              <Pressable
                                key={role}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: active }}
                                accessibilityLabel={ROLE_LABEL[role]}
                                style={[
                                  styles.roleChip,
                                  active && styles.roleChipActive,
                                ]}
                                onPress={() =>
                                  setDraft((previous) =>
                                    previous ? { ...previous, role } : previous
                                  )
                                }>
                                <Text
                                  style={[
                                    styles.roleChipText,
                                    active && styles.roleChipTextActive,
                                  ]}>
                                  {ROLE_LABEL[role].split(' / ')[0]}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>

                        <View style={styles.editActions}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Cancel editing"
                            disabled={saving}
                            style={styles.cancelButton}
                            onPress={cancelEdit}>
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                          </Pressable>

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Save account changes"
                            disabled={saving}
                            style={styles.saveButton}
                            onPress={() => {
                              void saveEdit(user);
                            }}>
                            <Feather name="check" size={16} color={Colors.white} />
                            <Text style={styles.saveButtonText}>
                              {saving ? 'Saving...' : 'Save'}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    ) : null}
                  </GlassSurface>
                </Animated.View>
              );
            })}
          </View>

          <View style={styles.spacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
