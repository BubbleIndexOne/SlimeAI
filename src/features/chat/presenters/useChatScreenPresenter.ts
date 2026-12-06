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
import { useLocalCredentials } from '../../credentials/hooks/useLocalCredentials';
import { credentialResolver } from '../../credentials/services/CredentialResolver';
import { sessionKeyStore } from '../../credentials/services/SessionKeyStore';
import type { CredentialProvider } from '../../credentials/schemas/credentials.schemas';
import type { ChatDisplayMessage } from '../schemas/chats.schemas';
import { normalizeProxyProvider, type LlmProxyProvider } from '../utils/sseParser.utils';
import {
  attachTurnError, buildAssistantErrorTurn, buildEmptyChatDetail, buildInitialChatTitle,
  buildLocalUserTurn, buildStreamTransport, buildStreamingAssistantTurn, extractCreatedChatId,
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
  const [rejectedProvider, setRejectedProvider] = useState<CredentialProvider | null>(null);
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
  const { isStreaming, streamingText, streamingToolCalls, streamError, clearStreamError, startStream, stopStream } = useSseStream();
  const { credentials } = useCredentialsList();
  const { hasSessionKey, getDeviceMeta, hasNeedsAttention } = useLocalCredentials();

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
  const hasProviderKey = useMemo(() => {
    if (!proxyProvider) return true;
    void hasSessionKey(proxyProvider);
    void getDeviceMeta(proxyProvider);
    return credentialResolver.hasAnyCredential(proxyProvider, credentials);
  }, [proxyProvider, credentials, hasSessionKey, getDeviceMeta]);
  const providerNeedsAttention = proxyProvider ? hasNeedsAttention(proxyProvider) : false;

  const invertedMessages = useMemo<ChatDisplayMessage[]>(() => {
    const reversed = [...messages, ...localTurns].reverse();
    if (!isWaitingForReply && !isStreaming) return reversed;
    return [buildStreamingAssistantTurn(resolvedChatId, streamingText, statusMessage, streamingToolCalls), ...reversed];
  }, [messages, localTurns, isWaitingForReply, isStreaming, streamingText, statusMessage, streamingToolCalls, resolvedChatId]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIsScrolledUp(event.nativeEvent.contentOffset.y > CHAT_SCROLL.SCROLL_UP_THRESHOLD_PX);
  }, []);

  const onJumpToBottom = useCallback(() => {
    triggerLightHaptic();
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
    setIsScrolledUp(false);
  }, []);

  const onOpenKeySetup = useCallback(() => {
    const target = (rejectedProvider ?? missingProvider ?? proxyProvider) as CredentialProvider | null;
    if (!target) return;
    triggerLightHaptic();
    setActiveKeyProvider(target);
    requestAnimationFrame(() => {
      apiKeySheetRef.current?.present();
    });
  }, [rejectedProvider, missingProvider, proxyProvider]);

  const onCloseKeySheet = useCallback(() => apiKeySheetRef.current?.dismiss(), []);
  const onDismissKeySheet = useCallback(() => setActiveKeyProvider(null), []);
  const onBack = useCallback(() => router.back(), [router]);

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
    if (!agent) return;
    if (!proxyProvider) {
      triggerErrorHaptic();
      const msg = `Provider "${agent.model_provider}" is not registered. Add it in Settings → Add Custom Provider.`;
      setLocalTurns((p) => [...p, buildAssistantErrorTurn(activeChatId, '', CHAT_UX.STREAM_ERROR_HEADING, msg)]);
      return;
    }
    const resolvedCred = await credentialResolver.resolveForExecution(proxyProvider, credentials);
    if (resolvedCred.status === 'missing') {
      setMissingProvider(proxyProvider);
      return;
    }

    const historyInput = [...messages, { role: 'user' as const, content: trimmed }];
    const persistedChatId = activeChatId;
    const transport = buildStreamTransport(
      resolvedCred, proxyProvider, agent.model_id, agent.system_prompt, historyInput, agent.model_params,
    );

    setMissingProvider(null);
    setRejectedProvider(null);

    await startStream({
      ...transport,
      provider: proxyProvider,
      attachedTools: agent.attached_tools,
      onFinish: async (finalText, toolCalls) => {
        if (finalText.trim() || toolCalls.length > 0) {
          await addMessagesMutation.mutateAsync([
            { role: 'assistant', content: finalText, tool_calls: toolCalls, targetChatId: persistedChatId },
          ]);
        }
      },
      onMissingKey: (provider) => setMissingProvider(provider),
      onRejectedKey: (provider) => {
        triggerErrorHaptic();
        sessionKeyStore.markNeedsAttention(provider);
        setRejectedProvider(provider);
      },
      onStreamError: (error, partialText) => {
        triggerErrorHaptic();
        const detail = formatChatErrorDetail(error, persistedChatId);
        setLocalTurns((p) => [...p, buildAssistantErrorTurn(persistedChatId, partialText || '', CHAT_UX.STREAM_ERROR_HEADING, detail)]);
      },
    });
  }, [isStreaming, isSending, resolvedChatId, resolvedAgentId, queryClient, router, clearStreamError, addMessagesMutation, agent, proxyProvider, credentials, messages, startStream]);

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
    missingProvider:
      rejectedProvider || providerNeedsAttention
        ? null
        : (missingProvider ?? (!hasProviderKey ? proxyProvider : null)),
    rejectedProvider: rejectedProvider ?? (providerNeedsAttention ? proxyProvider : null),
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
    onDismissKeySheet,
    onOpenAgentSwitch,
    onSelectDraftAgent,
    onPressMessageError,
    onRetryLoad: refetch,
  };
}
