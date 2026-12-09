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
import { Colors, Radius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { BlurTargetView } from 'expo-blur';
import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuroraBackground } from '@/components/aurora-background';
import { BrandLogo } from '@/components/brand-logo';
import { FormField } from '@/components/form-field';
import { GlassSurface } from '@/components/glass-surface';
import { LinkButton } from '@/components/link-button';
import { PrimaryButton } from '@/components/primary-button';
import { DEMO_PASSWORD, findDemoAccount, useDemoSession } from '@/context/demo-session';
import { api } from '@/lib/api';
import styles from '@/styles/login.styles';

import Animated,
  { FadeIn,
  FadeInDown } from 'react-native-reanimated';

export default function LoginScreen() {
  const { signIn } = useDemoSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const blurTarget = useRef<ComponentRef<typeof View>>(null);

  async function handleLogin() {
    if (loading) return;

    const next: { email?: string; password?: string } = {};

    if (!email.trim()) {
      next.email = 'Email or username is required.';
    }
    if (!password.trim()) {
      next.password = 'Password is required.';
    }

    setErrors(next);
    setFormError('');

    if (next.email || next.password) {
      return;
    }

    setLoading(true);
    const result = await api.login(email.trim(), password);

    if (result) {
      setLoading(false);
      signIn(result.user);
      router.replace('/dashboard');
      return;
    }

    // Distinguish "wrong credentials" from "server unreachable" so the
    // message tells the user what to actually do next.
    const health = await api.health();
    setLoading(false);

    if (health) {
      setFormError('Incorrect email or password. You can create an account with Sign Up.');
      return;
    }

    // Offline fallback: the seeded demo accounts still work without the API
    // so the presentation can run even if the backend is not started.
    const demo = findDemoAccount(email);
    if (demo && password === DEMO_PASSWORD) {
      signIn(demo);
      router.replace('/dashboard');
      return;
    }

    setFormError(
      'Cannot reach the EventFlow server. Start the backend, or use a demo account listed below.'
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <BlurTargetView ref={blurTarget} style={StyleSheet.absoluteFill}>
        <AuroraBackground />
      </BlurTargetView>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeIn.duration(600)} style={styles.header}>
            <BrandLogo size={92} animated />
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to continue to your EventFlow dashboard.</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(520)}>
            <GlassSurface
              style={styles.card}
              borderRadius={Radius.lg}
              blurTarget={blurTarget}
              intensity={50}
              overlayColor="rgba(255, 255, 255, 0.76)"
              tintColor="rgba(255, 255, 255, 0.72)">
              <View style={styles.form}>
                <FormField
                  label="Email / Username"
                  icon="mail"
                  placeholder="you@example.com"
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    setErrors((prev) => ({ ...prev, email: undefined }));
                    setFormError('');
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  returnKeyType="next"
                  error={errors.email}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                <FormField
                  ref={passwordRef}
                  label="Password"
                  icon="lock"
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setErrors((prev) => ({ ...prev, password: undefined }));
                    setFormError('');
                  }}
                  autoCapitalize="none"
                  autoComplete="current-password"
                  secureTextEntry
                  returnKeyType="go"
                  error={errors.password}
                  onSubmitEditing={() => {
                    void handleLogin();
                  }}
                />

                <Pressable
                  accessibilityRole="link"
                  hitSlop={8}
                  style={styles.forgot}
                  onPress={() =>
                    Alert.alert(
                      'Forgot password?',
                      'Password recovery is handled by the event administrator. Contact the admin to reset your account password.'
                    )
                  }>
                  <Text style={styles.forgotLabel}>Forgot password?</Text>
                </Pressable>

                {formError ? (
                  <View style={styles.formError}>
                    <Feather name="alert-circle" size={15} color={Colors.danger} />
                    <Text style={styles.formErrorText}>{formError}</Text>
                  </View>
                ) : null}

                <PrimaryButton
                  label={loading ? 'Signing in...' : 'Login'}
                  icon="log-in"
                  onPress={() => {
                    void handleLogin();
                  }}
                />
              </View>
            </GlassSurface>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(520)} style={styles.demoHint}>
            <Feather name="info" size={15} color={Colors.primary} />
            <Text style={styles.demoHintText}>
              <Text style={styles.demoHintStrong}>Demo account: </Text>
              dave.magsayo@jmsu.edu.ph (admin), marian.muit@jmsu.edu.ph (organizer),
              harvy.baje@jmsu.edu.ph (staff), bea.andilab@jmsu.edu.ph (participant). Password:{' '}
              <Text style={styles.demoHintStrong}>{DEMO_PASSWORD}</Text>.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(240).duration(520)} style={styles.footer}>
            <Text style={styles.footerNote}>Don&apos;t have an account?</Text>
            <LinkButton label="Sign Up" onPress={() => router.push('/sign-up')} />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
