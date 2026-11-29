// src/features/marketplace/components/ConnectorSetupSheet.tsx
// Post-install BottomSheetModal triggered when needs_connector_setup is non-empty.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BottomSheetView, type BottomSheetModal } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import type { MarketplaceAgentInstallResponse } from '../schemas/marketplace.schemas';
import { AppBottomSheet } from '../../../shared/components/AppBottomSheet';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';
import { SHEET_SNAP_POINTS } from '../../../shared/constants/models.constants';

interface ConnectorSetupSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  installResult: MarketplaceAgentInstallResponse | null;
  onConfigureConnectors: () => void;
  onChatNow: () => void;
}

export function ConnectorSetupSheet({
  sheetRef,
  installResult,
  onConfigureConnectors,
  onChatNow,
}: ConnectorSetupSheetProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const items = installResult?.needs_connector_setup ?? [];

  return (
    <AppBottomSheet sheetRef={sheetRef} snapPoints={[...SHEET_SNAP_POINTS.REPORT_AGENT]}>
      <BottomSheetView style={styles.content}>
        <View style={styles.iconRow}>
          <Ionicons name="link-outline" size={28} color={colors.WARNING} />
        </View>
        <Text style={styles.title}>Connector Setup Needed</Text>
        <Text style={styles.subtitle}>
          This agent uses external integrations that aren&apos;t connected yet:
        </Text>

        <View style={styles.list}>
          {items.map((item, idx) => (
            <View key={idx} style={styles.row}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.WARNING} />
              <Text style={styles.itemText}>
                {String(item.connector_type ?? item.tool_name ?? 'Connector')}
              </Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={onConfigureConnectors}>
          <Text style={styles.primaryText}>Configure Connectors in Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={onChatNow}>
          <Text style={styles.secondaryText}>Continue to Chat Anyway</Text>
        </TouchableOpacity>
      </BottomSheetView>
    </AppBottomSheet>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    content: { padding: SPACING.LG },
    iconRow: {
      width: 52,
      height: 52,
      borderRadius: RADII.FULL,
      backgroundColor: colors.WARNING_SOFT,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.MD,
    },
    title: { color: colors.TEXT_PRIMARY, fontSize: 19, fontWeight: '700', marginBottom: 4 },
    subtitle: { color: colors.TEXT_SECONDARY, fontSize: 14, lineHeight: 20, marginBottom: SPACING.MD },
    list: { gap: SPACING.SM, marginBottom: SPACING.LG },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      backgroundColor: colors.BACKGROUND,
      padding: SPACING.MD,
      borderRadius: RADII.MD,
    },
    itemText: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '600', textTransform: 'capitalize' },
    primaryBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: SPACING.SM,
    },
    primaryText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 15 },
    secondaryBtn: { paddingVertical: SPACING.MD, alignItems: 'center' },
    secondaryText: { color: colors.TEXT_SECONDARY, fontWeight: '600', fontSize: 14 },
  });
