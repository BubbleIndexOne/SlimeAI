// src/features/chat/utils/chatHelpers.utils.ts
// Pure helpers for chat creation normalization, instant cache seeding, and error formatting.

import { API, CHAT_UX } from '../../../shared/constants/constants';
import { DEFAULT_NEW_CHAT_TITLE } from '../../../shared/constants/models.constants';
import { ApiError } from '../../../shared/domain/ApiError';
import { buildLlmRequestSpec, type LlmProxyProvider } from './sseParser.utils';
import { directProviderClient } from '../../credentials/services/DirectProviderClient';
import type { ResolvedCredential } from '../../credentials/services/CredentialResolver';
import type { ChatMessage, ChatDisplayMessage, ChatSessionDetail, ChatToolCall } from '../schemas/chats.schemas';

export function buildLocalUserTurn(chatId: string, content: string): ChatDisplayMessage {
  return {
    id: `local-user-${Date.now()}`,
    chat_id: chatId,
    role: 'user',
    content,
    tool_calls: [],
    error: null,
    is_pending: true,
    created_at: new Date().toISOString(),
  };
}

export function attachTurnError(
  turn: ChatDisplayMessage,
  heading: string,
  detail: string,
): ChatDisplayMessage {
  return {
    ...turn,
    is_pending: false,
    error: detail,
    error_heading: heading,
    error_detail: detail,
  };
}

export function buildAssistantErrorTurn(
  chatId: string,
  partialText: string,
  heading: string,
  detail: string,
): ChatDisplayMessage {
  return {
    ...attachTurnError(buildLocalUserTurn(chatId, partialText), heading, detail),
    id: `local-err-${Date.now()}`,
    role: 'assistant',
  };
}

export function buildStreamingAssistantTurn(
  chatId: string,
  content: string,
  statusLabel: string,
  toolCalls: ChatToolCall[] = [],
): ChatDisplayMessage {
  return {
    id: 'streaming-assistant-turn',
    chat_id: chatId,
    role: 'assistant',
    content,
    status_label: statusLabel,
    tool_calls: toolCalls,
    error: null,
    created_at: new Date().toISOString(),
  };
}

export function buildInitialChatTitle(promptText: string): string {
  const cleaned = promptText.trim().replace(/\s+/g, ' ');
  if (!cleaned) return DEFAULT_NEW_CHAT_TITLE;
  return cleaned.length > 48 ? `${cleaned.slice(0, 45).trimEnd()}...` : cleaned;
}

export function extractCreatedChatId(created: Record<string, unknown>): string {
  if (typeof created.id === 'string' && created.id.length > 0) return created.id;
  const chatObj = created.chat as Record<string, unknown> | undefined;
  if (chatObj && typeof chatObj.id === 'string') return chatObj.id;
  const dataObj = created.data as Record<string, unknown> | undefined;
  if (dataObj && typeof dataObj.id === 'string') return dataObj.id;
  return '';
}

export function buildEmptyChatDetail(
  chatId: string,
  agentId: string,
  title: string,
): ChatSessionDetail {
  const now = new Date().toISOString();
  return {
    id: chatId,
    agent_id: agentId,
    title,
    message_count: 0,
    is_archived: false,
    created_at: now,
    updated_at: now,
    messages: [],
  };
}

export function redactSecrets(text: string): string {
  return text
    .replace(/sk-ant-[A-Za-z0-9_-]{8,}/g, 'sk-ant-••••')
    .replace(/sk-[A-Za-z0-9_-]{8,}/g, 'sk-••••')
    .replace(/AIza[A-Za-z0-9_-]{8,}/g, 'AIza••••');
}

export function formatChatErrorDetail(err: unknown, chatId: string): string {
  const endpoint = chatId
    ? `${API.BASE_URL}/chats/${chatId}/messages`
    : `${API.BASE_URL}/chats`;

  if (err instanceof ApiError) {
    return [
      `HTTP Status: ${err.statusCode}`,
      `Reason: ${redactSecrets(err.message)}`,
      `Endpoint: ${endpoint}`,
    ].join('\n');
  }

  const rawMsg = redactSecrets(err instanceof Error ? err.message : 'Unknown error');
  const isNetworkFailure =
    rawMsg.toLowerCase().includes('network') ||
    rawMsg.toLowerCase().includes('fetch') ||
    rawMsg.toLowerCase().includes('connect');

  return [
    `Reason: ${rawMsg}`,
    `Endpoint: ${endpoint}`,
    ...(isNetworkFailure ? ['', CHAT_UX.NO_BACKEND_HINT] : []),
  ].join('\n');
}

export function buildStreamTransport(
  resolvedCred: Exclude<ResolvedCredential, { status: 'missing' }>,
  provider: LlmProxyProvider,
  modelId: string,
  systemPrompt: string,
  history: ReadonlyArray<Pick<ChatMessage, 'role' | 'content'>>,
  modelParams?: Record<string, unknown>,
) {
  if (resolvedCred.mode === 'session' || resolvedCred.mode === 'device') {
    const direct = directProviderClient.buildDirectStreamTarget(
      provider,
      modelId,
      systemPrompt,
      history,
      resolvedCred.apiKey,
      modelParams,
    );
    return { directUrl: direct.url, directHeaders: direct.headers, body: direct.body };
  }
  const spec = buildLlmRequestSpec(provider, modelId, systemPrompt, history, modelParams);
  return { path: spec.path, body: spec.body };
}
