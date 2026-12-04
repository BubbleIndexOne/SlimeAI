// src/features/auth/hooks/useAuthMutations.ts
// TanStack Query mutations: login, signup, logout, updateProfile, deleteAccount.

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { authApi } from '../api/auth.api';
import { tokenStorageService } from '../services/tokenStorage.service';
import { sessionKeyStore } from '../../credentials/services/SessionKeyStore';
import { localKeyVaultService } from '../../credentials/services/LocalKeyVaultService';
import { AuthTokensResponseSchema } from '../schemas/auth.schemas';
import type { Login, SignUp, UpdateProfile, DeleteAccount } from '../schemas/auth.schemas';

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials: Login) => {
      const raw = await authApi.login(credentials);
      return AuthTokensResponseSchema.parse(raw);
    },
    onSuccess: async (tokens) => {
      await tokenStorageService.saveTokens(tokens.accessToken, tokens.refreshToken);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE });
    },
  });
}

export function useSignUpMutation() {
  return useMutation({
    mutationFn: (body: SignUp) => authApi.signup(body),
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      sessionKeyStore.clearAll();
      await tokenStorageService.clearTokens();
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: UpdateProfile) => authApi.updateProfile(body),
    onSuccess: (updatedProfile) => {
      if (updatedProfile) {
        queryClient.setQueryData(QUERY_KEYS.PROFILE, updatedProfile);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE, refetchType: 'all' });
    },
  });
}

export function useDeleteAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: DeleteAccount) => authApi.deleteAccount(body),
    onSuccess: async () => {
      sessionKeyStore.clearAll();
      await localKeyVaultService.clearAllLocalKeys();
      await tokenStorageService.clearTokens();
      queryClient.clear();
    },
  });
}
