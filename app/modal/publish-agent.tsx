// app/modal/publish-agent.tsx
// Full opaque modal page to publish a personal agent to the Marketplace.

import React from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { AppModalLayout } from '../../src/shared/components/AppModalLayout';
import { ErrorBanner } from '../../src/shared/components/ErrorBanner';
import { usePublishAgentPresenter } from '../../src/features/marketplace/presenters/usePublishAgentPresenter';
import { useTheme, useThemedStyles } from '../../src/providers/ThemeProvider';
import { MARKETPLACE_CATEGORIES } from '../../src/shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../src/shared/constants/theme.constants';

export default function PublishAgentModalScreen(): React.JSX.Element {
  const { agentId } = useLocalSearchParams<{ agentId?: string }>();
  const p = usePublishAgentPresenter(agentId);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppModalLayout
      title="Publish to Marketplace"
      subtitle={p.agentName}
      footer={
        <TouchableOpacity style={styles.submitBtn} onPress={p.onSubmit} disabled={p.isSubmitting}>
          {p.isSubmitting ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.submitText}>Submit for Review</Text>
          )}
        </TouchableOpacity>
      }
    >
      {p.errorMessage ? <ErrorBanner message={p.errorMessage} /> : null}

      <View style={styles.card}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.chipRow}>
          {MARKETPLACE_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, p.category === cat && styles.chipActive]}
              onPress={() => p.onSelectCategory(cat)}
            >
              <Text style={[styles.chipText, p.category === cat && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Role</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Research Assistant"
          placeholderTextColor={colors.TEXT_MUTED}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={p.onFocusDescription}
          value={p.role}
          onChangeText={p.onRoleChange}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          ref={p.descriptionRef}
          style={[styles.input, styles.textArea]}
          placeholder="What does this agent help users accomplish?"
          placeholderTextColor={colors.TEXT_MUTED}
          multiline
          value={p.description}
          onChangeText={p.onDescriptionChange}
        />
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
    },
    label: { color: colors.TEXT_SECONDARY, fontSize: 12, fontWeight: '600', marginBottom: SPACING.XS },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.SM, marginBottom: SPACING.MD },
    chip: {
      backgroundColor: colors.BACKGROUND,
      borderWidth: 1,
      borderColor: colors.BORDER,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.XS,
    },
    chipActive: { backgroundColor: colors.PRIMARY_SOFT, borderColor: colors.PRIMARY },
    chipText: { color: colors.TEXT_SECONDARY, fontSize: 12 },
    chipTextActive: { color: colors.PRIMARY, fontWeight: '700' },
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
    textArea: { minHeight: 96, textAlignVertical: 'top', marginBottom: 0 },
    submitBtn: { backgroundColor: colors.PRIMARY, borderRadius: RADII.MD, paddingVertical: 15, alignItems: 'center' },
    submitText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
  });
