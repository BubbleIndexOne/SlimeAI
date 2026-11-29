// src/shared/components/EmptyState.tsx
// Pure declarative empty state view.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../constants/theme.constants';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
}: EmptyStateProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={28} color={colors.PRIMARY} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity style={styles.button} onPress={onAction} activeOpacity={0.8}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: SPACING.XL,
      paddingVertical: SPACING.XXL,
    },
    iconCircle: {
      width: 56,
      height: 56,
      borderRadius: RADII.FULL,
      backgroundColor: colors.PRIMARY_SOFT,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: SPACING.LG,
    },
    title: {
      color: colors.TEXT_PRIMARY,
      fontSize: 18,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: SPACING.SM,
    },
    subtitle: {
      color: colors.TEXT_SECONDARY,
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 20,
      marginBottom: SPACING.LG,
    },
    button: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.MD,
      paddingHorizontal: SPACING.LG,
      paddingVertical: SPACING.MD,
    },
    buttonText: {
      color: colors.PRIMARY_TEXT,
      fontWeight: '700',
      fontSize: 14,
    },
  });
