// src/features/credentials/schemas/credentials.schemas.ts
// Zod schemas for /credentials/models/* endpoints.

import { z } from 'zod';
import { CREDENTIAL_PROVIDERS } from '../../../shared/constants/constants';

export const ModelCredentialItemSchema = z.object({
  id: z.string().uuid(),
  provider: z.enum(CREDENTIAL_PROVIDERS),
  preview: z.string().nullable().optional(),
  key_version: z.number(),
  last_verified_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const SaveModelCredentialSchema = z.object({
  apiKey: z.string().min(1),
});

export const CredentialsListResponseSchema = z.object({
  success: z.boolean(),
  credentials: z.array(ModelCredentialItemSchema),
});

export type ModelCredentialItem = z.infer<typeof ModelCredentialItemSchema>;
export type SaveModelCredential = z.infer<typeof SaveModelCredentialSchema>;
export type CredentialProvider = typeof CREDENTIAL_PROVIDERS[number];
