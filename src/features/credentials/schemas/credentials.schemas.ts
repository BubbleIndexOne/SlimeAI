// src/features/credentials/schemas/credentials.schemas.ts
// Zod schemas for /credentials/models/* endpoints.

import { z } from 'zod';
import { API_PROTOCOLS } from '../../../shared/constants/providers.config';

export const ProviderIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9][a-z0-9_-]*$/);

export const ModelCredentialItemSchema = z.object({
  id: z.string().uuid(),
  provider: ProviderIdSchema,
  preview: z.string().nullable().optional(),
  key_version: z.number(),
  last_verified_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const SaveModelCredentialSchema = z.object({
  apiKey: z.string().min(1),
});

export const CustomProviderInputSchema = z.object({
  label: z.string().trim().min(1, 'Display name is required').max(48),
  protocol: z.enum(API_PROTOCOLS),
  baseUrl: z.string().trim().regex(/^https?:\/\/.+/, 'Base URL must start with http:// or https://'),
  models: z.array(z.string().trim().min(1)).min(1, 'At least one model ID is required'),
  requiresKey: z.boolean().default(true),
});

export const CredentialsListResponseSchema = z.object({
  success: z.boolean(),
  credentials: z.array(ModelCredentialItemSchema),
});

export type ModelCredentialItem = z.infer<typeof ModelCredentialItemSchema>;
export type SaveModelCredential = z.infer<typeof SaveModelCredentialSchema>;
export type CustomProviderFormInput = z.infer<typeof CustomProviderInputSchema>;
export type CredentialProvider = string;
