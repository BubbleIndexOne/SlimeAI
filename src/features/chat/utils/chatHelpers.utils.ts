// src/features/chat/utils/chatHelpers.utils.ts
// Pure helpers for chat creation normalization, instant cache seeding, and error formatting.

import { API, CHAT_UX } from '../../../shared/constants/constants';
import { DEFAULT_NEW_CHAT_TITLE } from '../../../shared/constants/models.constants';
import { ApiError } from '../../../shared/domain/ApiError';
import type { ChatDisplayMessage, ChatSessionDetail } from '../schemas/chats.schemas';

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

export function buildStreamingAssistantTurn(
  chatId: string,
  content: string,
  statusLabel: string,
): ChatDisplayMessage {
  return {
    id: 'streaming-assistant-turn',
    chat_id: chatId,
    role: 'assistant',
    content,
    status_label: statusLabel,
    tool_calls: [],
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

export function formatChatErrorDetail(err: unknown, chatId: string): string {
  const endpoint = chatId
    ? `${API.BASE_URL}/chats/${chatId}/messages`
    : `${API.BASE_URL}/chats`;

  if (err instanceof ApiError) {
    return [
      `HTTP Status: ${err.statusCode}`,
      `Reason: ${err.message}`,
      `Endpoint: ${endpoint}`,
    ].join('\n');
  }

  const rawMsg = err instanceof Error ? err.message : 'Unknown error';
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
