// src/shared/components/ToolPill.tsx
// Lightweight read-only capability pill badge for attached_tools.
// Strictly read-only — no tool editors or execution drawers.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../constants/theme.constants';

interface ToolPillProps {
  name: string;
  type: 'client' | 'mcp';
}

export function ToolPill({ name, type }: ToolPillProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.pill}>
      <Ionicons
        name={type === 'mcp' ? 'cloud-outline' : 'construct-outline'}
        size={12}
        color={colors.PRIMARY}
      />
      <Text style={styles.label} numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.XS,
      backgroundColor: colors.PRIMARY_SOFT,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.SM,
      paddingVertical: SPACING.XS,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    label: {
      color: colors.TEXT_PRIMARY,
      fontSize: 12,
      fontWeight: '500',
      maxWidth: 140,
    },
  });
