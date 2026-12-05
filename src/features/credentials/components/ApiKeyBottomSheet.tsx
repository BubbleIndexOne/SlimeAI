// src/features/credentials/components/ApiKeyBottomSheet.tsx
// Compact blurred-backdrop bottom sheet for 3-tier BYOK API key entry & verification.

import React from 'react';
import { View, Text, TouchableOpacity, Switch, ActivityIndicator, StyleSheet } from 'react-native';
import { BottomSheetScrollView, BottomSheetTextInput, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import type { CredentialProvider } from '../schemas/credentials.schemas';
import { useApiKeySheetPresenter } from '../presenters/useApiKeySheetPresenter';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { KEY_STORAGE_MODES } from '../../../shared/constants/constants';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ApiKeyBottomSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  provider: CredentialProvider | null;
  onClose: () => void;
  onDismiss?: () => void;
}

const MODE_LABELS = {
  session: 'Session',
  device: 'Device',
  vault: 'Vault',
} as const;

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
            <Text style={[styles.subtitle, p.needsAttention && styles.warnText]}>
              {p.needsAttention ? 'Key rejected — update required' : p.existingSummary}
            </Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={18} color={colors.TEXT_SECONDARY} />
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Storage Location</Text>
        <View style={styles.modeGroup}>
          {KEY_STORAGE_MODES.map((mode) => {
            const active = p.storageMode === mode;
            return (
              <TouchableOpacity
                key={mode}
                style={[styles.modeChip, active && styles.modeChipActive]}
                onPress={() => p.onSelectMode(mode)}
                activeOpacity={0.82}
              >
                <Text style={[styles.modeText, active && styles.modeTextActive]}>
                  {MODE_LABELS[mode]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.infoCard}>
          <Ionicons
            name={p.storageMode === 'device' ? 'hardware-chip-outline' : p.storageMode === 'session' ? 'flash-outline' : 'shield-checkmark-outline'}
            size={18}
            color={colors.PRIMARY}
          />
          <Text style={styles.infoText}>{p.securityNote}</Text>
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
            spellCheck={false}
            textContentType="none"
            autoComplete="off"
            returnKeyType="done"
            onSubmitEditing={p.onSaveAndVerify}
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

        {p.storageMode === 'device' ? (
          <View style={styles.switchRow}>
            <View style={styles.flex}>
              <Text style={styles.switchTitle}>Biometric / Passcode Lock</Text>
              <Text style={styles.switchSub}>
                {p.biometricAvailable
                  ? 'Require device authentication to decrypt key'
                  : 'Unavailable — enroll biometrics in device settings to enable'}
              </Text>
            </View>
            <Switch
              value={p.biometricLocked}
              onValueChange={p.onToggleBiometric}
              disabled={!p.biometricAvailable}
              trackColor={{ false: colors.BORDER, true: colors.PRIMARY }}
            />
          </View>
        ) : null}

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.switchTitle}>Verify before saving</Text>
            <Text style={styles.switchSub}>Test key directly with {p.providerLabel}</Text>
          </View>
          <Switch
            value={p.verifyBeforeSave}
            onValueChange={p.onToggleVerify}
            trackColor={{ false: colors.BORDER, true: colors.PRIMARY }}
          />
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, !p.canSave && styles.disabled]}
          onPress={p.onSaveAndVerify}
          disabled={!p.canSave}
        >
          {p.isBusy ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.primaryBtnText}>
              {p.verifyBeforeSave ? 'Verify & Save Key' : 'Save Key'}
            </Text>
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
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: SPACING.SM, marginBottom: SPACING.MD },
    title: { color: colors.TEXT_PRIMARY, fontSize: 18, fontWeight: '700' },
    subtitle: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
    warnText: { color: colors.DANGER, fontWeight: '600' },
    closeBtn: { width: 32, height: 32, borderRadius: RADII.FULL, backgroundColor: colors.SURFACE_ELEVATED, alignItems: 'center', justifyContent: 'center' },
    modeGroup: { flexDirection: 'row', backgroundColor: colors.SURFACE_ELEVATED, borderRadius: RADII.MD, padding: 4, borderWidth: 1, borderColor: colors.BORDER_SUBTLE, marginBottom: SPACING.MD, gap: 4 },
    modeChip: { flex: 1, paddingVertical: 8, borderRadius: RADII.SM, alignItems: 'center' },
    modeChipActive: { backgroundColor: colors.PRIMARY },
    modeText: { color: colors.TEXT_SECONDARY, fontSize: 13, fontWeight: '600' },
    modeTextActive: { color: colors.PRIMARY_TEXT, fontWeight: '700' },
    infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.SM, backgroundColor: colors.PRIMARY_SOFT, borderRadius: RADII.MD, padding: SPACING.MD, marginBottom: SPACING.MD },
    infoText: { flex: 1, color: colors.TEXT_SECONDARY, fontSize: 12, lineHeight: 17 },
    successBox: { flexDirection: 'row', alignItems: 'center', gap: SPACING.SM, backgroundColor: colors.SUCCESS_SOFT, borderRadius: RADII.MD, padding: SPACING.MD, marginBottom: SPACING.MD },
    successText: { color: colors.SUCCESS, fontSize: 13, fontWeight: '600', flex: 1 },
    label: { color: colors.TEXT_MUTED, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginBottom: SPACING.XS },
    inputRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.SM, backgroundColor: colors.SURFACE_ELEVATED, borderRadius: RADII.MD, paddingHorizontal: SPACING.MD, borderWidth: 1, borderColor: colors.BORDER_SUBTLE, marginBottom: SPACING.MD },
    input: { flex: 1, color: colors.TEXT_PRIMARY, fontSize: 14, paddingVertical: 12 },
    iconBtn: { padding: SPACING.XS },
    pasteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.PRIMARY_SOFT, paddingHorizontal: SPACING.SM, paddingVertical: 6, borderRadius: RADII.FULL },
    pasteText: { color: colors.PRIMARY, fontSize: 12, fontWeight: '700' },
    switchRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.MD, paddingVertical: SPACING.SM, marginBottom: SPACING.XS },
    switchTitle: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '600' },
    switchSub: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 1 },
    primaryBtn: { backgroundColor: colors.PRIMARY, borderRadius: RADII.MD, paddingVertical: 14, alignItems: 'center', marginTop: SPACING.SM, marginBottom: SPACING.SM },
    disabled: { opacity: 0.45 },
    primaryBtnText: { color: colors.PRIMARY_TEXT, fontSize: 15, fontWeight: '700' },
    secondaryRow: { flexDirection: 'row', gap: SPACING.SM },
    secondaryBtn: { flex: 1, backgroundColor: colors.SURFACE_ELEVATED, borderRadius: RADII.MD, paddingVertical: 13, alignItems: 'center' },
    secondaryText: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '600' },
    deleteBtn: { width: 48, backgroundColor: colors.DANGER_SOFT, borderRadius: RADII.MD, alignItems: 'center', justifyContent: 'center' },
  });
