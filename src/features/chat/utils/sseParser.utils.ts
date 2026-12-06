// src/features/chat/utils/sseParser.utils.ts
// Pure protocol-driven utilities: build LLM request payloads and parse SSE deltas, errors & tool calls.

import type { ChatMessage } from '../schemas/chats.schemas';
import {
  BUILTIN_PROVIDER_MAP,
  type ApiProtocol,
} from '../../../shared/constants/providers.config';
import { providerRegistry } from '../../credentials/services/ProviderRegistry';
import { extractToolCallDeltas, type ToolCallDelta } from './toolCallParser.utils';

export type LlmProxyProvider = string;

export interface LlmRequestSpec {
  path: string;
  body: Record<string, unknown>;
}

export interface ParsedSseEvent {
  deltaText: string;
  errorMessage: string | null;
  toolDeltas: ToolCallDelta[];
}

export interface ParsedSseChunk {
  deltaText: string;
  errorMessage: string | null;
  toolDeltas: ToolCallDelta[];
  remainder: string;
}

const DEFAULT_ANTHROPIC_MAX_TOKENS = 4096;

function resolveProtocol(providerOrProtocol: string): ApiProtocol {
  if (
    providerOrProtocol === 'openai-chat' ||
    providerOrProtocol === 'anthropic-messages' ||
    providerOrProtocol === 'google-gemini'
  ) {
    return providerOrProtocol;
  }
  const cfg = providerRegistry.getProvider(providerOrProtocol) ?? BUILTIN_PROVIDER_MAP[providerOrProtocol];
  return cfg?.protocol ?? 'openai-chat';
}

