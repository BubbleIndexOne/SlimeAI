// src/features/settings/hooks/useUserSettings.ts
// TanStack Query: fetch and mutate /users/me/settings.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { settingsApi } from '../api/settings.api';
import { UserSettingsResponseSchema } from '../schemas/settings.schemas';
import type { UpdateUserSettingsRequest, UserSettingsResponse } from '../schemas/settings.schemas';

export function useUserSettings() {
  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.USER_SETTINGS,
    queryFn: async () => {
      const raw = await settingsApi.getSettings();
      return UserSettingsResponseSchema.parse(raw);
    },
    staleTime: 1000 * 60 * 5,
  });

  return { settings: data, isLoading, isError };
}

export function useUpdateSettingsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateUserSettingsRequest) => settingsApi.updateSettings(body),
    onSuccess: (updated) => {
      queryClient.setQueryData<UserSettingsResponse>(QUERY_KEYS.USER_SETTINGS, updated);
    },
  });
}
