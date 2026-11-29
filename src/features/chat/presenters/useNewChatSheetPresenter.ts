// src/features/chat/presenters/useNewChatSheetPresenter.ts
// Headless presenter for the temporary blurred New Chat agent-picker sheet (lazy draft navigation).

import { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'expo-router';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useAgentsList } from '../../agents/hooks/useAgentsList';
import type { AgentResponse } from '../../agents/schemas/agents.schemas';
import { CHAT_UX } from '../../../shared/constants/constants';
import { triggerLightHaptic } from '../../../shared/utils/haptics.utils';

export function useNewChatSheetPresenter(
  sheetRef: React.RefObject<BottomSheetModal | null>,
  onPickAgentProp?: (agent: AgentResponse) => void,
) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { agents, isLoading } = useAgentsList();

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

  const onSelectAgent = useCallback(
    (agent: AgentResponse) => {
      triggerLightHaptic();
      setSearchQuery('');
      sheetRef.current?.dismiss();
      if (onPickAgentProp) {
        onPickAgentProp(agent);
        return;
      }
      router.push({
        pathname: '/chat/[chatId]',
        params: { chatId: CHAT_UX.DRAFT_CHAT_ID, agentId: agent.id },
      });
    },
    [sheetRef, onPickAgentProp, router],
  );

  const onCreateAgent = useCallback(() => {
    triggerLightHaptic();
    setSearchQuery('');
    sheetRef.current?.dismiss();
    router.push('/modal/agent-form');
  }, [sheetRef, router]);

  return {
    agents: filteredAgents,
    searchQuery,
    isLoading,
    onSearchChange: setSearchQuery,
    onSelectAgent,
    onCreateAgent,
  };
}
