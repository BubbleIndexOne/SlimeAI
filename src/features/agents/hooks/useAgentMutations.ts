// src/features/agents/hooks/useAgentMutations.ts
// TanStack Query mutations for create, update, delete agent with direct cache updates & all-query invalidation.

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { agentsApi } from '../api/agents.api';
import type { AgentResponse, CreateAgentRequest, UpdateAgentRequest } from '../schemas/agents.schemas';

export function useCreateAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAgentRequest) => agentsApi.createAgent(body),
    onSuccess: (newAgent) => {
      queryClient.setQueriesData<{ agents: AgentResponse[]; total: number }>(
        { queryKey: QUERY_KEYS.AGENTS_LIST },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            agents: [newAgent, ...old.agents.filter((a) => a.id !== newAgent.id)],
            total: (old.total ?? old.agents.length) + 1,
          };
        },
      );
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.AGENTS_LIST,
        refetchType: 'all',
      });
    },
  });
}

export function useUpdateAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateAgentRequest }) =>
      agentsApi.updateAgent(id, body),
    onSuccess: (updatedAgent, { id }) => {
      queryClient.setQueriesData<{ agents: AgentResponse[]; total: number }>(
        { queryKey: QUERY_KEYS.AGENTS_LIST },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            agents: old.agents.map((a) => (a.id === id ? updatedAgent : a)),
          };
        },
      );
      queryClient.setQueryData(QUERY_KEYS.AGENT_DETAIL(id), updatedAgent);
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.AGENTS_LIST,
        refetchType: 'all',
      });
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.AGENT_DETAIL(id),
        refetchType: 'all',
      });
    },
  });
}

export function useDeleteAgentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, hard }: { id: string; hard?: boolean }) => agentsApi.deleteAgent(id, hard),
    onSuccess: (_, { id }) => {
      queryClient.setQueriesData<{ agents: AgentResponse[]; total: number }>(
        { queryKey: QUERY_KEYS.AGENTS_LIST },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            agents: old.agents.filter((a) => a.id !== id),
            total: Math.max(0, (old.total ?? old.agents.length) - 1),
          };
        },
      );
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.AGENTS_LIST,
        refetchType: 'all',
      });
      queryClient.removeQueries({ queryKey: QUERY_KEYS.AGENT_DETAIL(id) });
    },
  });
}
