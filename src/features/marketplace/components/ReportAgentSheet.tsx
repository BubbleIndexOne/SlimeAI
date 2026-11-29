// src/features/marketplace/components/ReportAgentSheet.tsx
// Pure declarative BottomSheetModal to report a problematic Marketplace Agent.

import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { BottomSheetScrollView, BottomSheetTextInput, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { useReportAgentPresenter, REPORT_REASONS } from '../presenters/useReportAgentPresenter';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';

interface ReportAgentSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  agentId: string | null;
  onClose: () => void;
}

export function ReportAgentSheet({ sheetRef, agentId, onClose }: ReportAgentSheetProps): React.JSX.Element {
  const p = useReportAgentPresenter(agentId, onClose);
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <AppBottomSheet sheetRef={sheetRef} snapPoints={[...SHEET_SNAP_POINTS.REPORT_AGENT]}>
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Report Agent</Text>
        {p.errorMessage ? <ErrorBanner message={p.errorMessage} /> : null}

        <View style={styles.chipRow}>
          {REPORT_REASONS.map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.chip, p.reason === r && styles.chipActive]}
              onPress={() => p.onSelectReason(r)}
            >
              <Text style={[styles.chipText, p.reason === r && styles.chipTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <BottomSheetTextInput
          style={styles.input}
          placeholder="Optional details..."
          placeholderTextColor={colors.TEXT_MUTED}
          multiline
          value={p.details}
          onChangeText={p.onDetailsChange}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={p.onSubmit} disabled={p.isSubmitting}>
          {p.isSubmitting ? (
            <ActivityIndicator color={colors.PRIMARY_TEXT} />
          ) : (
            <Text style={styles.submitText}>Submit Report</Text>
          )}
        </TouchableOpacity>
      </BottomSheetScrollView>
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    content: { padding: SPACING.LG },
    title: { color: colors.TEXT_PRIMARY, fontSize: 19, fontWeight: '700', marginBottom: SPACING.MD },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.SM, marginBottom: SPACING.MD },
    chip: {
      borderWidth: 1,
      borderColor: colors.BORDER,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.XS,
    },
    chipActive: { backgroundColor: colors.DANGER_SOFT, borderColor: colors.DANGER },
    chipText: { color: colors.TEXT_SECONDARY, textTransform: 'capitalize', fontSize: 13 },
    chipTextActive: { color: colors.DANGER, fontWeight: '700' },
    input: {
      backgroundColor: colors.BACKGROUND,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      minHeight: 80,
      textAlignVertical: 'top',
      borderWidth: 1,
      borderColor: colors.BORDER,
      marginBottom: SPACING.LG,
    },
    submitBtn: {
      backgroundColor: colors.DANGER,
      borderRadius: RADII.MD,
      paddingVertical: 14,
      alignItems: 'center',
    },
    submitText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
  });
