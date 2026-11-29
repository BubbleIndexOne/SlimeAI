// src/features/marketplace/hooks/useMarketplaceAgents.ts
// Infinite cursor-paginated TanStack Query hook for GET /marketplace/agents.

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { QUERY_KEYS, PAGINATION, MARKETPLACE_SORT_OPTIONS } from '../../../shared/constants/constants';
import { marketplaceApi } from '../api/marketplace.api';
import {
  MarketplaceAgentSummarySchema,
  MarketplaceAgentDetailSchema,
  type MarketplaceAgentSummary,
} from '../schemas/marketplace.schemas';

export interface MarketplaceFilterParams {
  q?: string;
  category?: string;
  sort?: typeof MARKETPLACE_SORT_OPTIONS[number];
}

export function useMarketplaceAgents(filters: MarketplaceFilterParams) {
  const query = useInfiniteQuery({
    queryKey: [...QUERY_KEYS.MARKETPLACE_AGENTS, filters],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const raw = await marketplaceApi.listAgents({
        q: filters.q || undefined,
        category: filters.category || undefined,
        sort: filters.sort ?? 'popular',
        cursor: pageParam,
        limit: PAGINATION.MARKETPLACE_PAGE_SIZE,
      });
      return {
        agents: raw.agents.map((a) => MarketplaceAgentSummarySchema.parse(a)),
        pagination: raw.pagination,
      };
    },
    getNextPageParam: (lastPage) =>
      lastPage.pagination.has_more ? (lastPage.pagination.next_cursor ?? undefined) : undefined,
    staleTime: 1000 * 60,
  });

  const agents: MarketplaceAgentSummary[] = query.data?.pages.flatMap((p) => p.agents) ?? [];

  return {
    agents,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: Boolean(query.hasNextPage),
    isError: query.isError,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
  };
}

export function useMarketplaceAgentDetail(idOrSlug: string | null) {
  const detailQuery = useQuery({
    queryKey: QUERY_KEYS.MARKETPLACE_AGENT_DETAIL(idOrSlug ?? ''),
    queryFn: async () => {
      const raw = await marketplaceApi.getAgent(idOrSlug!);
      return MarketplaceAgentDetailSchema.parse(raw);
    },
    enabled: Boolean(idOrSlug),
    staleTime: 1000 * 60,
  });

  const versionsQuery = useQuery({
    queryKey: QUERY_KEYS.MARKETPLACE_AGENT_VERSIONS(idOrSlug ?? ''),
    queryFn: () => marketplaceApi.getAgentVersions(idOrSlug!),
    enabled: Boolean(idOrSlug),
    staleTime: 1000 * 60,
  });

  return {
    detail: detailQuery.data,
    versionsData: versionsQuery.data as { versions?: Array<{ version_number: number; changelog?: string; created_at: string }> } | undefined,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
    refetch: detailQuery.refetch,
  };
}
