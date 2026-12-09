import { AuroraBackground } from '@/components/aurora-background';
import { FormField } from '@/components/form-field';
import { GlassSurface } from '@/components/glass-surface';
import { LinkButton } from '@/components/link-button';
import { PrimaryButton } from '@/components/primary-button';
import { Colors, Radius } from '@/constants/theme';
import { api } from '@/lib/api';
import styles from '@/styles/sign-up.styles';
import { Feather } from '@expo/vector-icons';
import { BlurTargetView } from 'expo-blur';
import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp
} from 'react-native-reanimated';

export default function SignUpScreen() {
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  const middleNameRef = useRef<ComponentRef<typeof TextInput>>(null);
  const lastNameRef = useRef<ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);
  const blurTarget = useRef<ComponentRef<typeof View>>(null);

  async function handleSignUp() {
    if (busy) return;

    if (firstName.trim().length < 2) {
      setError('First name must be at least 2 characters.');
      return;
    }
    if (lastName.trim().length < 2) {
      setError('Last name must be at least 2 characters.');
      return;
    }
    if (!email.trim()) {
      setError('Email is required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError(undefined);
    setBusy(true);

    // Saves the account to the EventFlow server when it is reachable.
    const result = await api.signUp({
      firstName: firstName.trim(),
      middleName: middleName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
    });

    setBusy(false);

    if (!result) {
      // The server is required for a real account; do not claim it was saved.
      Alert.alert(
        'Server not running',
        'Your account was not saved because the EventFlow server is unreachable. Start the backend and try again.',
        [{ text: 'OK' }]
      );
      return;
    }

    const displayName = result.user.displayName ?? result.user.name;
    Alert.alert(
      'Account created',
      `Welcome to EventFlow, ${displayName}! Your account is saved. Please log in to continue.`,
      [{ text: 'Go to Login', onPress: () => router.replace('/login') }]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <AuroraBackground intensity={0.85} />
      </BlurTargetView>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeIn.duration(400)}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              style={styles.back}
              onPress={() => router.back()}>
              <Feather name="chevron-left" size={22} color={Colors.navy} />
            </Pressable>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(520)}>
            <GlassSurface
              style={styles.card}
              borderRadius={Radius.lg}
              blurTarget={blurTarget}
              intensity={50}
              overlayColor="rgba(255, 255, 255, 0.78)"
              tintColor="rgba(255, 255, 255, 0.72)">
              <View style={styles.header}>
                <Text style={styles.title}>Create your account</Text>
                <Text style={styles.subtitle}>Start planning and managing your events in minutes.</Text>
              </View>

              <View style={styles.form}>
                <FormField
                  label="First Name"
                  icon="user"
                  placeholder="Juan"
                  value={firstName}
                  onChangeText={(value) => {
                    setFirstName(value);
                    setError(undefined);
                  }}
                  autoComplete="given-name"
                  returnKeyType="next"
                  onSubmitEditing={() => middleNameRef.current?.focus()}
                />

                <FormField
                  ref={middleNameRef}
                  label="Middle Name (optional)"
                  icon="user"
                  placeholder="Santos"
                  value={middleName}
                  onChangeText={(value) => {
                    setMiddleName(value);
                    setError(undefined);
                  }}
                  autoComplete="additional-name"
                  returnKeyType="next"
                  onSubmitEditing={() => lastNameRef.current?.focus()}
                />

                <FormField
                  ref={lastNameRef}
                  label="Last Name"
                  icon="user"
                  placeholder="Dela Cruz"
                  value={lastName}
                  onChangeText={(value) => {
                    setLastName(value);
                    setError(undefined);
                  }}
                  autoComplete="family-name"
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                />

                <FormField
                  ref={emailRef}
                  label="Email"
                  icon="mail"
                  placeholder="Enter your Email"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                <FormField
                  ref={passwordRef}
                  label="Password"
                  icon="lock"
                  placeholder="Create a password"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setError(undefined);
                  }}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  secureTextEntry
                  returnKeyType="next"
                  onSubmitEditing={() => confirmRef.current?.focus()}
                />

                <FormField
                  ref={confirmRef}
                  label="Confirm Password"
                  icon="check-circle"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    setError(undefined);
                  }}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  secureTextEntry
                  error={error}
                  returnKeyType="go"
                  onSubmitEditing={handleSignUp}
                />

                <PrimaryButton label="Sign Up" icon="user-plus" onPress={handleSignUp} />
              </View>
            </GlassSurface>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(220).duration(520)} style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <LinkButton label="Login" onPress={() => router.replace('/login')} />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
