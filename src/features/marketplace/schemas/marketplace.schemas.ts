// src/features/marketplace/schemas/marketplace.schemas.ts
// Zod schemas for /marketplace/agents/* and reviews endpoints.

import { z } from 'zod';
import { MARKETPLACE_CATEGORIES, VALIDATION } from '../../../shared/constants/constants';

export const MarketplaceAgentAuthorSchema = z.object({
  id: z.string().uuid(),
  handle: z.string().nullable().optional(),
  display_name: z.string(),
});

export const MarketplaceAgentSummarySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string().optional(),
  role: z.string().optional(),
  description: z.string().optional(),
  avatar_json: z.record(z.string(), z.unknown()).optional(),
  category: z.string().optional(),
  tags: z.array(z.string()),
  install_count: z.number(),
  is_verified: z.boolean().optional(),
  recommended_provider: z.string().nullable().optional(),
  recommended_model_id: z.string().nullable().optional(),
  tool_count: z.number().optional(),
  mcp_tool_count: z.number().optional(),
  client_tool_count: z.number().optional(),
  author: MarketplaceAgentAuthorSchema,
  published_at: z.string().datetime().nullable().optional(),
});

export const MarketplaceAgentToolDepSchema = z.object({
  tool_id: z.string().uuid(),
  tool_name: z.string(),
  type: z.enum(['client', 'mcp']),
  connector_type: z.string().nullable().optional(),
  mcp_hosting_status: z.string(),
  requires_connector: z.boolean(),
  required_version: z.number().nullable().optional(),
  is_installed: z.boolean(),
});

export const MarketplaceAgentDetailSchema = MarketplaceAgentSummarySchema.extend({
  system_prompt: z.string().optional(),
  current_version_number: z.number().optional(),
  tool_dependencies: z.array(MarketplaceAgentToolDepSchema).optional(),
});

export const MarketplaceAgentInstallResponseSchema = z.object({
  success: z.boolean(),
  agent: z.record(z.string(), z.unknown()),
  auto_installed_tools: z.array(z.record(z.string(), z.unknown())),
  already_owned_tools: z.array(z.record(z.string(), z.unknown())),
  needs_connector_setup: z.array(z.record(z.string(), z.unknown())),
  warning: z.string().nullable().optional(),
});

export const MarketplaceReviewAuthorSchema = z.object({
  id: z.string().uuid(),
  handle: z.string().nullable().optional(),
  display_name: z.string().nullable().optional(),
});

export const MarketplaceReviewItemSchema = z.object({
  id: z.string().uuid(),
  rating: z.number().min(VALIDATION.REVIEW_RATING_MIN).max(VALIDATION.REVIEW_RATING_MAX),
  title: z.string().optional(),
  comment: z.string().optional(),
  is_verified_installer: z.boolean(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  author: MarketplaceReviewAuthorSchema,
});

export const SubmitReviewInputSchema = z.object({
  rating: z.number().int().min(VALIDATION.REVIEW_RATING_MIN).max(VALIDATION.REVIEW_RATING_MAX),
  title: z.string().max(VALIDATION.REVIEW_TITLE_MAX).optional(),
  comment: z.string().max(VALIDATION.REVIEW_COMMENT_MAX).optional(),
});

export const PublishAgentInputSchema = z.object({
  source_agent_id: z.string().uuid(),
  category: z.enum(MARKETPLACE_CATEGORIES).optional(),
  tags: z.array(z.string()).max(10).optional(),
  role: z.string().max(120).optional(),
  description: z.string().max(1000).optional(),
  changelog: z.string().max(2000).optional(),
});

export const AgentReportInputSchema = z.object({
  reason: z.enum(['malicious', 'broken', 'spam', 'other']),
  details: z.string().max(1000).optional(),
});

export type MarketplaceAgentSummary = z.infer<typeof MarketplaceAgentSummarySchema>;
export type MarketplaceAgentDetail = z.infer<typeof MarketplaceAgentDetailSchema>;
export type MarketplaceAgentInstallResponse = z.infer<typeof MarketplaceAgentInstallResponseSchema>;
export type MarketplaceReviewItem = z.infer<typeof MarketplaceReviewItemSchema>;
export type SubmitReviewInput = z.infer<typeof SubmitReviewInputSchema>;
export type PublishAgentInput = z.infer<typeof PublishAgentInputSchema>;
export type AgentReportInput = z.infer<typeof AgentReportInputSchema>;
