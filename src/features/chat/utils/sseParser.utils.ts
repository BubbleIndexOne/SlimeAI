// src/features/chat/utils/sseParser.utils.ts
// Pure utilities: build provider-specific LLM proxy payloads and parse SSE text deltas.

import type { ChatMessage } from '../schemas/chats.schemas';

export type LlmProxyProvider = 'anthropic' | 'openai' | 'google';

export interface LlmRequestSpec {
  path: string;
  body: Record<string, unknown>;
}

const DEFAULT_ANTHROPIC_MAX_TOKENS = 4096;

export function normalizeProxyProvider(provider: string): LlmProxyProvider | null {
  if (provider === 'anthropic' || provider === 'openai' || provider === 'google') {
    return provider;
  }
  return null;
}

export function buildLlmRequestSpec(
  provider: LlmProxyProvider,
  modelId: string,
  systemPrompt: string,
  history: ReadonlyArray<Pick<ChatMessage, 'role' | 'content'>>,
): LlmRequestSpec {
  const conversation = history.filter((m) => m.role === 'user' || m.role === 'assistant');

  if (provider === 'anthropic') {
    return {
      path: '/llm/anthropic/v1/messages',
      body: {
        model: modelId,
        max_tokens: DEFAULT_ANTHROPIC_MAX_TOKENS,
        ...(systemPrompt ? { system: systemPrompt } : {}),
        messages: conversation.map((m) => ({ role: m.role, content: m.content })),
        stream: true,
      },
    };
  }

  if (provider === 'openai') {
    const messages = systemPrompt
      ? [{ role: 'system', content: systemPrompt }, ...conversation.map((m) => ({ role: m.role, content: m.content }))]
      : conversation.map((m) => ({ role: m.role, content: m.content }));

    return {
      path: '/llm/openai/v1/chat/completions',
      body: {
        model: modelId,
        messages,
        stream: true,
      },
    };
  }

  return {
    path: `/llm/google/v1beta/models/${modelId}:streamGenerateContent?alt=sse`,
    body: {
      ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
      contents: conversation.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    },
  };
}

export function extractSseTextDelta(provider: LlmProxyProvider, rawJson: string): string {
  if (!rawJson || rawJson === '[DONE]') return '';
  try {
    const data = JSON.parse(rawJson) as Record<string, unknown>;

    if (provider === 'anthropic') {
      const delta = data.delta as Record<string, unknown> | undefined;
      if (data.type === 'content_block_delta' && typeof delta?.text === 'string') {
        return delta.text;
      }
      return '';
    }

    if (provider === 'openai') {
      const choices = data.choices as Array<{ delta?: { content?: string } }> | undefined;
      return choices?.[0]?.delta?.content ?? '';
    }

    const candidates = data.candidates as Array<{
      content?: { parts?: Array<{ text?: string }> };
    }> | undefined;
    return candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  } catch {
    return '';
  }
}

export function parseSseLines(
  buffer: string,
  provider: LlmProxyProvider,
): { deltaText: string; remainder: string } {
  const lines = buffer.split('\n');
  const remainder = lines.pop() ?? '';
  let deltaText = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;
    const payload = trimmed.slice(5).trim();
    deltaText += extractSseTextDelta(provider, payload);
  }

  return { deltaText, remainder };
}
