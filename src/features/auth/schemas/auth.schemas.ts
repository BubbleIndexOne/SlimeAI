// src/features/auth/schemas/auth.schemas.ts
// Zod schemas matching the OpenAPI 3.1.0 contract in dev specs.md — single source of truth.

import { z } from 'zod';
import { VALIDATION } from '../../../shared/constants/constants';

export const SignUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(VALIDATION.PASSWORD_MIN_LENGTH),
  first_name: z.string().min(1),
  middle_name: z.string().nullable().optional(),
  last_name: z.string().nullable().optional(),
  display_name: z.string().nullable().optional(),
});
export type SignUp = z.infer<typeof SignUpSchema>;

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type Login = z.infer<typeof LoginSchema>;

export const AuthTokensResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});
export type AuthTokensResponse = z.infer<typeof AuthTokensResponseSchema>;

export const SignUpResponseSchema = z.object({
  message: z.string(),
});
export type SignUpResponse = z.infer<typeof SignUpResponseSchema>;

export const UserProfileResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  first_name: z.string(),
  middle_name: z.string().nullable().optional(),
  last_name: z.string().nullable().optional(),
  display_name: z.string().nullable().optional(),
  created_at: z.string().datetime().optional(),
});
export type UserProfileResponse = z.infer<typeof UserProfileResponseSchema>;

export const UpdateProfileSchema = z.object({
  first_name: z.string().optional(),
  middle_name: z.string().nullable().optional(),
  last_name: z.string().nullable().optional(),
  display_name: z.string().nullable().optional(),
  current_password: z.string().optional(),
  new_password: z.string().min(VALIDATION.PASSWORD_MIN_LENGTH).optional(),
});
export type UpdateProfile = z.infer<typeof UpdateProfileSchema>;

export const DeleteAccountSchema = z.object({
  password: z.string().min(1),
});
export type DeleteAccount = z.infer<typeof DeleteAccountSchema>;

export const ErrorResponseSchema = z.object({
  statusCode: z.number(),
  message: z.union([z.string(), z.array(z.string())]),
});
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
