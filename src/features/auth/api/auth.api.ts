// src/features/auth/api/auth.api.ts
// Raw API call functions for all /auth/* and /users/me/settings endpoints.
// No business logic — pure transport layer.

import { httpClient } from '../../../shared/api/HttpClient';
import type {
  AuthTokensResponse,
  DeleteAccount,
  Login,
  SignUp,
  SignUpResponse,
  UpdateProfile,
  UserProfileResponse,
} from '../schemas/auth.schemas';

export const authApi = {
  login(body: Login): Promise<AuthTokensResponse> {
    return httpClient.post<AuthTokensResponse>('/auth/login', body, { skipAuth: true });
  },

  signup(body: SignUp): Promise<SignUpResponse> {
    return httpClient.post<SignUpResponse>('/auth/signup', body, { skipAuth: true });
  },

  getProfile(): Promise<UserProfileResponse> {
    return httpClient.get<UserProfileResponse>('/auth/me');
  },

  updateProfile(body: UpdateProfile): Promise<UserProfileResponse> {
    return httpClient.patch<UserProfileResponse>('/auth/me', body);
  },

  deleteAccount(body: DeleteAccount): Promise<{ message: string }> {
    return httpClient.delete<{ message: string }>('/auth/me', body);
  },
} as const;
