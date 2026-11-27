// src/features/auth/hooks/useAuthSession.ts
// TanStack Query hook: fetches and caches the current user profile.

import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { authApi } from '../api/auth.api';
import { UserProfileResponseSchema } from '../schemas/auth.schemas';
import type { UserProfileResponse } from '../schemas/auth.schemas';

export interface UseAuthSessionResult {
  user: UserProfileResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export function useAuthSession(): UseAuthSessionResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.PROFILE,
    queryFn: async () => {
      const raw = await authApi.getProfile();
      return UserProfileResponseSchema.parse(raw);
    },
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  return {
    user: data,
    isLoading,
    isError,
    refetch,
  };
}
