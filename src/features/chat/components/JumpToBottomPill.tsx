// src/features/chat/components/JumpToBottomPill.tsx
// Floating pill displayed when user scrolls upward in the inverted chat list.

import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface JumpToBottomPillProps {
  visible: boolean;
  onPress: () => void;
}

export function JumpToBottomPill({ visible, onPress }: JumpToBottomPillProps): React.JSX.Element | null {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return visible ? (
    <TouchableOpacity style={styles.pill} onPress={onPress} activeOpacity={0.85}>
      <Ionicons name="arrow-down" size={14} color={colors.TEXT_PRIMARY} />
      <Text style={styles.label}>Jump to bottom</Text>
    </TouchableOpacity>
  ) : null;
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    pill: {
      position: 'absolute',
      bottom: SPACING.MD,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.XS,
      backgroundColor: colors.SURFACE_ELEVATED,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
      borderWidth: 1,
      borderColor: colors.BORDER,
    },
    label: { color: colors.TEXT_PRIMARY, fontSize: 12, fontWeight: '600' },
  });
