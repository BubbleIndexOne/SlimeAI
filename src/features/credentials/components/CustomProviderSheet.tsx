// src/features/credentials/components/CustomProviderSheet.tsx
// Compact blurred-backdrop sheet to configure a custom OpenAI/Anthropic/Gemini-compatible endpoint.

import React from 'react';
import { View, Text, TouchableOpacity, Switch, ActivityIndicator, StyleSheet } from 'react-native';
import { BottomSheetScrollView, BottomSheetTextInput, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { useCustomProviderSheetPresenter } from '../presenters/useCustomProviderSheetPresenter';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { API_PROTOCOLS, PROTOCOL_DEFAULTS } from '../../../shared/constants/providers.config';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface CustomProviderSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  onClose: () => void;
  onDismiss?: () => void;
}

export function CustomProviderSheet({
  sheetRef,
  onClose,
  onDismiss,
}: CustomProviderSheetProps): React.JSX.Element {
  const p = useCustomProviderSheetPresenter(onClose);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppBottomSheet
      sheetRef={sheetRef}
      snapPoints={SHEET_SNAP_POINTS.CUSTOM_PROVIDER}
      keyboardBehavior="extend"
      onDismiss={() => {
        p.onReset();
        onDismiss?.();
      }}
    >
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.title}>Add Custom Provider</Text>
            <Text style={styles.subtitle}>Connect Ollama, OpenRouter, vLLM, or any compatible gateway</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={18} color={colors.TEXT_SECONDARY} />
          </TouchableOpacity>
        </View>

        {p.feedback ? <ErrorBanner message={p.feedback} /> : null}

        <Text style={styles.label}>Display Name</Text>
        <BottomSheetTextInput
          style={styles.input}
          placeholder="e.g., Ollama Local or OpenRouter"
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={p.onFocusBaseUrl}
          value={p.label}
          onChangeText={p.onLabelChange}
        />

        <Text style={styles.label}>Wire Protocol</Text>
        <View style={styles.chipRow}>
          {API_PROTOCOLS.map((proto) => {
            const active = p.protocol === proto;
            return (
              <TouchableOpacity
                key={proto}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => p.onSelectProtocol(proto)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {PROTOCOL_DEFAULTS[proto].label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>Base URL</Text>
        <BottomSheetTextInput
          ref={p.baseUrlRef}
          style={styles.input}
          placeholder="https://openrouter.ai/api/v1"
          placeholderTextColor={colors.TEXT_MUTED}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={p.onFocusModels}
          value={p.baseUrl}
          onChangeText={p.onBaseUrlChange}
        />

        <Text style={styles.label}>Models (comma-separated)</Text>
        <BottomSheetTextInput
          ref={p.modelsRef}
          style={styles.input}
          placeholder="llama3.2, qwen2.5-coder:14b"
          placeholderTextColor={colors.TEXT_MUTED}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={p.onSave}
          value={p.modelsText}
          onChangeText={p.onModelsChange}
        />

        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.switchTitle}>Requires API Key</Text>
            <Text style={styles.switchSub}>Turn off for local unauthenticated Ollama / vLLM servers</Text>
          </View>
          <Switch
            value={p.requiresKey}
            onValueChange={p.onToggleRequiresKey}
            trackColor={{ false: colors.BORDER, true: colors.PRIMARY }}
          />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, !p.canSave && styles.saveBtnDisabled]}
          onPress={p.onSave}
          disabled={!p.canSave}
        >
          {p.isSaving ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.saveText}>Add Provider</Text>
          )}
        </TouchableOpacity>
      </BottomSheetScrollView>
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { paddingHorizontal: SPACING.LG, paddingBottom: SPACING.XXL },
    header: { flexDirection: 'row', alignItems: 'center', marginTop: SPACING.SM, marginBottom: SPACING.MD },
    title: { color: colors.TEXT_PRIMARY, fontSize: 19, fontWeight: '700' },
    subtitle: { color: colors.TEXT_SECONDARY, fontSize: 12, marginTop: 2 },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: RADII.FULL,
      backgroundColor: colors.SURFACE_ELEVATED,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: { color: colors.TEXT_SECONDARY, fontSize: 12, fontWeight: '600', marginBottom: SPACING.XS },
    input: {
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
      paddingHorizontal: SPACING.MD,
      paddingVertical: 12,
      fontSize: 14,
      marginBottom: SPACING.MD,
    },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.SM, marginBottom: SPACING.MD },
    chip: {
      backgroundColor: colors.BACKGROUND,
      borderRadius: RADII.FULL,
      borderWidth: 1,
      borderColor: colors.BORDER,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.XS,
    },
    chipActive: { backgroundColor: colors.PRIMARY_SOFT, borderColor: colors.PRIMARY },
    chipText: { color: colors.TEXT_SECONDARY, fontSize: 12, fontWeight: '600' },
    chipTextActive: { color: colors.PRIMARY, fontWeight: '700' },
    switchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.MD,
      paddingVertical: SPACING.SM,
      marginBottom: SPACING.MD,
    },
    switchTitle: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '600' },
    switchSub: { color: colors.TEXT_SECONDARY, fontSize: 12 },
    saveBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: 14,
      alignItems: 'center',
    },
    saveBtnDisabled: { opacity: 0.45 },
    saveText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
  });
