// app/(auth)/signup.tsx
// Pure declarative view — ZERO business logic, functions, or state.
// All logic lives in useSignUpPresenter.ts

import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useSignUpPresenter } from '../../src/features/auth/presenters/useSignUpPresenter';

export default function SignUpScreen(): React.JSX.Element {
  const router = useRouter();

  const {
    firstName,
    email,
    password,
    isSubmitting,
    errorMessage,
    canSubmit,
    onFirstNameChange,
    onEmailChange,
    onPasswordChange,
    onSubmit,
  } = useSignUpPresenter(() => router.replace('/(auth)/login'));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.subtitle}>Start chatting with AI agents</Text>

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="First name"
        placeholderTextColor="#888"
        autoCorrect={false}
        value={firstName}
        onChangeText={onFirstNameChange}
        editable={!isSubmitting}
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#888"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        value={email}
        onChangeText={onEmailChange}
        editable={!isSubmitting}
      />

      <TextInput
        style={styles.input}
        placeholder="Password (min 8 chars)"
        placeholderTextColor="#888"
        secureTextEntry
        value={password}
        onChangeText={onPasswordChange}
        editable={!isSubmitting}
      />

      <TouchableOpacity
        style={[styles.button, !canSubmit && styles.buttonDisabled]}
        onPress={onSubmit}
        disabled={!canSubmit}
        activeOpacity={0.8}
      >
        {isSubmitting
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.buttonText}>Create Account</Text>}
      </TouchableOpacity>

      <Link href="/(auth)/login" style={styles.link}>
        Already have an account? Sign in
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, backgroundColor: '#0d0d0d' },
  title: { fontSize: 28, fontWeight: '700', color: '#fff', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#888', marginBottom: 32 },
  error: { color: '#ff4d4f', marginBottom: 12, fontSize: 13 },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#fff',
    fontSize: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  button: {
    backgroundColor: '#00a590',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  link: { color: '#00a590', textAlign: 'center', marginTop: 24, fontSize: 14 },
});
