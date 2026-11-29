// src/features/marketplace/components/CategoryChips.tsx
// Pure declarative horizontal category filter chips for Marketplace Explore.

import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../../providers/ThemeProvider';
import { MARKETPLACE_CATEGORIES } from '../../../shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface CategoryChipsProps {
  selected: string;
  onSelect: (category: string) => void;
}

const ALL_CATEGORIES: readonly string[] = ['All', ...MARKETPLACE_CATEGORIES];

export function CategoryChips({ selected, onSelect }: CategoryChipsProps): React.JSX.Element {
  const styles = useThemedStyles(createStyles);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {ALL_CATEGORIES.map((category) => (
        <TouchableOpacity
          key={category}
          style={[styles.chip, selected === category && styles.chipActive]}
          onPress={() => onSelect(category)}
          activeOpacity={0.8}
        >
          <Text style={[styles.label, selected === category && styles.labelActive]}>
            {category}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    container: { gap: SPACING.SM, paddingVertical: SPACING.XS, paddingRight: SPACING.LG },
    chip: {
      backgroundColor: colors.SURFACE,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
      borderRadius: RADII.FULL,
      paddingHorizontal: SPACING.MD,
      paddingVertical: 7,
    },
    chipActive: {
      backgroundColor: colors.PRIMARY_SOFT,
      borderColor: colors.PRIMARY,
    },
    label: { color: colors.TEXT_SECONDARY, fontSize: 13, fontWeight: '500' },
    labelActive: { color: colors.PRIMARY, fontWeight: '700' },
  });
