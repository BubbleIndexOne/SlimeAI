// src/features/credentials/hooks/useCredentialsList.ts
// TanStack Query: fetch model provider credentials.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { credentialsApi } from '../api/credentials.api';
import { CredentialsListResponseSchema } from '../schemas/credentials.schemas';
import type { CredentialProvider, ModelCredentialItem, SaveModelCredential } from '../schemas/credentials.schemas';

export function useCredentialsList() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.CREDENTIALS_LIST,
    queryFn: async () => {
      const raw = await credentialsApi.listCredentials();
      return CredentialsListResponseSchema.parse(raw);
    },
    staleTime: 1000 * 30,
  });
  return { credentials: data?.credentials ?? [], isLoading, isError, refetch };
}

export function useSaveCredentialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      provider, body, verify,
    }: { provider: CredentialProvider; body: SaveModelCredential; verify?: boolean }) =>
      credentialsApi.saveCredential(provider, body, verify),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CREDENTIALS_LIST, refetchType: 'all' });
    },
  });
}

export function useDeleteCredentialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (provider: CredentialProvider) => credentialsApi.deleteCredential(provider),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CREDENTIALS_LIST, refetchType: 'all' });
    },
  });
}

export function useTestCredentialMutation() {
  return useMutation({
    mutationFn: (provider: CredentialProvider) => credentialsApi.testCredential(provider),
  });
}
