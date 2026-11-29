// src/features/credentials/components/ApiKeyBottomSheet.tsx
// Compact blurred-backdrop bottom sheet for BYOK AI Provider API Key entry and verification.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { BottomSheetScrollView, BottomSheetTextInput, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import type { CredentialProvider } from '../schemas/credentials.schemas';
import { useApiKeySheetPresenter } from '../presenters/useApiKeySheetPresenter';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { MODAL_UX } from '../../../shared/constants/constants';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ApiKeyBottomSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  provider: CredentialProvider | null;
  onClose: () => void;
  onDismiss?: () => void;
}

export function ApiKeyBottomSheet({
  sheetRef,
  provider,
  onClose,
  onDismiss,
}: ApiKeyBottomSheetProps): React.JSX.Element {
  const p = useApiKeySheetPresenter(provider, undefined, onClose);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppBottomSheet
      sheetRef={sheetRef}
      snapPoints={SHEET_SNAP_POINTS.API_KEY_SETUP}
      keyboardBehavior="extend"
      onDismiss={onDismiss ?? onClose}
    >
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.title}>{p.providerLabel} API Key</Text>
            <Text style={styles.subtitle}>
              {p.hasExisting ? `Stored: ${p.existingPreview ?? 'Configured'}` : 'Not configured yet'}
            </Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={18} color={colors.TEXT_SECONDARY} />
          </TouchableOpacity>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.PRIMARY} />
          <Text style={styles.infoText}>{MODAL_UX.VAULT_SECURITY_NOTE}</Text>
        </View>

        {p.feedback?.type === 'error' ? <ErrorBanner message={p.feedback.text} /> : null}
        {p.feedback?.type === 'success' ? (
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle" size={18} color={colors.SUCCESS} />
            <Text style={styles.successText}>{p.feedback.text}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Secret API Key ({p.formatHint})</Text>
        <View style={styles.inputRow}>
          <BottomSheetTextInput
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
            <Ionicons name="clipboard-outline" size={15} color={colors.PRIMARY} />
            <Text style={styles.pasteText}>Paste</Text>
          </TouchableOpacity>
        </View>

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
      </BottomSheetScrollView>
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.LG, paddingBottom: SPACING.XXL },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: SPACING.SM,
      marginBottom: SPACING.MD,
    },
    title: { color: colors.TEXT_PRIMARY, fontSize: 18, fontWeight: '700' },
    subtitle: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SURFACE_ELEVATED,
      alignItems: 'center',
      justifyContent: 'center',
    },
    infoCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: SPACING.SM,
      backgroundColor: colors.PRIMARY_SOFT,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      marginBottom: SPACING.MD,
    },
    infoText: { flex: 1, color: colors.TEXT_SECONDARY, fontSize: 12, lineHeight: 17 },
    successBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.SUCCESS_SOFT,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      marginBottom: SPACING.MD,
    },
    successText: { color: colors.SUCCESS, fontSize: 13, fontWeight: '600', flex: 1 },
    label: {
      color: colors.TEXT_MUTED,
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: SPACING.XS,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.LG,
    },
    input: { flex: 1, color: colors.TEXT_PRIMARY, fontSize: 14, paddingVertical: 12 },
    iconBtn: { padding: SPACING.XS },
    pasteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.PRIMARY_SOFT,
      paddingHorizontal: SPACING.SM,
      paddingVertical: 6,
      borderRadius: RADII.FULL,
    },
    pasteText: { color: colors.PRIMARY, fontSize: 12, fontWeight: '700' },
    primaryBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: SPACING.SM,
    },
    disabled: { opacity: 0.45 },
    primaryBtnText: { color: colors.PRIMARY_TEXT, fontSize: 15, fontWeight: '700' },
    secondaryRow: { flexDirection: 'row', gap: SPACING.SM },
    secondaryBtn: {
      flex: 1,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.MD,
      paddingVertical: 13,
      alignItems: 'center',
    },
    secondaryText: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '600' },
    deleteBtn: {
      width: 48,
      backgroundColor: colors.DANGER_SOFT,
      borderRadius: RADII.MD,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
