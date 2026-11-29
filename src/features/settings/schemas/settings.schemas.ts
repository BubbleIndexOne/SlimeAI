// src/features/settings/schemas/settings.schemas.ts
// Zod schemas for /users/me/settings endpoints.

import { z } from 'zod';
import { USER_THEMES } from '../../../shared/constants/constants';

export const UserSettingsResponseSchema = z.object({
  user_id: z.string().uuid(),
  theme: z.enum(USER_THEMES),
  extra: z.record(z.string(), z.unknown()),
  updated_at: z.string().datetime().optional(),
});
export type UserSettingsResponse = z.infer<typeof UserSettingsResponseSchema>;

export const UpdateUserSettingsRequestSchema = z.object({
  theme: z.enum(USER_THEMES).optional(),
  extra: z.record(z.string(), z.unknown()).optional(),
});
export type UpdateUserSettingsRequest = z.infer<typeof UpdateUserSettingsRequestSchema>;
