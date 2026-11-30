// src/features/chat/presenters/useChatsScreenPresenter.ts
// Headless presenter for the Chats tab: joins sessions with agent metadata, handles new chat & delete.

import { useMemo, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useChatsList, useDeleteChatMutation } from '../hooks/useChatsList';
import { useAgentsList } from '../../agents/hooks/useAgentsList';
import type { ChatSessionSummary } from '../schemas/chats.schemas';
import type { AgentResponse } from '../../agents/schemas/agents.schemas';
import { useRefreshOnFocus } from '../../../shared/hooks/useRefreshOnFocus';
import { triggerLightHaptic, triggerMediumHaptic } from '../../../shared/utils/haptics.utils';

export interface EnrichedChatSession extends ChatSessionSummary {
  agent?: AgentResponse;
}

export function useChatsScreenPresenter() {
  const router = useRouter();
  const newChatSheetRef = useRef<BottomSheetModal>(null);

  const { chats, isLoading, isError, refetch } = useChatsList();
  const { agents } = useAgentsList();
  const deleteChatMutation = useDeleteChatMutation();

  useRefreshOnFocus(refetch);

  const agentMap = useMemo(() => {
    const map = new Map<string, AgentResponse>();
    for (const a of agents) map.set(a.id, a);
    return map;
  }, [agents]);

  const enrichedChats = useMemo<EnrichedChatSession[]>(
    () => chats.filter((c) => !c.is_archived).map((c) => ({ ...c, agent: agentMap.get(c.agent_id) })),
    [chats, agentMap],
  );

  const onOpenChat = useCallback((chat: EnrichedChatSession) => {
    triggerLightHaptic();
    router.push({ pathname: '/chat/[chatId]', params: { chatId: chat.id, agentId: chat.agent_id } });
  }, [router]);

  const onDeleteChat = useCallback((chat: EnrichedChatSession) => {
    Alert.alert('Delete Conversation', `Delete "${chat.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          triggerMediumHaptic();
          deleteChatMutation.mutate(chat.id);
        },
      },
    ]);
  }, [deleteChatMutation]);

  const onOpenNewChatPicker = useCallback(() => {
    triggerLightHaptic();
    newChatSheetRef.current?.present();
  }, []);

  return {
    chats: enrichedChats,
    isLoading,
    isError,
    newChatSheetRef,
    onRefresh: refetch,
    onOpenChat,
    onDeleteChat,
    onOpenNewChatPicker,
  };
}
