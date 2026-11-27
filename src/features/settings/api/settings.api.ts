// src/features/settings/api/settings.api.ts
// Raw API calls for /users/me/settings endpoints.

import { httpClient } from '../../../shared/api/HttpClient';
import type { UserSettingsResponse, UpdateUserSettingsRequest } from '../schemas/settings.schemas';

export const settingsApi = {
  getSettings(): Promise<UserSettingsResponse> {
    return httpClient.get<UserSettingsResponse>('/users/me/settings');
  },

  updateSettings(body: UpdateUserSettingsRequest): Promise<UserSettingsResponse> {
    return httpClient.patch<UserSettingsResponse>('/users/me/settings', body);
  },

  upsertSettings(body: UpdateUserSettingsRequest): Promise<UserSettingsResponse> {
    return httpClient.put<UserSettingsResponse>('/users/me/settings', body);
  },
} as const;
