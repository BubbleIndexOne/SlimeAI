// app/modal/agent-form.tsx
// Full opaque Create / Edit Agent Studio modal page.

import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AppModalLayout } from '../../src/shared/components/AppModalLayout';
import { BlobbieAvatar } from '../../src/shared/components/BlobbieAvatar';
import { ErrorBanner } from '../../src/shared/components/ErrorBanner';
import { useAgentFormPresenter } from '../../src/features/agents/presenters/useAgentFormPresenter';
import { useTheme, useThemedStyles } from '../../src/providers/ThemeProvider';
import { CONNECTOR_TYPES } from '../../src/shared/constants/constants';
import {
  SPACING,
  RADII,
  BLOBBIE_PALETTE,
  type ThemePalette,
} from '../../src/shared/constants/theme.constants';

export default function AgentFormModalScreen(): React.JSX.Element {
  const { agentId } = useLocalSearchParams<{ agentId?: string }>();
  const form = useAgentFormPresenter(agentId);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppModalLayout
      title={form.isEditMode ? 'Edit Agent' : 'New Agent'}
      subtitle="Configure persona, instructions, model, and integrations"
      footer={
        <TouchableOpacity
          style={[styles.saveBtn, !form.canSubmit && styles.saveBtnDisabled]}
          onPress={form.onSubmit}
          disabled={!form.canSubmit}
        >
          {form.isSubmitting ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.saveBtnText}>
              {form.isEditMode ? 'Save Changes' : 'Create Agent'}
            </Text>
          )}
        </TouchableOpacity>
      }
    >
      {form.errorMessage ? <ErrorBanner message={form.errorMessage} /> : null}

      <View style={styles.card}>
        <View style={styles.avatarRow}>
          <BlobbieAvatar config={form.avatar} size={72} mode="hero" onPress={form.onRandomizeAvatar} />
          <View style={styles.paletteCol}>
            <TouchableOpacity style={styles.randomizeBtn} onPress={form.onRandomizeAvatar}>
              <Text style={styles.randomizeText}>Randomize Avatar</Text>
            </TouchableOpacity>
            <View style={styles.swatches}>
              {BLOBBIE_PALETTE.map((hex) => (
                <TouchableOpacity
                  key={hex}
                  onPress={() => form.onSelectAvatarColor(hex)}
                  style={[
                    styles.swatch,
                    { backgroundColor: hex },
                    form.avatar.color === hex && styles.swatchSelected,
                  ]}
                />
              ))}
            </View>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Research Assistant"
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={form.onFocusDescription}
          value={form.name}
          onChangeText={form.onNameChange}
        />

        <Text style={styles.label}>Role / Description</Text>
        <TextInput
          ref={form.descriptionRef}
          style={styles.input}
          placeholder="Short 1-line description"
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={form.onFocusSystemPrompt}
          value={form.description}
          onChangeText={form.onDescriptionChange}
        />

        <Text style={styles.label}>Instructions</Text>
        <TextInput
          ref={form.systemPromptRef}
          style={[styles.input, styles.textArea]}
          placeholder="How should this agent behave?"
          placeholderTextColor={colors.TEXT_MUTED}
          multiline
          value={form.systemPrompt}
          onChangeText={form.onSystemPromptChange}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>AI Provider</Text>
        <View style={styles.chipRow}>
          {form.availableProviders.map((prov) => (
            <TouchableOpacity
              key={prov.id}
              style={[styles.chip, form.provider === prov.id && styles.chipActive]}
              onPress={() => form.onSelectProvider(prov.id)}
            >
              <Text style={[styles.chipText, form.provider === prov.id && styles.chipTextActive]}>
                {prov.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Model</Text>
        <View style={styles.chipRow}>
          {form.availableModels.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.chip, form.modelId === m.id && styles.chipActive]}
              onPress={() => form.onModelIdChange(m.id)}
            >
              <Text style={[styles.chipText, form.modelId === m.id && styles.chipTextActive]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          style={styles.input}
          placeholder="Or type custom model ID"
          placeholderTextColor={colors.TEXT_MUTED}
          autoCapitalize="none"
          autoCorrect={false}
          value={form.modelId}
          onChangeText={form.onModelIdChange}
        />

        <Text style={styles.label}>Connectors</Text>
        <View style={styles.chipRowLast}>
          {CONNECTOR_TYPES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, form.connectors.includes(c) && styles.chipActive]}
              onPress={() => form.onToggleConnector(c)}
            >
              <Text style={[styles.chipText, form.connectors.includes(c) && styles.chipTextActive]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </AppModalLayout>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.SURFACE,
      borderRadius: RADII.LG,
      padding: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      marginBottom: SPACING.MD,
    },
    avatarRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.LG },
    paletteCol: { flex: 1, gap: SPACING.SM },
    randomizeBtn: {
      alignSelf: 'flex-start',
      backgroundColor: colors.SURFACE_ELEVATED,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.XS,
      borderRadius: RADII.SM,
    },
    randomizeText: { color: colors.PRIMARY, fontSize: 12, fontWeight: '700' },
    swatches: { flexDirection: 'row', gap: SPACING.SM, flexWrap: 'wrap' },
    swatch: { width: 22, height: 22, borderRadius: RADII.FULL },
    swatchSelected: { borderWidth: 2, borderColor: colors.TEXT_PRIMARY },
    label: { color: colors.TEXT_SECONDARY, fontSize: 12, fontWeight: '600', marginBottom: SPACING.XS },
    input: {
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.MD,
      borderWidth: 1,
      borderColor: colors.BORDER,
      fontSize: 14,
      marginBottom: SPACING.MD,
    },
    textArea: { minHeight: 96, textAlignVertical: 'top', marginBottom: 0 },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.SM, marginBottom: SPACING.MD },
    chipRowLast: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.SM },
    chip: {
      backgroundColor: colors.BACKGROUND,
      borderWidth: 1,
      borderColor: colors.BORDER,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.XS,
    },
    chipActive: { backgroundColor: colors.PRIMARY_SOFT, borderColor: colors.PRIMARY },
    chipText: { color: colors.TEXT_SECONDARY, fontSize: 13 },
    chipTextActive: { color: colors.PRIMARY, fontWeight: '700' },
    saveBtn: { backgroundColor: colors.PRIMARY, borderRadius: RADII.MD, paddingVertical: 15, alignItems: 'center' },
    saveBtnDisabled: { opacity: 0.5 },
    saveBtnText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
  });
