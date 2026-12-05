// src/features/connectors/components/PostgresConnectorForm.tsx
// Pure declarative form body for PostgreSQL connector modal page.

import React, { type ComponentRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { MODAL_UX } from '../../../shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface PostgresConnectorFormProps {
  host: string;
  port: string;
  database: string;
  user: string;
  password: string;
  ssl: boolean;
  showPassword: boolean;
  feedback: { type: 'success' | 'error'; text: string } | null;
  portRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
  databaseRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
  userRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
  passwordRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
  onFocusPort?: () => void;
  onFocusDatabase?: () => void;
  onFocusUser?: () => void;
  onFocusPassword?: () => void;
  onHostChange: (v: string) => void;
  onPortChange: (v: string) => void;
  onDatabaseChange: (v: string) => void;
  onUserChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onToggleSsl: () => void;
  onToggleShowPassword: () => void;
  onSmartPasteUrl: () => void;
  onSubmit?: () => void;
}

export function PostgresConnectorForm(props: PostgresConnectorFormProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View>
      <View style={styles.infoCard}>
        <Ionicons name="server-outline" size={20} color={colors.INFO} />
        <View style={styles.flex}>
          <Text style={styles.infoTitle}>{MODAL_UX.POSTGRES_HELP_TITLE}</Text>
          <Text style={styles.infoBody}>{MODAL_UX.POSTGRES_HELP_BODY}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.pasteBanner} onPress={props.onSmartPasteUrl} activeOpacity={0.8}>
        <Ionicons name="clipboard-outline" size={16} color={colors.PRIMARY} />
        <Text style={styles.pasteBannerText}>Paste Connection URL to Auto-Fill</Text>
      </TouchableOpacity>

      {props.feedback?.type === 'error' ? <ErrorBanner message={props.feedback.text} /> : null}
      {props.feedback?.type === 'success' ? (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle" size={18} color={colors.SUCCESS} />
          <Text style={styles.successText}>{props.feedback.text}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.label}>Host &amp; Port</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.hostInput]}
            placeholder="db.example.com"
            placeholderTextColor={colors.TEXT_MUTED}
            autoCapitalize="none"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={props.onFocusPort}
            value={props.host}
            onChangeText={props.onHostChange}
          />
          <TextInput
            ref={props.portRef}
            style={[styles.input, styles.portInput]}
            placeholder="5432"
            placeholderTextColor={colors.TEXT_MUTED}
            keyboardType="number-pad"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={props.onFocusDatabase}
            value={props.port}
            onChangeText={props.onPortChange}
          />
        </View>

        <Text style={styles.label}>Database</Text>
        <TextInput
          ref={props.databaseRef}
          style={styles.input}
          placeholder="postgres"
          placeholderTextColor={colors.TEXT_MUTED}
          autoCapitalize="none"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={props.onFocusUser}
          value={props.database}
          onChangeText={props.onDatabaseChange}
        />

        <Text style={styles.label}>Username</Text>
        <TextInput
          ref={props.userRef}
          style={styles.input}
          placeholder="db_user"
          placeholderTextColor={colors.TEXT_MUTED}
          autoCapitalize="none"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={props.onFocusPassword}
          value={props.user}
          onChangeText={props.onUserChange}
        />

        <Text style={styles.label}>Password</Text>
        <View style={styles.row}>
          <TextInput
            ref={props.passwordRef}
            style={[styles.input, styles.flex]}
            placeholder="Password"
            placeholderTextColor={colors.TEXT_MUTED}
            secureTextEntry={!props.showPassword}
            returnKeyType="done"
            onSubmitEditing={props.onSubmit}
            value={props.password}
            onChangeText={props.onPasswordChange}
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={props.onToggleShowPassword}>
            <Ionicons
              name={props.showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={colors.TEXT_SECONDARY}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.sslRow}>
          <Text style={styles.sslLabel}>Require SSL / TLS</Text>
          <Switch value={props.ssl} onValueChange={props.onToggleSsl} trackColor={{ true: colors.PRIMARY }} />
        </View>
      </View>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    infoCard: {
      flexDirection: 'row',
      gap: SPACING.MD,
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.MD,
    },
    infoTitle: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '700', marginBottom: 4 },
    infoBody: { color: colors.TEXT_SECONDARY, fontSize: 12, lineHeight: 18 },
    pasteBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.PRIMARY_SOFT,
      borderRadius: RADII.MD,
      paddingVertical: 12,
      marginBottom: SPACING.MD,
    },
    pasteBannerText: { color: colors.PRIMARY, fontWeight: '700', fontSize: 13 },
    successBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.SUCCESS_SOFT,
      padding: SPACING.MD,
      borderRadius: RADII.MD,
      marginBottom: SPACING.MD,
    },
    successText: { color: colors.SUCCESS, fontSize: 13, flex: 1 },
    card: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    label: { color: colors.TEXT_SECONDARY, fontSize: 12, fontWeight: '600', marginBottom: SPACING.XS },
    row: { flexDirection: 'row', gap: SPACING.SM, alignItems: 'center', marginBottom: SPACING.MD },
    hostInput: { flex: 1, marginBottom: 0 },
    portInput: { width: 84, textAlign: 'center', marginBottom: 0 },
    input: {
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
      marginBottom: SPACING.MD,
      fontSize: 14,
    },
    eyeBtn: {
      backgroundColor: colors.SURFACE_ELEVATED,
      padding: SPACING.MD,
      borderRadius: RADII.MD,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sslRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: SPACING.XS },
    sslLabel: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '600' },
  });
