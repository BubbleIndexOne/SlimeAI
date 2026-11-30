// src/features/chat/hooks/useChatsList.ts
// TanStack Query: fetch and cache GET /chats.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { chatsApi } from '../api/chats.api';
import { ChatsListResponseSchema } from '../schemas/chats.schemas';
import type { ChatSessionSummary } from '../schemas/chats.schemas';

export interface UseChatsListResult {
  chats: ChatSessionSummary[];
  total: number;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export function useChatsList(agentId?: string): UseChatsListResult {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [...QUERY_KEYS.CHATS_LIST, agentId],
    queryFn: async () => {
      const raw = await chatsApi.listChats({ agent_id: agentId });
      return ChatsListResponseSchema.parse(raw);
    },
    staleTime: 1000 * 15,
  });

  return {
    chats: data?.chats ?? [],
    total: data?.total ?? 0,
    isLoading,
    isError,
    refetch,
  };
}

export function useDeleteChatMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => chatsApi.deleteChat(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.CHATS_LIST });
      const previous = queryClient.getQueryData(QUERY_KEYS.CHATS_LIST);
      queryClient.setQueriesData<{ chats: ChatSessionSummary[]; total: number; success: boolean }>(
        { queryKey: QUERY_KEYS.CHATS_LIST },
        (old) => old
          ? { ...old, chats: old.chats.filter((c) => c.id !== id), total: Math.max(0, old.total - 1) }
          : old,
      );
      return { previous };
    },
    onError: (_, __, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueriesData({ queryKey: QUERY_KEYS.CHATS_LIST }, ctx.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHATS_LIST, refetchType: 'all' });
    },
  });
}
