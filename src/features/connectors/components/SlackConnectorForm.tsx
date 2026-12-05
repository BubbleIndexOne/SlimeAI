// src/features/connectors/components/SlackConnectorForm.tsx
// Pure declarative form body for Slack connector modal page.

import React, { type ComponentRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { MODAL_UX } from '../../../shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface SlackConnectorFormProps {
  botToken: string;
  signingSecret: string;
  showToken: boolean;
  feedback: { type: 'success' | 'error'; text: string } | null;
  signingSecretRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
  onFocusSigningSecret?: () => void;
  onBotTokenChange: (v: string) => void;
  onSigningSecretChange: (v: string) => void;
  onToggleShowToken: () => void;
  onSmartPasteToken: () => void;
  onSubmit?: () => void;
}

export function SlackConnectorForm(props: SlackConnectorFormProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View>
      <View style={styles.infoCard}>
        <Ionicons name="logo-slack" size={20} color={colors.INFO} />
        <View style={styles.flex}>
          <Text style={styles.infoTitle}>{MODAL_UX.SLACK_HELP_TITLE}</Text>
          <Text style={styles.infoBody}>{MODAL_UX.SLACK_HELP_BODY}</Text>
        </View>
      </View>

      {props.feedback?.type === 'error' ? <ErrorBanner message={props.feedback.text} /> : null}
      {props.feedback?.type === 'success' ? (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle" size={18} color={colors.SUCCESS} />
          <Text style={styles.successText}>{props.feedback.text}</Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.label}>Bot User OAuth Token</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.tokenInput}
            placeholder="xoxb-..."
            placeholderTextColor={colors.TEXT_MUTED}
            secureTextEntry={!props.showToken}
            autoCapitalize="none"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={props.onFocusSigningSecret}
            value={props.botToken}
            onChangeText={props.onBotTokenChange}
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={props.onToggleShowToken}>
            <Ionicons
              name={props.showToken ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={colors.TEXT_SECONDARY}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.pasteBtn} onPress={props.onSmartPasteToken}>
            <Ionicons name="clipboard-outline" size={16} color={colors.PRIMARY} />
            <Text style={styles.pasteText}>Paste</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Signing Secret (optional)</Text>
        <TextInput
          ref={props.signingSecretRef}
          style={styles.input}
          placeholder="Optional webhook verification secret"
          placeholderTextColor={colors.TEXT_MUTED}
          secureTextEntry={!props.showToken}
          autoCapitalize="none"
          returnKeyType="done"
          onSubmitEditing={props.onSubmit}
          value={props.signingSecret}
          onChangeText={props.onSigningSecretChange}
        />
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
      marginBottom: SPACING.LG,
    },
    infoTitle: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '700', marginBottom: 4 },
    infoBody: { color: colors.TEXT_SECONDARY, fontSize: 12, lineHeight: 18 },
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
    inputRow: { flexDirection: 'row', gap: SPACING.SM, marginBottom: SPACING.MD, alignItems: 'center' },
    tokenInput: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
      fontSize: 14,
    },
    eyeBtn: {
      backgroundColor: colors.SURFACE_ELEVATED,
      padding: SPACING.MD,
      borderRadius: RADII.MD,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pasteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.PRIMARY_SOFT,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.MD,
      borderRadius: RADII.MD,
    },
    pasteText: { color: colors.PRIMARY, fontWeight: '700', fontSize: 13 },
    input: {
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
      fontSize: 14,
    },
  });
