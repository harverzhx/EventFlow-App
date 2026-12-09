import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { BlurTargetView } from 'expo-blur';
import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuroraBackground } from '@/components/aurora-background';
import { BottomNav } from '@/components/bottom-nav';
import { FormField } from '@/components/form-field';
import { GlassSurface } from '@/components/glass-surface';
import { PrimaryButton } from '@/components/primary-button';
import { useDemoSession } from '@/context/demo-session';
import { ROLE_LABEL } from '@/data/mock';
import { useResponsive } from '@/hooks/use-responsive';
import { useRouteGuard } from '@/hooks/use-route-guard';
import { api } from '@/lib/api';
import styles from '@/styles/profile.styles';

import Animated,
  { FadeInDown } from 'react-native-reanimated';

type UserInfo = {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  role: string;
  phone: string;
  location: string;
};

/** Fields that can be edited and persisted through the API. */
const EDIT_FIELDS = [
  { key: 'firstName', label: 'First Name', icon: 'user', placeholder: 'Juan' },
  { key: 'middleName', label: 'Middle Name (optional)', icon: 'user', placeholder: 'Santos' },
  { key: 'lastName', label: 'Last Name', icon: 'user', placeholder: 'Dela Cruz' },
  { key: 'email', label: 'Email', icon: 'mail', placeholder: 'you@example.com' },
] as const;

/** Read-only summary rows. */
const VIEW_FIELDS = [
  { key: 'fullName', label: 'Full Name', icon: 'user' },
  { key: 'email', label: 'Email', icon: 'mail' },
  { key: 'role', label: 'Role', icon: 'briefcase' },
  { key: 'phone', label: 'Phone', icon: 'phone' },
  { key: 'location', label: 'Location', icon: 'map-pin' },
] as const;

