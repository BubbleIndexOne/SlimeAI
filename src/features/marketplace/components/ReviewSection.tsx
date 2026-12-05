// src/features/marketplace/components/ReviewSection.tsx
// Pure declarative Ratings & Reviews section inside AgentDetailSheet.

import React, { type ComponentRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { MarketplaceReviewItem } from '../schemas/marketplace.schemas';
import { ReviewCard } from './ReviewCard';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { useTheme, useThemedStyles } from '../../../providers/ThemeProvider';
import { VALIDATION } from '../../../shared/constants/constants';
import { SPACING, RADII, type ThemePalette } from '../../../shared/constants/theme.constants';

interface ReviewSectionProps {
  ratingSummary?: { rating_avg: number; rating_count: number };
  reviews: MarketplaceReviewItem[];
  showForm: boolean;
  rating: number;
  title: string;
  comment: string;
  error: string | null;
  isSubmitting: boolean;
  commentRef?: React.RefObject<ComponentRef<typeof TextInput> | null>;
  onFocusComment?: () => void;
  onToggleForm: () => void;
  onSelectRating: (r: number) => void;
  onTitleChange: (t: string) => void;
  onCommentChange: (c: string) => void;
  onSubmit: () => void;
}

const STARS = [1, 2, 3, 4, 5] as const;

export function ReviewSection({
  ratingSummary,
  reviews,
  showForm,
  rating,
  title,
  comment,
  error,
  isSubmitting,
  commentRef,
  onFocusComment,
  onToggleForm,
  onSelectRating,
  onTitleChange,
  onCommentChange,
  onSubmit,
}: ReviewSectionProps): React.JSX.Element {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <View style={styles.summary}>
          <Ionicons name="star" size={16} color={colors.STAR_GOLD} />
          <Text style={styles.avg}>
            {ratingSummary ? ratingSummary.rating_avg.toFixed(1) : '—'}
          </Text>
          <Text style={styles.count}>
            ({ratingSummary?.rating_count ?? 0} reviews)
          </Text>
        </View>
        <TouchableOpacity onPress={onToggleForm}>
          <Text style={styles.writeLink}>{showForm ? 'Cancel' : 'Write Review'}</Text>
        </TouchableOpacity>
      </View>

      {showForm ? (
        <View style={styles.formBox}>
          {error ? <ErrorBanner message={error} /> : null}
          <View style={styles.starRow}>
            {STARS.map((star) => (
              <TouchableOpacity key={star} onPress={() => onSelectRating(star)}>
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={24}
                  color={colors.STAR_GOLD}
                />
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder="Review title"
            placeholderTextColor={colors.TEXT_MUTED}
            maxLength={VALIDATION.REVIEW_TITLE_MAX}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={onFocusComment}
            value={title}
            onChangeText={onTitleChange}
          />
          <TextInput
            ref={commentRef}
            style={[styles.input, styles.textArea]}
            placeholder="Share your experience..."
            placeholderTextColor={colors.TEXT_MUTED}
            multiline
            value={comment}
            onChangeText={onCommentChange}
          />
          <TouchableOpacity style={styles.submitBtn} onPress={onSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <ActivityIndicator color={colors.PRIMARY_TEXT} />
            ) : (
              <Text style={styles.submitText}>Submit Review</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : null}

      {reviews.map((rev) => (
        <ReviewCard key={rev.id} review={rev} />
      ))}
    </View>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    section: { marginTop: SPACING.LG },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.MD },
    summary: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    avg: { color: colors.TEXT_PRIMARY, fontSize: 16, fontWeight: '700' },
    count: { color: colors.TEXT_SECONDARY, fontSize: 13 },
    writeLink: { color: colors.PRIMARY, fontSize: 13, fontWeight: '700' },
    formBox: {
      backgroundColor: colors.BACKGROUND,
      borderRadius: RADII.MD,
      padding: SPACING.MD,
      marginBottom: SPACING.MD,
    },
    starRow: { flexDirection: 'row', gap: SPACING.SM, marginBottom: SPACING.MD },
    input: {
      backgroundColor: colors.SURFACE,
      color: colors.TEXT_PRIMARY,
      borderRadius: RADII.SM,
      paddingHorizontal: SPACING.MD,
      paddingVertical: SPACING.SM,
      borderWidth: 1,
      borderColor: colors.BORDER,
      marginBottom: SPACING.SM,
      fontSize: 14,
    },
    textArea: { minHeight: 72, textAlignVertical: 'top' },
    submitBtn: {
      backgroundColor: colors.PRIMARY,
      borderRadius: RADII.SM,
      paddingVertical: SPACING.MD,
      alignItems: 'center',
    },
    submitText: { color: colors.PRIMARY_TEXT, fontWeight: '700', fontSize: 14 },
  });
