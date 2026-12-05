// src/features/marketplace/presenters/useAgentDetailPresenter.ts
// Headless presenter for Marketplace Agent Detail sheet & verified-installer Reviews.

import { useState, useCallback, useRef, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { Alert } from 'react-native';
import { useMarketplaceAgentDetail } from '../hooks/useMarketplaceAgents';
import { useAgentReviews, useSubmitReviewMutation, useDeleteMyReviewMutation } from '../hooks/useMarketplaceMutations';
import { SubmitReviewInputSchema } from '../schemas/marketplace.schemas';
import { VALIDATION } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerLightHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export function useAgentDetailPresenter(agentId: string | null) {
  const commentRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(VALIDATION.REVIEW_RATING_MAX);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const { detail, versionsData, isLoading } = useMarketplaceAgentDetail(agentId);
  const { ratingSummary, reviews, isLoading: isLoadingReviews } = useAgentReviews(agentId);
  const submitReviewMutation = useSubmitReviewMutation(agentId ?? '');
  const deleteReviewMutation = useDeleteMyReviewMutation(agentId ?? '');

  const onToggleReviewForm = useCallback(() => {
    triggerLightHaptic();
    setShowReviewForm((prev) => !prev);
    setReviewError(null);
  }, []);

  const onSubmitReview = useCallback(async () => {
    if (!agentId) return;
    setReviewError(null);
    const parsed = SubmitReviewInputSchema.safeParse({
      rating: reviewRating,
      title: reviewTitle.trim() || undefined,
      comment: reviewComment.trim() || undefined,
    });
    if (!parsed.success) {
      setReviewError(parsed.error.issues[0]?.message ?? 'Invalid review');
      return;
    }

    try {
      await submitReviewMutation.mutateAsync(parsed.data);
      triggerSuccessHaptic();
      setReviewTitle('');
      setReviewComment('');
      setShowReviewForm(false);
    } catch (err) {
      triggerErrorHaptic();
      setReviewError(
        err instanceof ApiError
          ? err.message
          : 'Only verified installers can submit reviews.',
      );
    }
  }, [agentId, reviewRating, reviewTitle, reviewComment, submitReviewMutation]);

  const onDeleteMyReview = useCallback(async () => {
    if (!agentId) return;
    try {
      await deleteReviewMutation.mutateAsync();
      triggerSuccessHaptic();
    } catch {
      Alert.alert('Not found', 'No review found to delete.');
    }
  }, [agentId, deleteReviewMutation]);

  return {
    detail,
    versions: versionsData?.versions ?? [],
    isLoading,
    ratingSummary,
    reviews,
    isLoadingReviews,
    showReviewForm,
    reviewRating,
    reviewTitle,
    reviewComment,
    reviewError,
    isSubmittingReview: submitReviewMutation.isPending,
    commentRef,
    onFocusComment: () => commentRef.current?.focus(),
    onSelectRating: setReviewRating,
    onReviewTitleChange: setReviewTitle,
    onReviewCommentChange: setReviewComment,
    onToggleReviewForm,
    onSubmitReview,
    onDeleteMyReview,
  };
}
