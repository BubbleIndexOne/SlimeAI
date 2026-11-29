// app/modal/api-key/[provider].tsx
// Full opaque AI Provider API Key Vault configuration screen.

import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppModalLayout } from '../../../src/shared/components/AppModalLayout';
import { ErrorBanner } from '../../../src/shared/components/ErrorBanner';
import type { CredentialProvider } from '../../../src/features/credentials/schemas/credentials.schemas';
import { useApiKeySheetPresenter } from '../../../src/features/credentials/presenters/useApiKeySheetPresenter';
import { useTheme, useThemedStyles } from '../../../src/providers/ThemeProvider';
import { MODAL_UX } from '../../../src/shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../src/shared/constants/theme.constants';

export default function ApiKeyModalScreen(): React.JSX.Element {
  const { provider } = useLocalSearchParams<{ provider: CredentialProvider }>();
  const p = useApiKeySheetPresenter(provider ?? null);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppModalLayout
      title={`${p.providerLabel} API Key`}
      subtitle={p.hasExisting ? `Stored: ${p.existingPreview ?? 'Configured'}` : 'Not configured yet'}
      footer={
        <>
          <TouchableOpacity
            style={[styles.primaryBtn, !p.canSave && styles.disabled]}
            onPress={p.onSaveAndVerify}
            disabled={!p.canSave}
          >
            {p.isBusy ? (
              <ActivityIndicator color={colors.PRIMARY_TEXT} />
            ) : (
              <Text style={styles.primaryBtnText}>Verify &amp; Save Key</Text>
            )}
          </TouchableOpacity>
          {p.hasExisting ? (
            <View style={styles.secondaryRow}>
              <TouchableOpacity style={styles.secondaryBtn} onPress={p.onTestStored} disabled={p.isBusy}>
                <Text style={styles.secondaryText}>Test Saved Key</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteBtn} onPress={p.onDelete} disabled={p.isBusy}>
                <Ionicons name="trash-outline" size={18} color={colors.DANGER} />
              </TouchableOpacity>
            </View>
          ) : null}
        </>
      }
    >
      <View style={styles.infoCard}>
        <Ionicons name="shield-checkmark-outline" size={20} color={colors.PRIMARY} />
        <View style={styles.flex}>
          <Text style={styles.infoTitle}>{MODAL_UX.API_KEY_HELP_TITLE}</Text>
          <Text style={styles.infoBody}>{MODAL_UX.API_KEY_HELP_BODY}</Text>
          <Text style={styles.infoNote}>{MODAL_UX.VAULT_SECURITY_NOTE}</Text>
        </View>
      </View>

      {p.feedback?.type === 'error' ? <ErrorBanner message={p.feedback.text} /> : null}
      {p.feedback?.type === 'success' ? (
        <View style={styles.successBox}>
          <Ionicons name="checkmark-circle" size={18} color={colors.SUCCESS} />
          <Text style={styles.successText}>{p.feedback.text}</Text>
        </View>
      ) : null}

      <View style={styles.formCard}>
        <Text style={styles.label}>Secret API Key (expected: {p.formatHint})</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder={p.formatHint}
            placeholderTextColor={colors.TEXT_MUTED}
            secureTextEntry={!p.showKey}
            autoCapitalize="none"
            autoCorrect={false}
            value={p.apiKey}
            onChangeText={p.onApiKeyChange}
          />
          <TouchableOpacity style={styles.iconBtn} onPress={p.onToggleShowKey}>
            <Ionicons name={p.showKey ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.TEXT_SECONDARY} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.pasteBtn} onPress={p.onSmartPaste}>
            <Ionicons name="clipboard-outline" size={16} color={colors.PRIMARY} />
            <Text style={styles.pasteText}>Paste</Text>
          </TouchableOpacity>
        </View>
      </View>
    </AppModalLayout>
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
    infoBody: { color: colors.TEXT_SECONDARY, fontSize: 13, lineHeight: 18 },
    infoNote: { color: colors.TEXT_MUTED, fontSize: 12, lineHeight: 17, marginTop: SPACING.XS },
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
    formCard: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    label: { color: colors.TEXT_SECONDARY, fontSize: 12, fontWeight: '600', marginBottom: SPACING.SM },
    inputRow: { flexDirection: 'row', gap: SPACING.SM, alignItems: 'center' },
    input: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
      fontSize: 14,
    },
    iconBtn: {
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
    primaryBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: 15,
      alignItems: 'center',
    },
    disabled: { opacity: 0.5 },
    primaryBtnText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
    secondaryRow: { flexDirection: 'row', gap: SPACING.SM },
    secondaryBtn: {
      flex: 1,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      paddingVertical: 13,
      alignItems: 'center',
    },
    secondaryText: { color: colors.TEXT_PRIMARY, fontWeight: '600', fontSize: 14 },
    deleteBtn: {
      width: 48,
      backgroundColor: colors.DANGER_SOFT,
      borderRadius: RADII.MD,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
