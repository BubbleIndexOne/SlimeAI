// src/features/agents/hooks/useAgentMutations.ts
// TanStack Query mutations for create, update, delete agent.

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { agentsApi } from '../api/agents.api';
import type { CreateAgentRequest, UpdateAgentRequest } from '../schemas/agents.schemas';

export function useCreateAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAgentRequest) => agentsApi.createAgent(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AGENTS_LIST });
    },
  });
}

export function useUpdateAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateAgentRequest }) =>
      agentsApi.updateAgent(id, body),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AGENTS_LIST });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AGENT_DETAIL(id) });
    },
  });
}

export function useDeleteAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, hard }: { id: string; hard?: boolean }) => agentsApi.deleteAgent(id, hard),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AGENTS_LIST });
    },
  });
}
