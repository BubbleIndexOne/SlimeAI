// src/features/connectors/hooks/useConnectorsList.ts
// TanStack Query: fetch configured connectors.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { connectorsApi } from '../api/connectors.api';
import { ConnectorsListResponseSchema } from '../schemas/connectors.schemas';
import type { ConnectorItem, PostgresCredentials, SlackCredentials } from '../schemas/connectors.schemas';

export function useConnectorsList() {
  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.CONNECTORS_LIST,
    queryFn: async () => {
      const raw = await connectorsApi.listConnectors();
      return ConnectorsListResponseSchema.parse(raw);
    },
    staleTime: 1000 * 60,
  });
  return { connectors: data?.connectors ?? [], isLoading, isError };
}

export function useUpsertConnectorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      type, credentials, verify,
    }: {
      type: 'postgres' | 'slack';
      credentials: PostgresCredentials | SlackCredentials;
      verify?: boolean;
    }) => connectorsApi.upsertCredentials(type, credentials, verify),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONNECTORS_LIST });
    },
  });
}

export function useDeleteConnectorMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (type: 'postgres' | 'slack') => connectorsApi.deleteCredentials(type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CONNECTORS_LIST });
    },
  });
}

export function useTestConnectorMutation() {
  return useMutation({
    mutationFn: ({
      type, credentials,
    }: {
      type: 'postgres' | 'slack';
      credentials?: PostgresCredentials | SlackCredentials;
    }) => connectorsApi.testConnection(type, credentials),
  });
}
