// src/shared/components/ErrorBanner.tsx
// Pure declarative error/warning banner with optional action CTA.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../constants/theme.constants';

interface ErrorBannerProps {
  message: string;
  variant?: 'error' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}

export function ErrorBanner({
  message,
  variant = 'error',
  actionLabel,
  onAction,
}: ErrorBannerProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isWarn = variant === 'warning';
  const accentColor = isWarn ? colors.WARNING : colors.DANGER;
  const bgColor = isWarn ? colors.WARNING_SOFT : colors.DANGER_SOFT;

  return (
    <View style={[styles.banner, { backgroundColor: bgColor, borderColor: accentColor }]}>
      <Ionicons name="alert-circle-outline" size={18} color={accentColor} />
      <Text style={styles.text}>{message}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} style={[styles.cta, { borderColor: accentColor }]}>
          <Text style={[styles.ctaText, { color: accentColor }]}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.SM,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
      borderRadius: RADII.MD,
      borderWidth: 1,
      marginBottom: SPACING.MD,
    },
    text: {
      flex: 1,
      color: colors.TEXT_PRIMARY,
      fontSize: 13,
      lineHeight: 18,
    },
    cta: {
      borderWidth: 1,
      borderRadius: RADII.SM,
      paddingHorizontal: SPACING.SM,
      paddingVertical: SPACING.XS,
    },
    ctaText: {
      fontSize: 12,
      fontWeight: '700',
    },
  });
