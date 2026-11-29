// src/features/chat/schemas/chats.schemas.ts
// Zod schemas for /chats/* endpoints — matches OpenAPI 3.1.0.

import { z } from 'zod';

export const ChatToolCallSchema = z.object({
  id: z.string(),
  tool_id: z.string(),
  tool_name: z.string(),
  input: z.record(z.string(), z.unknown()),
  output: z.unknown().optional(),
  error: z.string().nullable().optional(),
  duration_ms: z.number().optional(),
  status: z.enum(['running', 'completed', 'failed', 'unavailable']),
});

export const ChatMessageSchema = z.object({
  id: z.string(),
  chat_id: z.string(),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  tool_calls: z.array(ChatToolCallSchema).optional().default([]),
  error: z.string().nullable().optional(),
  created_at: z.string(),
});

export const ChatSessionSummarySchema = z.object({
  id: z.string().uuid(),
  agent_id: z.string().uuid(),
  title: z.string(),
  message_count: z.number(),
  last_message_preview: z.string().nullable().optional(),
  is_archived: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const ChatSessionDetailSchema = ChatSessionSummarySchema.extend({
  messages: z.array(ChatMessageSchema),
});

export const ChatsListResponseSchema = z.object({
  success: z.boolean(),
  chats: z.array(ChatSessionSummarySchema),
  total: z.number(),
});

export const CreateChatRequestSchema = z.object({
  agent_id: z.string().uuid(),
  title: z.string().max(200).optional(),
});

export const AddMessagesResponseSchema = z.object({
  success: z.boolean(),
  count: z.number(),
  messages: z.array(ChatMessageSchema),
});

export type ChatToolCall = z.infer<typeof ChatToolCallSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type ChatSessionSummary = z.infer<typeof ChatSessionSummarySchema>;
export type ChatSessionDetail = z.infer<typeof ChatSessionDetailSchema>;
export type ChatsListResponse = z.infer<typeof ChatsListResponseSchema>;
export type CreateChatRequest = z.infer<typeof CreateChatRequestSchema>;
export type AddMessagesResponse = z.infer<typeof AddMessagesResponseSchema>;

export interface ChatDisplayMessage extends ChatMessage {
  status_label?: string;
  error_heading?: string | null;
  error_detail?: string | null;
  is_pending?: boolean;
}
