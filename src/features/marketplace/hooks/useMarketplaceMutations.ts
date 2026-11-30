// src/features/marketplace/hooks/useMarketplaceMutations.ts
// TanStack Query hooks for Atomic Install, Publish, Report, and Reviews.

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS, PAGINATION, REVIEW_SORT_OPTIONS } from '../../../shared/constants/constants';
import { marketplaceApi } from '../api/marketplace.api';
import {
  MarketplaceAgentInstallResponseSchema,
  MarketplaceReviewItemSchema,
  type AgentReportInput,
  type PublishAgentInput,
  type SubmitReviewInput,
} from '../schemas/marketplace.schemas';

export function useInstallMarketplaceAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const raw = await marketplaceApi.installAgent(id);
      return MarketplaceAgentInstallResponseSchema.parse(raw);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AGENTS_LIST, refetchType: 'all' });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MARKETPLACE_AGENTS, refetchType: 'all' });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MARKETPLACE_AGENT_DETAIL(id), refetchType: 'all' });
    },
  });
}

export function usePublishAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PublishAgentInput) => marketplaceApi.publishAgent(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MARKETPLACE_AGENTS, refetchType: 'all' });
    },
  });
}

export function useReportAgentMutation() {
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: AgentReportInput }) =>
      marketplaceApi.reportAgent(id, body),
  });
}

export function useAgentReviews(agentId: string | null, sort: typeof REVIEW_SORT_OPTIONS[number] = 'recent') {
  const query = useInfiniteQuery({
    queryKey: [...QUERY_KEYS.AGENT_REVIEWS(agentId ?? ''), sort],
    initialPageParam: undefined as string | undefined,
    enabled: Boolean(agentId),
    queryFn: async ({ pageParam }) => {
      const raw = await marketplaceApi.listReviews(agentId!, {
        sort,
        cursor: pageParam,
        limit: PAGINATION.REVIEWS_PAGE_SIZE,
      });
      return {
        ratingSummary: raw.rating_summary,
        reviews: raw.reviews.map((r) => MarketplaceReviewItemSchema.parse(r)),
        pagination: raw.pagination,
      };
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.has_more ? (lastPage.pagination.next_cursor ?? undefined) : undefined,
  });

  const firstSummary = query.data?.pages[0]?.ratingSummary;
  const reviews = query.data?.pages.flatMap((p) => p.reviews) ?? [];

  return {
    ratingSummary: firstSummary,
    reviews,
    isLoading: query.isLoading,
    hasNextPage: Boolean(query.hasNextPage),
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
  };
}

export function useSubmitReviewMutation(agentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SubmitReviewInput) => marketplaceApi.submitReview(agentId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AGENT_REVIEWS(agentId) });
    },
  });
}

export function useDeleteMyReviewMutation(agentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => marketplaceApi.deleteMyReview(agentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AGENT_REVIEWS(agentId) });
    },
  });
}
