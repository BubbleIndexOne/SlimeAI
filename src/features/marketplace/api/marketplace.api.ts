// src/features/marketplace/api/marketplace.api.ts
// Raw API calls for /marketplace/agents/* endpoints.

import { httpClient } from '../../../shared/api/HttpClient';
import type {
  MarketplaceAgentDetail,
  MarketplaceAgentInstallResponse,
  MarketplaceAgentSummary,
  MarketplaceReviewItem,
  PublishAgentInput,
  AgentReportInput,
  SubmitReviewInput,
} from '../schemas/marketplace.schemas';
import { PAGINATION, MARKETPLACE_SORT_OPTIONS, REVIEW_SORT_OPTIONS } from '../../../shared/constants/constants';

interface MarketplaceListResponse {
  success: boolean;
  agents: MarketplaceAgentSummary[];
  pagination: { limit: number; has_more: boolean; next_cursor: string | null };
}

interface ReviewsResponse {
  success: boolean;
  rating_summary: {
    rating_avg: number;
    rating_count: number;
    distribution: Record<string, number>;
  };
  reviews: MarketplaceReviewItem[];
  pagination: { limit: number; has_more: boolean; next_cursor: string | null };
}

export const marketplaceApi = {
  listAgents(params?: {
    q?: string;
    category?: string;
    tag?: string;
    sort?: typeof MARKETPLACE_SORT_OPTIONS[number];
    cursor?: string;
    limit?: number;
  }): Promise<MarketplaceListResponse> {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.category) qs.set('category', params.category);
    if (params?.tag) qs.set('tag', params.tag);
    if (params?.sort) qs.set('sort', params.sort);
    if (params?.cursor) qs.set('cursor', params.cursor);
    qs.set('limit', String(params?.limit ?? PAGINATION.MARKETPLACE_PAGE_SIZE));
    return httpClient.get(`/marketplace/agents?${qs.toString()}`, { skipAuth: true });
  },

  getAgent(idOrSlug: string): Promise<MarketplaceAgentDetail> {
    return httpClient.get(`/marketplace/agents/${idOrSlug}`, { skipAuth: true });
  },

  getAgentVersions(id: string): Promise<unknown> {
    return httpClient.get(`/marketplace/agents/${id}/versions`, { skipAuth: true });
  },

  installAgent(id: string): Promise<MarketplaceAgentInstallResponse> {
    return httpClient.post(`/marketplace/agents/${id}/install`);
  },

  publishAgent(body: PublishAgentInput): Promise<unknown> {
    return httpClient.post('/marketplace/agents/publish', body);
  },

  reportAgent(id: string, body: AgentReportInput): Promise<unknown> {
    return httpClient.post(`/marketplace/agents/${id}/report`, body);
  },

  listReviews(
    agentId: string,
    params?: { sort?: typeof REVIEW_SORT_OPTIONS[number]; cursor?: string; limit?: number },
  ): Promise<ReviewsResponse> {
    const qs = new URLSearchParams();
    if (params?.sort) qs.set('sort', params.sort);
    if (params?.cursor) qs.set('cursor', params.cursor);
    qs.set('limit', String(params?.limit ?? PAGINATION.REVIEWS_PAGE_SIZE));
    return httpClient.get(`/marketplace/agent/${agentId}/reviews?${qs.toString()}`, { skipAuth: true });
  },

  submitReview(agentId: string, body: SubmitReviewInput): Promise<unknown> {
    return httpClient.post(`/marketplace/agent/${agentId}/reviews`, body);
  },

  deleteMyReview(agentId: string): Promise<unknown> {
    return httpClient.delete(`/marketplace/agent/${agentId}/reviews/mine`);
  },
} as const;
