// app/(auth)/login.tsx
// Pure declarative view — ZERO business logic, functions, or state.

import React from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLoginPresenter } from '../../src/features/auth/presenters/useLoginPresenter';
import { useTheme, useThemedStyles } from '../../src/providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../src/shared/constants/theme.constants';

export default function LoginScreen(): React.JSX.Element {
  const {
    email,
    password,
    showPassword,
    passwordRef,
    isSubmitting,
    errorMessage,
    canSubmit,
    onEmailChange,
    onPasswordChange,
    onToggleShowPassword,
    onFocusPassword,
    onSubmit,
  } = useLoginPresenter();
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in to SlimeAI</Text>

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.TEXT_MUTED}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={onFocusPassword}
        value={email}
        onChangeText={onEmailChange}
        editable={!isSubmitting}
      />

      <View style={styles.passwordRow}>
        <TextInput
          ref={passwordRef}
          style={styles.passwordInput}
          placeholder="Password"
          placeholderTextColor={colors.TEXT_MUTED}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          value={password}
          onChangeText={onPasswordChange}
          editable={!isSubmitting}
        />
        <TouchableOpacity
          style={styles.eyeBtn}
          onPress={onToggleShowPassword}
          hitSlop={8}
          accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
        >
          <Ionicons
            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={colors.TEXT_SECONDARY}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, !canSubmit && styles.buttonDisabled]}
        onPress={onSubmit}
        disabled={!canSubmit}
        activeOpacity={0.8}
      >
        {isSubmitting
          ? <ActivityIndicator color={colors.PRIMARY_TEXT} />
          : <Text style={styles.buttonText}>Sign In</Text>}
      </TouchableOpacity>

      <Link href="/(auth)/signup" style={styles.link}>
        Don&apos;t have an account? Sign up
      </Link>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: SPACING.XL,
      backgroundColor: colors.BACKGROUND,
    },
    title: { fontSize: 28, fontWeight: '700', color: colors.TEXT_PRIMARY, marginBottom: SPACING.SM },
    subtitle: { fontSize: 15, color: colors.TEXT_SECONDARY, marginBottom: SPACING.XXL },
    error: { color: colors.DANGER, marginBottom: SPACING.MD, fontSize: 13 },
    input: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.LG,
      paddingVertical: 14,
      color: colors.TEXT_PRIMARY,
      fontSize: 15,
      marginBottom: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    passwordRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.MD,
      paddingLeft: SPACING.LG,
      paddingRight: SPACING.MD,
      marginBottom: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    passwordInput: {
      flex: 1,
      paddingVertical: 14,
      color: colors.TEXT_PRIMARY,
      fontSize: 15,
    },
    eyeBtn: {
      padding: SPACING.XS,
    },
    button: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: SPACING.LG,
      alignItems: 'center',
      marginTop: SPACING.SM,
    },
    buttonDisabled: { opacity: 0.5 },
    buttonText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 16 },
    link: { color: colors.PRIMARY, textAlign: 'center', marginTop: SPACING.XL, fontSize: 14 },
  });
