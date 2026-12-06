// src/features/chat/hooks/useChatSession.ts
// TanStack Query: fetch chat detail, optimistic message append, and rename mutations.

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { DEFAULT_NEW_CHAT_TITLE } from '../../../shared/constants/models.constants';
import { chatsApi } from '../api/chats.api';
import { buildEmptyChatDetail } from '../utils/chatHelpers.utils';
import { ChatSessionDetailSchema, type ChatMessage, type ChatSessionDetail, type ChatToolCall } from '../schemas/chats.schemas';

export function useChatSession(chatId: string) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: QUERY_KEYS.CHAT_DETAIL(chatId),
    queryFn: async () => {
      const raw = await chatsApi.getChat(chatId);
      return ChatSessionDetailSchema.parse(raw);
    },
    enabled: Boolean(chatId),
    staleTime: 1000 * 15,
    retry: 1,
  });

  return {
    chat: data,
    messages: data?.messages ?? [],
    isLoading,
    isError,
    refetch,
  };
}

export function useRenameChatMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      chatsApi.updateChat(id, { title }),
    onSuccess: (_, { id, title }) => {
      queryClient.setQueriesData<{ chats: Array<{ id: string; title: string }>; total: number }>(
        { queryKey: QUERY_KEYS.CHATS_LIST },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            chats: old.chats.map((c) => (c.id === id ? { ...c, title } : c)),
          };
        },
      );
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHATS_LIST, refetchType: 'all' });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHAT_DETAIL(id), refetchType: 'all' });
    },
  });
}

export function useAddMessagesMutation(chatId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string; tool_calls?: ChatToolCall[]; error?: string | null; targetChatId?: string }>) => {
      const targetId = messages[0]?.targetChatId || chatId;
      const sanitized = messages.map(({ targetChatId: _ignored, ...rest }) => rest);
      return chatsApi.addMessages(targetId, { messages: sanitized });
    },
    onMutate: async (newMessages) => {
      const targetId = newMessages[0]?.targetChatId || chatId;
      if (!targetId) return { previous: undefined, targetId: '' };

      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.CHAT_DETAIL(targetId) });
      const previous = queryClient.getQueryData<ChatSessionDetail>(QUERY_KEYS.CHAT_DETAIL(targetId));

      const optimisticItems: ChatMessage[] = newMessages.map((m, idx) => ({
        id: `optimistic-${Date.now()}-${idx}`,
        chat_id: targetId,
        role: m.role,
        content: m.content,
        tool_calls: [],
        error: m.error ?? null,
        created_at: new Date().toISOString(),
      }));

      queryClient.setQueryData<ChatSessionDetail>(QUERY_KEYS.CHAT_DETAIL(targetId), (old) => {
        const base = old ?? buildEmptyChatDetail(targetId, '', DEFAULT_NEW_CHAT_TITLE);
        return {
          ...base,
          messages: [...base.messages, ...optimisticItems],
          message_count: base.message_count + optimisticItems.length,
        };
      });

      return { previous, targetId };
    },
    onError: (_, __, ctx) => {
      if (!ctx?.targetId) return;
      if (ctx.previous) {
        queryClient.setQueryData(QUERY_KEYS.CHAT_DETAIL(ctx.targetId), ctx.previous);
      } else {
        queryClient.removeQueries({ queryKey: QUERY_KEYS.CHAT_DETAIL(ctx.targetId) });
      }
    },
    onSettled: (_data, _err, variables) => {
      const targetId = variables[0]?.targetChatId || chatId;
      if (targetId) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHAT_DETAIL(targetId) });
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHATS_LIST });
    },
  });
}
