// src/shared/components/ConnectorPill.tsx
// Lightweight badge for external connectors (postgres | slack).

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../constants/theme.constants';

interface ConnectorPillProps {
  connector: 'postgres' | 'slack';
}

export function ConnectorPill({ connector }: ConnectorPillProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const iconName = connector === 'postgres' ? 'server-outline' : 'logo-slack';
  const display = connector === 'postgres' ? 'PostgreSQL' : 'Slack';

  return (
    <View style={styles.pill}>
      <Ionicons name={iconName} size={12} color={colors.INFO} />
      <Text style={styles.label}>{display}</Text>
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: SPACING.XS,
      backgroundColor: colors.INFO_SOFT,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.SM,
      paddingVertical: SPACING.XS,
    },
    label: {
      color: colors.TEXT_PRIMARY,
      fontSize: 12,
      fontWeight: '500',
    },
  });
