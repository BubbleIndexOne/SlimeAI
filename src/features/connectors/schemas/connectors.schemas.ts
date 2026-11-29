// src/features/connectors/schemas/connectors.schemas.ts
// Zod schemas for /connectors/* endpoints.

import { z } from 'zod';
import { CONNECTOR_TYPES } from '../../../shared/constants/constants';

export const PostgresCredentialsSchema = z.object({
  host: z.string().min(1),
  port: z.number().int().default(5432),
  database: z.string().min(1),
  user: z.string().min(1),
  password: z.string().min(1),
  ssl: z.boolean().default(true),
});

export const SlackCredentialsSchema = z.object({
  botToken: z.string().min(1),
  signingSecret: z.string().optional(),
});

export const ConnectorItemSchema = z.object({
  id: z.string().uuid(),
  connector_type: z.enum(CONNECTOR_TYPES),
  preview: z.string().optional(),
  key_version: z.number(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const ConnectorsListResponseSchema = z.object({
  success: z.boolean(),
  connectors: z.array(ConnectorItemSchema),
});

export type PostgresCredentials = z.infer<typeof PostgresCredentialsSchema>;
export type SlackCredentials = z.infer<typeof SlackCredentialsSchema>;
export type ConnectorItem = z.infer<typeof ConnectorItemSchema>;
