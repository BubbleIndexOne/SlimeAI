// src/features/agents/schemas/agents.schemas.ts
// Zod schemas for all /agents/* endpoints — matches OpenAPI 3.1.0.

import { z } from 'zod';
import {
  CONNECTOR_TYPES, VALIDATION, BLOBBIE,
} from '../../../shared/constants/constants';
import { ProviderIdSchema } from '../../credentials/schemas/credentials.schemas';

export const BlobbieConfigSchema = z.object({
  sides: z.union([z.literal(0), z.literal(3), z.literal(4), z.literal(5), z.literal(6)]),
  round: z.number().min(BLOBBIE.ROUND_MIN).max(BLOBBIE.ROUND_MAX),
  bumps: z.number().min(BLOBBIE.BUMPS_MIN).max(BLOBBIE.BUMPS_MAX),
  point: z.number().min(BLOBBIE.POINT_MIN).max(BLOBBIE.POINT_MAX),
  pa: z.number().min(BLOBBIE.PA_MIN).max(BLOBBIE.PA_MAX),
  sx: z.number().min(BLOBBIE.SCALE_MIN).max(BLOBBIE.SCALE_MAX),
  sy: z.number().min(BLOBBIE.SCALE_MIN).max(BLOBBIE.SCALE_MAX),
  rot: z.number().min(BLOBBIE.ROT_MIN).max(BLOBBIE.ROT_MAX),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  es: z.number().min(BLOBBIE.ES_MIN).max(BLOBBIE.ES_MAX),
  tilt: z.number().min(BLOBBIE.TILT_MIN).max(BLOBBIE.TILT_MAX),
  sp: z.number().min(BLOBBIE.SP_MIN).max(BLOBBIE.SP_MAX),
  fx: z.number().min(BLOBBIE.FX_MIN).max(BLOBBIE.FX_MAX),
  fy: z.number().min(BLOBBIE.FY_MIN).max(BLOBBIE.FY_MAX),
});

export const AttachedToolDetailSchema = z.object({
  tool_id: z.string().uuid(),
  name: z.string(),
  pinned_version: z.number().nullable().optional(),
  current_version: z.number(),
  status: z.string(),
  type: z.enum(['client', 'mcp']),
});

export const AgentResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  system_prompt: z.string(),
  source_preset_id: z.string().uuid().nullable().optional(),
  model_provider: z.string(),
  model_id: z.string(),
  model_params: z.record(z.string(), z.unknown()),
  avatar: BlobbieConfigSchema,
  attached_tools: z.array(AttachedToolDetailSchema),
  attached_connectors: z.array(z.enum(CONNECTOR_TYPES)),
  is_archived: z.boolean(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const AgentsListResponseSchema = z.object({
  success: z.boolean(),
  agents: z.array(AgentResponseSchema),
});

export const CreateAgentRequestSchema = z.object({
  name: z.string().min(1).max(VALIDATION.AGENT_NAME_MAX),
  description: z.string().max(VALIDATION.AGENT_DESC_MAX).optional(),
  system_prompt: z.string().optional(),
  model_provider: ProviderIdSchema.optional(),
  model_id: z.string().optional(),
  model_params: z.record(z.string(), z.unknown()).optional(),
  avatar: BlobbieConfigSchema.optional(),
  attached_connectors: z.array(z.enum(CONNECTOR_TYPES)).optional(),
});

export const UpdateAgentRequestSchema = z.object({
  name: z.string().min(1).max(VALIDATION.AGENT_NAME_MAX).optional(),
  description: z.string().max(VALIDATION.AGENT_DESC_MAX).optional(),
  system_prompt: z.string().optional(),
  model_provider: ProviderIdSchema.optional(),
  model_id: z.string().optional(),
  model_params: z.record(z.string(), z.unknown()).optional(),
  avatar: BlobbieConfigSchema.optional(),
  attached_connectors: z.array(z.enum(CONNECTOR_TYPES)).optional(),
  is_archived: z.boolean().optional(),
});

export type BlobbieConfig = z.infer<typeof BlobbieConfigSchema>;
export type AttachedToolDetail = z.infer<typeof AttachedToolDetailSchema>;
export type AgentResponse = z.infer<typeof AgentResponseSchema>;
export type AgentsListResponse = z.infer<typeof AgentsListResponseSchema>;
export type CreateAgentRequest = z.infer<typeof CreateAgentRequestSchema>;
export type UpdateAgentRequest = z.infer<typeof UpdateAgentRequestSchema>;
