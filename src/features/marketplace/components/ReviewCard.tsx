// src/features/marketplace/components/ReviewCard.tsx
// Pure declarative card displaying a single verified-installer or user review.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MarketplaceReviewItem } from '../schemas/marketplace.schemas';
import { formatDate } from '../../../shared/utils/date.utils';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ReviewCardProps {
  review: MarketplaceReviewItem;
}

export const ReviewCard = React.memo(function ReviewCard({ review }: ReviewCardProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.stars}>
          <Ionicons name="star" size={13} color={colors.STAR_GOLD} />
          <Text style={styles.rating}>{review.rating}.0</Text>
          {review.is_verified_installer ? (
            <Text style={styles.verified}>Verified Installer</Text>
          ) : null}
        </View>
        <Text style={styles.date}>{formatDate(review.created_at)}</Text>
      </View>

      {review.title ? <Text style={styles.title}>{review.title}</Text> : null}
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}

      <Text style={styles.author}>
        {review.author.display_name || review.author.handle || 'User'}
      </Text>
    </View>
  );
});

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.BACKGROUND,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      marginBottom: SPACING.SM,
      borderWidth: 1,
      borderColor: colors.BORDER_SUBTLE,
    },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    stars: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    rating: { color: colors.TEXT_PRIMARY, fontSize: 13, fontWeight: '700' },
    verified: {
      color: colors.SUCCESS,
      backgroundColor: colors.SUCCESS_SOFT,
      fontSize: 10,
      fontWeight: '700',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: RADII.FULL,
      marginLeft: 4,
    },
    date: { color: colors.TEXT_MUTED, fontSize: 11 },
    title: { color: colors.TEXT_PRIMARY, fontSize: 14, fontWeight: '600', marginTop: 2 },
    comment: { color: colors.TEXT_SECONDARY, fontSize: 13, lineHeight: 18, marginTop: 4 },
    author: { color: colors.TEXT_MUTED, fontSize: 11, marginTop: 6 },
  });
