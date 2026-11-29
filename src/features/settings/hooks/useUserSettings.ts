// src/features/settings/hooks/useUserSettings.ts
// TanStack Query: fetch and optimistically mutate /users/me/settings.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { useAuthContext } from '../../../providers/AuthProvider';
import { settingsApi } from '../api/settings.api';
import { UserSettingsResponseSchema } from '../schemas/settings.schemas';
import type { UpdateUserSettingsRequest, UserSettingsResponse } from '../schemas/settings.schemas';

export function useUserSettings() {
  const { isAuthenticated } = useAuthContext();

  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.USER_SETTINGS,
    enabled: isAuthenticated,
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
    onMutate: async (body) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.USER_SETTINGS });
      const prev = queryClient.getQueryData<UserSettingsResponse>(QUERY_KEYS.USER_SETTINGS);
      if (prev && body.theme) {
        queryClient.setQueryData<UserSettingsResponse>(QUERY_KEYS.USER_SETTINGS, {
          ...prev,
          theme: body.theme,
        });
      }
      return { prev };
    },
    onSuccess: (updated, body) => {
      const parsed = UserSettingsResponseSchema.safeParse(updated);
      if (parsed.success) {
        queryClient.setQueryData<UserSettingsResponse>(QUERY_KEYS.USER_SETTINGS, parsed.data);
        return;
      }
      const current = queryClient.getQueryData<UserSettingsResponse>(QUERY_KEYS.USER_SETTINGS);
      if (current && body.theme) {
        queryClient.setQueryData<UserSettingsResponse>(QUERY_KEYS.USER_SETTINGS, {
          ...current,
          theme: body.theme,
        });
      }
    },
  });
}
