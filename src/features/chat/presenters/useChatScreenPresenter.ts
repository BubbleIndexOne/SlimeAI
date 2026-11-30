// src/features/chat/presenters/useChatScreenPresenter.ts
// Headless presenter for Chat (lazy /chat/new draft canvas + blurred in-chat sheets).

import { useState, useRef, useMemo, useCallback, useEffect, type ComponentRef } from 'react';
import { Alert, type View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { FlashListRef } from '@shopify/flash-list';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useChatSession, useAddMessagesMutation } from '../hooks/useChatSession';
import { useSseStream } from '../hooks/useSseStream';
import { useChatStatusMessages } from '../hooks/useChatStatusMessages';
import { agentsApi } from '../../agents/api/agents.api';
import { AgentResponseSchema, type AgentResponse } from '../../agents/schemas/agents.schemas';
import { chatsApi } from '../api/chats.api';
import { useCredentialsList } from '../../credentials/hooks/useCredentialsList';
import type { CredentialProvider } from '../../credentials/schemas/credentials.schemas';
import type { ChatDisplayMessage } from '../schemas/chats.schemas';
import { buildLlmRequestSpec, normalizeProxyProvider, type LlmProxyProvider } from '../utils/sseParser.utils';
import {
  attachTurnError,
  buildEmptyChatDetail,
  buildInitialChatTitle,
  buildLocalUserTurn,
  buildStreamingAssistantTurn,
  extractCreatedChatId,
  formatChatErrorDetail,
} from '../utils/chatHelpers.utils';
import { QUERY_KEYS, CHAT_SCROLL, CHAT_UX } from '../../../shared/constants/constants';
import { triggerLightHaptic, triggerMediumHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export function useChatScreenPresenter() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { chatId = '', agentId = '' } = useLocalSearchParams<{ chatId: string; agentId?: string }>();
  const listRef = useRef<FlashListRef<ChatDisplayMessage>>(null);
  const composerBlurTargetRef = useRef<ComponentRef<typeof View> | null>(null);
  const apiKeySheetRef = useRef<BottomSheetModal>(null);
  const agentPickerSheetRef = useRef<BottomSheetModal>(null);

  const [resolvedChatId, setResolvedChatId] = useState(chatId === CHAT_UX.DRAFT_CHAT_ID ? '' : chatId);
  const [draftAgentId, setDraftAgentId] = useState(agentId);
  const [draft, setDraft] = useState('');
  const [isScrolledUp, setIsScrolledUp] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [localTurns, setLocalTurns] = useState<ChatDisplayMessage[]>([]);
  const [missingProvider, setMissingProvider] = useState<CredentialProvider | null>(null);
  const [activeKeyProvider, setActiveKeyProvider] = useState<CredentialProvider | null>(null);

  useEffect(() => {
    const normalized = chatId === CHAT_UX.DRAFT_CHAT_ID ? '' : chatId;
    if (normalized) setResolvedChatId(normalized);
  }, [chatId]);

  useEffect(() => {
    if (agentId) setDraftAgentId(agentId);
  }, [agentId]);

  const { chat, messages, isLoading, isError, refetch } = useChatSession(resolvedChatId);
  const addMessagesMutation = useAddMessagesMutation(resolvedChatId);
  const { isStreaming, streamingText, streamError, clearStreamError, startStream, stopStream } = useSseStream();
  const { credentials } = useCredentialsList();

  const isDraftMode = !resolvedChatId;
  const isWaitingForReply = isSending || (isStreaming && streamingText.length === 0);
  const statusMessage = useChatStatusMessages(isWaitingForReply);
  const resolvedAgentId = chat?.agent_id ?? draftAgentId;

  const { data: agent } = useQuery({
    queryKey: QUERY_KEYS.AGENT_DETAIL(resolvedAgentId),
    queryFn: async () => AgentResponseSchema.parse(await agentsApi.getAgent(resolvedAgentId)),
    enabled: Boolean(resolvedAgentId),
    staleTime: 1000 * 60,
  });

  const proxyProvider: LlmProxyProvider | null = agent ? normalizeProxyProvider(agent.model_provider) : null;
  const hasProviderKey = useMemo(
    () => !proxyProvider || credentials.some((c) => c.provider === proxyProvider),
    [proxyProvider, credentials],
  );

  const invertedMessages = useMemo<ChatDisplayMessage[]>(() => {
    const reversed = [...messages, ...localTurns].reverse();
    if (!isWaitingForReply && !isStreaming) return reversed;
    return [buildStreamingAssistantTurn(resolvedChatId, streamingText, statusMessage), ...reversed];
  }, [messages, localTurns, isWaitingForReply, isStreaming, streamingText, statusMessage, resolvedChatId]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIsScrolledUp(event.nativeEvent.contentOffset.y > CHAT_SCROLL.SCROLL_UP_THRESHOLD_PX);
  }, []);

  const onJumpToBottom = useCallback(() => {
    triggerLightHaptic();
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
    setIsScrolledUp(false);
  }, []);

  const onOpenKeySetup = useCallback(() => {
    const target = (missingProvider ?? proxyProvider) as CredentialProvider | null;
    if (!target) return;
    triggerLightHaptic();
    setActiveKeyProvider(target);
    apiKeySheetRef.current?.present();
  }, [missingProvider, proxyProvider]);

  const onCloseKeySheet = useCallback(() => {
    apiKeySheetRef.current?.dismiss();
    setActiveKeyProvider(null);
  }, []);

  const onOpenAgentSwitch = useCallback(() => {
    if (!isDraftMode) return;
    triggerLightHaptic();
    agentPickerSheetRef.current?.present();
  }, [isDraftMode]);

  const onSelectDraftAgent = useCallback((picked: AgentResponse) => {
    setDraftAgentId(picked.id);
    router.setParams({ agentId: picked.id });
  }, [router]);

  const onStopStreaming = useCallback(async () => {
    triggerMediumHaptic();
    setIsSending(false);
    const partial = stopStream();
    if (partial.trim() && resolvedChatId) {
      await addMessagesMutation.mutateAsync([{ role: 'assistant', content: partial, targetChatId: resolvedChatId }]);
    }
  }, [stopStream, addMessagesMutation, resolvedChatId]);

  const sendMessageText = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming || isSending) return;

    const localTurn = buildLocalUserTurn(resolvedChatId, trimmed);
    triggerLightHaptic();
    clearStreamError();
    setIsSending(true);
    setLocalTurns((prev) => [...prev, localTurn]);

    let activeChatId = resolvedChatId;
    try {
      if (!activeChatId) {
        if (!resolvedAgentId) throw new Error('Select an agent before sending a message.');
        const initialTitle = buildInitialChatTitle(trimmed);
        const created = await chatsApi.createChat({ agent_id: resolvedAgentId, title: initialTitle });
        activeChatId = extractCreatedChatId(created);
        if (!activeChatId) throw new Error('Chat creation did not return an ID.');
        setResolvedChatId(activeChatId);
        queryClient.setQueryData(QUERY_KEYS.CHAT_DETAIL(activeChatId), buildEmptyChatDetail(activeChatId, resolvedAgentId, initialTitle));
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CHATS_LIST, refetchType: 'all' });
        router.setParams({ chatId: activeChatId });
      }
      await addMessagesMutation.mutateAsync([{ role: 'user', content: trimmed, targetChatId: activeChatId }]);
      setLocalTurns((prev) => prev.filter((item) => item.id !== localTurn.id));
    } catch (err) {
      triggerErrorHaptic();
      setIsSending(false);
      const detail = formatChatErrorDetail(err, activeChatId);
      setLocalTurns((prev) => prev.map((item) => (item.id === localTurn.id ? attachTurnError(item, CHAT_UX.SEND_ERROR_HEADING, detail) : item)));
      return;
    }

    setIsSending(false);
    if (!agent || !proxyProvider) return;
    if (!hasProviderKey) {
      setMissingProvider(proxyProvider);
      return;
    }

    const spec = buildLlmRequestSpec(proxyProvider, agent.model_id, agent.system_prompt, [...messages, { role: 'user', content: trimmed }]);
    const persistedChatId = activeChatId;

    await startStream({
      path: spec.path,
      body: spec.body,
      provider: proxyProvider,
      onFinish: async (finalText) => {
        if (finalText.trim()) {
          await addMessagesMutation.mutateAsync([{ role: 'assistant', content: finalText, targetChatId: persistedChatId }]);
        }
      },
      onMissingKey: (provider) => setMissingProvider(provider),
      onStreamError: (error, partialText) => {
        triggerErrorHaptic();
        const detail = formatChatErrorDetail(error, persistedChatId);
        const errTurn = attachTurnError(buildLocalUserTurn(persistedChatId, partialText || ''), CHAT_UX.STREAM_ERROR_HEADING, detail);
        setLocalTurns((prev) => [...prev, { ...errTurn, id: `local-stream-err-${Date.now()}`, role: 'assistant' }]);
      },
    });
  }, [isStreaming, isSending, resolvedChatId, resolvedAgentId, queryClient, router, clearStreamError, addMessagesMutation, agent, proxyProvider, hasProviderKey, messages, startStream]);

  const onSend = useCallback(async () => {
    const text = draft.trim();
    if (!text || isStreaming || isSending) return;
    setDraft('');
    await sendMessageText(text);
  }, [draft, isStreaming, isSending, sendMessageText]);

  const onSelectStarter = useCallback((prompt: string) => {
    void sendMessageText(prompt);
  }, [sendMessageText]);

  const onPressMessageError = useCallback((message: ChatDisplayMessage) => {
    triggerLightHaptic();
    const heading = message.error_heading ?? CHAT_UX.SEND_ERROR_HEADING;
    const detail = message.error_detail ?? message.error ?? 'Unknown error';
    const buttons = message.role === 'user'
      ? [
          { text: 'Dismiss', style: 'cancel' as const },
          {
            text: 'Retry',
            onPress: () => {
              setLocalTurns((prev) => prev.filter((item) => item.id !== message.id));
              void sendMessageText(message.content);
            },
          },
        ]
      : [{ text: 'OK', style: 'cancel' as const }];
    Alert.alert(heading, detail, buttons);
  }, [sendMessageText]);

  const onBack = useCallback(() => {
    router.back();
  }, [router]);

  return {
    chat,
    agent,
    messages: invertedMessages,
    draft,
    isDraftMode,
    isLoading: !isDraftMode && isLoading,
    isError: !isDraftMode && isError,
    isStreaming: isStreaming || isSending,
    streamError,
    isScrolledUp,
    listRef,
    composerBlurTargetRef,
    apiKeySheetRef,
    agentPickerSheetRef,
    activeKeyProvider,
    missingProvider: missingProvider ?? (!hasProviderKey ? proxyProvider : null),
    canSend: draft.trim().length > 0 && !isStreaming && !isSending,
    onBack,
    onDraftChange: setDraft,
    onSend,
    onSelectStarter,
    onStopStreaming,
    onScroll,
    onJumpToBottom,
    onOpenKeySetup,
    onCloseKeySheet,
    onOpenAgentSwitch,
    onSelectDraftAgent,
    onPressMessageError,
    onRetryLoad: refetch,
  };
}
