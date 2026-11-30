// src/features/agents/presenters/useAgentsScreenPresenter.ts
// Headless presenter for My Agents screen: search, info sheet, create/edit/publish navigation, start chat, duplicate, delete.

import { useState, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useAgentsList } from '../hooks/useAgentsList';
import { useCreateAgentMutation, useDeleteAgentMutation } from '../hooks/useAgentMutations';
import type { AgentResponse } from '../schemas/agents.schemas';
import { useRefreshOnFocus } from '../../../shared/hooks/useRefreshOnFocus';
import { CHAT_UX } from '../../../shared/constants/constants';
import { triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic } from '../../../shared/utils/haptics.utils';

export function useAgentsScreenPresenter() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<AgentResponse | null>(null);
  const infoSheetRef = useRef<BottomSheetModal>(null);

  const { agents, isLoading, isError, refetch } = useAgentsList({
    search: searchQuery.trim() || undefined,
  });

  useRefreshOnFocus(refetch);

  const createAgentMutation = useCreateAgentMutation();
  const deleteAgentMutation = useDeleteAgentMutation();

  const onOpenInfo = useCallback((agent: AgentResponse) => {
    triggerLightHaptic();
    setSelectedAgent(agent);
    infoSheetRef.current?.present();
  }, []);

  const onCloseInfo = useCallback(() => {
    infoSheetRef.current?.dismiss();
  }, []);

  const onOpenCreate = useCallback(() => {
    triggerLightHaptic();
    router.push('/modal/agent-form');
  }, [router]);

  const onOpenEdit = useCallback((agent: AgentResponse) => {
    triggerLightHaptic();
    infoSheetRef.current?.dismiss();
    router.push({ pathname: '/modal/agent-form', params: { agentId: agent.id } });
  }, [router]);

  const onStartChat = useCallback((agent: AgentResponse) => {
    triggerMediumHaptic();
    infoSheetRef.current?.dismiss();
    router.push({
      pathname: '/chat/[chatId]',
      params: { chatId: CHAT_UX.DRAFT_CHAT_ID, agentId: agent.id },
    });
  }, [router]);

  const onDuplicateAgent = useCallback(async (agent: AgentResponse) => {
    triggerLightHaptic();
    infoSheetRef.current?.dismiss();
    try {
      await createAgentMutation.mutateAsync({
        name: `${agent.name} (Copy)`,
        description: agent.description,
        system_prompt: agent.system_prompt,
        model_provider: agent.model_provider as 'google' | 'openai' | 'anthropic' | 'deepseek',
        model_id: agent.model_id,
        model_params: agent.model_params,
        avatar: agent.avatar,
        attached_connectors: agent.attached_connectors,
      });
      triggerSuccessHaptic();
    } catch {
      Alert.alert('Duplicate failed', 'Could not duplicate this agent.');
    }
  }, [createAgentMutation]);

  const onDeleteAgent = useCallback((agent: AgentResponse) => {
    Alert.alert(
      'Delete Agent',
      `Remove "${agent.name}" from your agents?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            infoSheetRef.current?.dismiss();
            await deleteAgentMutation.mutateAsync({ id: agent.id });
            triggerSuccessHaptic();
          },
        },
      ],
    );
  }, [deleteAgentMutation]);

  const onOpenPublish = useCallback((agent: AgentResponse) => {
    triggerLightHaptic();
    infoSheetRef.current?.dismiss();
    router.push({ pathname: '/modal/publish-agent', params: { agentId: agent.id } });
  }, [router]);

  return {
    agents,
    isLoading,
    isError,
    searchQuery,
    selectedAgent,
    infoSheetRef,
    onSearchChange: setSearchQuery,
    onRefresh: refetch,
    onOpenInfo,
    onCloseInfo,
    onOpenCreate,
    onOpenEdit,
    onOpenPublish,
    onStartChat,
    onDuplicateAgent,
    onDeleteAgent,
  };
}
