// src/features/chat/presenters/useNewChatModalPresenter.ts
// Headless presenter for the full-screen searchable New Chat agent picker modal.

import { useState, useMemo, useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useAgentsList } from '../../agents/hooks/useAgentsList';
import { useChatsList } from '../hooks/useChatsList';
import { chatsApi } from '../api/chats.api';
import type { AgentResponse } from '../../agents/schemas/agents.schemas';
import { buildEmptyChatDetail, extractCreatedChatId } from '../utils/chatHelpers.utils';
import { QUERY_KEYS } from '../../../shared/constants/constants';
import { DEFAULT_NEW_CHAT_TITLE } from '../../../shared/constants/models.constants';
import {
  triggerLightHaptic,
  triggerMediumHaptic,
  triggerSuccessHaptic,
} from '../../../shared/utils/haptics.utils';

export function useNewChatModalPresenter() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [creatingForAgentId, setCreatingForAgentId] = useState<string | null>(null);

  const { agents, isLoading } = useAgentsList();
  const { chats } = useChatsList();

  const filteredAgents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return agents;
    return agents.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.model_id.toLowerCase().includes(q),
    );
  }, [agents, searchQuery]);

  const onCreateAgent = useCallback(() => {
    triggerLightHaptic();
    router.replace('/modal/agent-form');
  }, [router]);

  const onSelectAgent = useCallback(
    async (agent: AgentResponse) => {
      if (creatingForAgentId) return;
      triggerMediumHaptic();
      setCreatingForAgentId(agent.id);

      try {
        const emptyExisting = chats.find(
          (c) => c.agent_id === agent.id && !c.is_archived && c.message_count === 0,
        );
        if (emptyExisting) {
          router.replace({
            pathname: '/chat/[chatId]',
            params: { chatId: emptyExisting.id, agentId: agent.id },
          });
          return;
        }

        const created = await chatsApi.createChat({
          agent_id: agent.id,
          title: DEFAULT_NEW_CHAT_TITLE,
        });
        const newChatId = extractCreatedChatId(created);
        queryClient.setQueryData(
          QUERY_KEYS.CHAT_DETAIL(newChatId),
          buildEmptyChatDetail(newChatId, agent.id, DEFAULT_NEW_CHAT_TITLE),
        );
        await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHATS_LIST, refetchType: 'all' });
        triggerSuccessHaptic();
        router.replace({
          pathname: '/chat/[chatId]',
          params: { chatId: newChatId, agentId: agent.id },
        });
      } catch {
        Alert.alert('Error', 'Unable to start conversation.');
      } finally {
        setCreatingForAgentId(null);
      }
    },
    [creatingForAgentId, chats, router, queryClient],
  );

  return {
    agents: filteredAgents,
    searchQuery,
    isLoading,
    creatingForAgentId,
    onSearchChange: setSearchQuery,
    onSelectAgent,
    onCreateAgent,
  };
}