function readFiniteNum(params: Record<string, unknown> | undefined, key: string): number | undefined {
  const val = params?.[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : undefined;
}

export function normalizeProxyProvider(provider: string): LlmProxyProvider | null {
  const cfg = providerRegistry.getProvider(provider) ?? BUILTIN_PROVIDER_MAP[provider];
  return cfg ? cfg.id : null;
}

export function buildLlmRequestSpec(
  provider: LlmProxyProvider,
  modelId: string,
  systemPrompt: string,
  history: ReadonlyArray<Pick<ChatMessage, 'role' | 'content'>>,
  modelParams?: Record<string, unknown>,
): LlmRequestSpec {
  const cfg = providerRegistry.getProvider(provider) ?? BUILTIN_PROVIDER_MAP[provider];
  const protocol = resolveProtocol(provider);
  const conversation = history.filter((m) => m.role === 'user' || m.role === 'assistant');

  const temperature = readFiniteNum(modelParams, 'temperature');
  const topP = readFiniteNum(modelParams, 'top_p');
  const topK = readFiniteNum(modelParams, 'top_k');
  const maxTokens = readFiniteNum(modelParams, 'max_tokens');
  const presencePenalty = readFiniteNum(modelParams, 'presence_penalty');
  const frequencyPenalty = readFiniteNum(modelParams, 'frequency_penalty');

  if (protocol === 'anthropic-messages') {
    return {
      path: cfg?.proxyPath || `/llm/${provider}/v1/messages`,
      body: {
        model: modelId,
        max_tokens: maxTokens ?? DEFAULT_ANTHROPIC_MAX_TOKENS,
        ...(temperature !== undefined ? { temperature } : {}),
        ...(topP !== undefined ? { top_p: topP } : {}),
        ...(topK !== undefined ? { top_k: topK } : {}),
        ...(systemPrompt ? { system: systemPrompt } : {}),
        messages: conversation.map((m) => ({ role: m.role, content: m.content })),
        stream: true,
      },
    };
  }

  if (protocol === 'openai-chat') {
    const messages = systemPrompt
      ? [
          { role: 'system', content: systemPrompt },
          ...conversation.map((m) => ({ role: m.role, content: m.content })),
        ]
      : conversation.map((m) => ({ role: m.role, content: m.content }));

    return {
      path: cfg?.proxyPath || `/llm/${provider}/v1/chat/completions`,
      body: {
        model: modelId,
        messages,
        stream: true,
        ...(temperature !== undefined ? { temperature } : {}),
        ...(topP !== undefined ? { top_p: topP } : {}),
        ...(maxTokens !== undefined ? { max_tokens: maxTokens } : {}),
        ...(presencePenalty !== undefined ? { presence_penalty: presencePenalty } : {}),
        ...(frequencyPenalty !== undefined ? { frequency_penalty: frequencyPenalty } : {}),
      },
    };
  }

  const generationConfig: Record<string, number> = {};
  if (temperature !== undefined) generationConfig.temperature = temperature;
  if (topP !== undefined) generationConfig.topP = topP;
  if (topK !== undefined) generationConfig.topK = topK;
  if (maxTokens !== undefined) generationConfig.maxOutputTokens = maxTokens;

  const pathTemplate =
    cfg?.proxyPath || `/llm/${provider}/v1beta/models/{model}:streamGenerateContent?alt=sse`;
  return {
    path: pathTemplate.replace('{model}', encodeURIComponent(modelId)),
    body: {
      ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
      ...(Object.keys(generationConfig).length > 0 ? { generationConfig } : {}),
      contents: conversation.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    },
  };
}

export function extractSseEvent(providerOrProtocol: string, rawJson: string): ParsedSseEvent {
  if (!rawJson || rawJson === '[DONE]') {
    return { deltaText: '', errorMessage: null, toolDeltas: [] };
  }
  const protocol = resolveProtocol(providerOrProtocol);

  try {
    const data = JSON.parse(rawJson) as Record<string, unknown>;
    const toolDeltas = extractToolCallDeltas(protocol, data);

    const errObj = data.error as { message?: unknown; type?: unknown } | undefined;
    if (errObj) {
      const msg =
        typeof errObj.message === 'string' && errObj.message
          ? errObj.message
          : `Upstream ${protocol} stream error`;
      return { deltaText: '', errorMessage: msg, toolDeltas };
    }

    if (protocol === 'anthropic-messages') {
      if (data.type === 'error') {
        return { deltaText: '', errorMessage: 'Anthropic stream failed mid-response', toolDeltas };
      }
      const delta = data.delta as Record<string, unknown> | undefined;
      const text =
        data.type === 'content_block_delta' && typeof delta?.text === 'string' ? delta.text : '';
      return { deltaText: text, errorMessage: null, toolDeltas };
    }

    if (protocol === 'openai-chat') {
      const choices = data.choices as Array<{ delta?: { content?: string } }> | undefined;
      return {
        deltaText: choices?.[0]?.delta?.content ?? '',
        errorMessage: null,
        toolDeltas,
      };
    }

    const promptFeedback = data.promptFeedback as { blockReason?: string } | undefined;
    if (promptFeedback?.blockReason) {
      return {
        deltaText: '',
        errorMessage: `Response blocked by Gemini safety filter (${promptFeedback.blockReason})`,
        toolDeltas,
      };
    }

    const candidates = data.candidates as Array<{
      finishReason?: string;
      content?: { parts?: Array<{ text?: string }> };
    }> | undefined;
    const candidate = candidates?.[0];
    if (candidate?.finishReason === 'SAFETY' || candidate?.finishReason === 'RECITATION') {
      return {
        deltaText: '',
        errorMessage: `Generation stopped due to ${candidate.finishReason}`,
        toolDeltas,
      };
    }
    const text = candidate?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    return { deltaText: text, errorMessage: null, toolDeltas };
  } catch {
    return { deltaText: '', errorMessage: null, toolDeltas: [] };
  }
}

export function extractSseTextDelta(provider: LlmProxyProvider, rawJson: string): string {
  return extractSseEvent(provider, rawJson).deltaText;
}

export function parseSseLines(buffer: string, provider: LlmProxyProvider): ParsedSseChunk {
  const lines = buffer.split('\n');
  const remainder = lines.pop() ?? '';
  let deltaText = '';
  let errorMessage: string | null = null;
  const toolDeltas: ToolCallDelta[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;
    const payload = trimmed.slice(5).trim();
    const parsed = extractSseEvent(provider, payload);
    if (parsed.deltaText) deltaText += parsed.deltaText;
    if (parsed.toolDeltas.length > 0) toolDeltas.push(...parsed.toolDeltas);
    if (parsed.errorMessage && !errorMessage) errorMessage = parsed.errorMessage;
  }

  return { deltaText, errorMessage, toolDeltas, remainder };
}