export default function ProfileScreen() {
  useRouteGuard('/profile');
  const { user, signOut, updateUser } = useDemoSession();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const { contentWidth, inset } = useResponsive();

  const INITIAL_INFO: UserInfo = {
    firstName: user?.firstName ?? user?.name?.split(' ')[0] ?? '',
    middleName: user?.middleName ?? '',
    lastName: user?.lastName ?? user?.name?.split(' ').slice(-1)[0] ?? '',
    email: user?.email ?? '',
    role: user ? ROLE_LABEL[user.role] : 'Not signed in',
    phone: '+63 917 123 4567',
    location: 'Cagayan de Oro, Philippines',
  };

  const [info, setInfo] = useState<UserInfo>(INITIAL_INFO);
  const [draft, setDraft] = useState<UserInfo>(INITIAL_INFO);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const fullName = [info.firstName, info.middleName, info.lastName]
    .filter((part) => part && part.trim())
    .join(' ')
    .trim();

  const view = {
    fullName: fullName || 'Guest',
    email: info.email,
    role: info.role,
    phone: info.phone,
    location: info.location,
  };

  function startEdit() {
    setDraft(info);
    setEditing(true);
  }

  function cancelEdit() {
    setDraft(info);
    setEditing(false);
  }

  async function saveEdit() {
    if (saving) return;

    if (draft.firstName.trim().length < 2) {
      Alert.alert('Check your details', 'First name must be at least 2 characters.');
      return;
    }
    if (draft.lastName.trim().length < 2) {
      Alert.alert('Check your details', 'Last name must be at least 2 characters.');
      return;
    }
    if (!draft.email.trim()) {
      Alert.alert('Check your details', 'Email is required.');
      return;
    }

    if (!user) {
      setInfo(draft);
      setEditing(false);
      return;
    }

    setSaving(true);
    const updated = await api.updateUser(user.key, {
      firstName: draft.firstName.trim(),
      middleName: draft.middleName.trim(),
      lastName: draft.lastName.trim(),
      email: draft.email.trim(),
    });
    setSaving(false);

    if (!updated) {
      Alert.alert(
        'Server not running',
        'Your changes were not saved because the EventFlow server is unreachable.'
      );
      return;
    }

    updateUser(updated);

    const next: UserInfo = {
      firstName: updated.firstName ?? '',
      middleName: updated.middleName ?? '',
      lastName: updated.lastName ?? '',
      email: updated.email,
      role: ROLE_LABEL[updated.role],
      phone: info.phone,
      location: info.location,
    };

    setInfo(next);
    setDraft(next);
    setEditing(false);
    Alert.alert('Saved', 'Your profile information has been updated.');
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
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* Header: back button + title + edit toggle */}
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
              <Text style={styles.title}>Profile</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={editing ? 'Cancel editing' : 'Edit profile'}
              hitSlop={8}
              style={[styles.editToggle, editing && styles.editToggleActive]}
              onPress={editing ? cancelEdit : startEdit}>
              <Feather
                name={editing ? 'x' : 'edit-2'}
                size={18}
                color={editing ? Colors.white : Colors.primary}
              />
            </Pressable>
          </Animated.View>

          {/* Identity card: avatar + summary */}
          <Animated.View entering={FadeInDown.delay(80).duration(480)} style={styles.identityWrap}>
            <GlassSurface
              style={styles.identityCard}
              borderRadius={Radius.lg}
              blurTarget={blurTarget}
              intensity={40}
              overlayColor="rgba(255, 255, 255, 0.72)"
              tintColor="rgba(255, 255, 255, 0.72)">
              <View style={styles.avatarLarge}>
                <Text style={styles.avatarInitials}>
                  {view.fullName
                    .split(' ')
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </Text>
              </View>

              <View style={styles.identityText}>
                <Text style={styles.identityName} numberOfLines={1}>
                  {view.fullName}
                </Text>
                <Text style={styles.identityRole} numberOfLines={1}>
                  {info.role}
                </Text>
              </View>
            </GlassSurface>
          </Animated.View>

          {/* Detail rows / edit fields */}
          <Animated.View entering={FadeInDown.delay(160).duration(480)} style={styles.detailWrap}>
            <GlassSurface
              style={styles.detailCard}
              borderRadius={Radius.lg}
              blurTarget={blurTarget}
              intensity={40}
              overlayColor="rgba(255, 255, 255, 0.72)"
              tintColor="rgba(255, 255, 255, 0.72)">
              {editing ? (
                <View style={styles.editForm}>
                  {EDIT_FIELDS.map((field) => (
                    <FormField
                      key={field.key}
                      label={field.label}
                      icon={field.icon}
                      placeholder={field.placeholder}
                      value={draft[field.key]}
                      onChangeText={(value) =>
                        setDraft((prev) => ({ ...prev, [field.key]: value }))
                      }
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType={field.key === 'email' ? 'email-address' : 'default'}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.readForm}>
                  {VIEW_FIELDS.map((field, index) => (
                    <View
                      key={field.key}
                      style={[styles.detailRow, index === 0 && styles.detailRowFirst]}>
                      <View style={styles.detailIcon}>
                        <Feather name={field.icon} size={18} color={Colors.primary} />
                      </View>

                      <View style={styles.detailText}>
                        <Text style={styles.detailLabel}>{field.label}</Text>
                        <Text style={styles.detailValue} numberOfLines={1}>
                          {view[field.key]}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </GlassSurface>
          </Animated.View>

          {/* Save action (edit mode only) */}
          {editing ? (
            <Animated.View entering={FadeInDown.delay(240).duration(440)} style={styles.actions}>
              <PrimaryButton
                label={saving ? 'Saving...' : 'Save Changes'}
                icon="check"
                onPress={saveEdit}
              />
            </Animated.View>
          ) : null}

          {/* Logout (view mode only) */}
          {editing ? null : (
            <Animated.View
              entering={FadeInDown.delay(280).duration(440)}
              style={styles.actions}>
              <PrimaryButton
                label="Log Out"
                icon="log-out"
                variant="danger"
                onPress={() => {
                  signOut();
                  router.replace('/login');
                }}
              />
            </Animated.View>
          )}

          <View style={styles.spacer} />
        </ScrollView>
      </View>

      <BottomNav activeKey="profile" blurTargetRef={blurTarget} />
    </SafeAreaView>
  );
}
