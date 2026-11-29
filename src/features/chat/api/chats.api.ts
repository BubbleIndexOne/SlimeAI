// src/features/chat/api/chats.api.ts
// Raw API calls for /chats/* endpoints.

import { httpClient } from '../../../shared/api/HttpClient';
import type {
  AddMessagesResponse,
  ChatSessionDetail,
  ChatsListResponse,
  CreateChatRequest,
} from '../schemas/chats.schemas';
import { PAGINATION } from '../../../shared/constants/constants';

interface AddMessageBody {
  messages: Array<{
    id?: string;
    role: 'user' | 'assistant' | 'system';
    content?: string;
    tool_calls?: unknown[];
    error?: string | null;
    created_at?: string;
  }>;
}

export const chatsApi = {
  listChats(params?: {
    agent_id?: string;
    include_archived?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<ChatsListResponse> {
    const qs = new URLSearchParams();
    if (params?.agent_id) qs.set('agent_id', params.agent_id);
    if (params?.include_archived) qs.set('include_archived', 'true');
    qs.set('limit', String(params?.limit ?? PAGINATION.CHAT_SESSION_LIMIT));
    qs.set('offset', String(params?.offset ?? 0));
    return httpClient.get(`/chats?${qs.toString()}`);
  },

  getChat(id: string, params?: { limit?: number; before?: string }): Promise<ChatSessionDetail> {
    const qs = new URLSearchParams();
    qs.set('limit', String(params?.limit ?? PAGINATION.CHAT_MESSAGE_LIMIT));
    if (params?.before) qs.set('before', params.before);
    return httpClient.get(`/chats/${id}?${qs.toString()}`);
  },

  createChat(body: CreateChatRequest): Promise<{ id: string; [key: string]: unknown }> {
    return httpClient.post('/chats', body);
  },

  updateChat(id: string, body: { title?: string; is_archived?: boolean }): Promise<unknown> {
    return httpClient.patch(`/chats/${id}`, body);
  },

  deleteChat(id: string): Promise<unknown> {
    return httpClient.delete(`/chats/${id}`);
  },

  addMessages(id: string, body: AddMessageBody): Promise<AddMessagesResponse> {
    return httpClient.post(`/chats/${id}/messages`, body);
  },

  deleteMessage(chatId: string, messageId: string): Promise<unknown> {
    return httpClient.delete(`/chats/${chatId}/messages/${messageId}`);
  },
} as const;
