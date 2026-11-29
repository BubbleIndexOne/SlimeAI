// src/features/agents/hooks/useAgentsList.ts
// TanStack Query: fetch and cache GET /agents.

import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { agentsApi } from '../api/agents.api';
import { AgentsListResponseSchema } from '../schemas/agents.schemas';
import type { AgentResponse } from '../schemas/agents.schemas';

export interface UseAgentsListOptions {
  search?: string;
  includeArchived?: boolean;
}

export interface UseAgentsListResult {
  agents: AgentResponse[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export function useAgentsList(options?: UseAgentsListOptions): UseAgentsListResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [...QUERY_KEYS.AGENTS_LIST, options],
    queryFn: async () => {
      const raw = await agentsApi.listAgents({
        search: options?.search,
        include_archived: options?.includeArchived,
      });
      return AgentsListResponseSchema.parse(raw);
    },
    staleTime: 1000 * 30,
  });

  return {
    agents: data?.agents ?? [],
    isLoading,
    isError,
    refetch,
  };
}
