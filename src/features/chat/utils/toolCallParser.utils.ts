// src/features/chat/utils/toolCallParser.utils.ts
// Pure SSE tool-call delta extraction, accumulation, and Option A execution/fallback formatting.

import type { ApiProtocol } from '../../../shared/constants/providers.config';
import type { ChatToolCall } from '../schemas/chats.schemas';

export interface ToolCallDelta {
  index: number;
  id?: string;
  name?: string;
  partialArgsJson?: string;
  argsObject?: Record<string, unknown>;
}

export interface AccumulatedToolCall {
  index: number;
  id: string;
  name: string;
  argsJson: string;
  argsObject?: Record<string, unknown>;
}

export function extractToolCallDeltas(
  protocol: ApiProtocol,
  data: Record<string, unknown>,
): ToolCallDelta[] {
  if (protocol === 'anthropic-messages') {
    if (data.type === 'content_block_start') {
      const idx = typeof data.index === 'number' ? data.index : 0;
      const block = data.content_block as Record<string, unknown> | undefined;
      if (block?.type === 'tool_use') {
        const inputObj =
          block.input && typeof block.input === 'object' && Object.keys(block.input).length > 0
            ? (block.input as Record<string, unknown>)
            : undefined;
        return [
          {
            index: idx,
            id: typeof block.id === 'string' ? block.id : `tool-${idx}`,
            name: typeof block.name === 'string' ? block.name : 'tool',
            argsObject: inputObj,
          },
        ];
      }
      return [];
    }
    if (data.type === 'content_block_delta') {
      const idx = typeof data.index === 'number' ? data.index : 0;
      const delta = data.delta as Record<string, unknown> | undefined;
      if (delta?.type === 'input_json_delta' && typeof delta.partial_json === 'string') {
        return [{ index: idx, partialArgsJson: delta.partial_json }];
      }
    }
    return [];
  }

  if (protocol === 'openai-chat') {
    const choices = data.choices as Array<{
      delta?: {
        tool_calls?: Array<{
          index?: number;
          id?: string;
          function?: { name?: string; arguments?: string };
        }>;
      };
    }> | undefined;
    const calls = choices?.[0]?.delta?.tool_calls;
    if (!Array.isArray(calls)) return [];
    return calls.map((tc, i) => ({
      index: typeof tc.index === 'number' ? tc.index : i,
      id: typeof tc.id === 'string' ? tc.id : undefined,
      name: typeof tc.function?.name === 'string' ? tc.function.name : undefined,
      partialArgsJson:
        typeof tc.function?.arguments === 'string' ? tc.function.arguments : undefined,
    }));
  }

  const candidates = data.candidates as Array<{
    content?: { parts?: Array<{ functionCall?: { name?: string; args?: Record<string, unknown> } }> };
  }> | undefined;
  const parts = candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return [];
  const deltas: ToolCallDelta[] = [];
  parts.forEach((part, idx) => {
    if (part?.functionCall?.name) {
      deltas.push({
        index: idx,
        id: `gemini-fc-${idx}`,
        name: part.functionCall.name,
        argsObject: part.functionCall.args ?? {},
      });
    }
  });
  return deltas;
}

export function applyToolCallDeltas(
  map: Map<number, AccumulatedToolCall>,
  deltas: readonly ToolCallDelta[],
): boolean {
  if (deltas.length === 0) return false;
  for (const d of deltas) {
    const existing = map.get(d.index) ?? {
      index: d.index,
      id: d.id || `tool-${d.index}`,
      name: d.name || 'tool',
      argsJson: '',
    };
    if (d.id) existing.id = d.id;
    if (d.name) existing.name = d.name;
    if (d.partialArgsJson) existing.argsJson += d.partialArgsJson;
    if (d.argsObject) existing.argsObject = d.argsObject;
    map.set(d.index, existing);
  }
  return true;
}

function parseInputObject(entry: AccumulatedToolCall): Record<string, unknown> {
  if (entry.argsObject) return entry.argsObject;
  const trimmed = entry.argsJson.trim();
  if (!trimmed) return {};
  try {
    const parsed = JSON.parse(trimmed);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : { value: parsed };
  } catch {
    return { raw: trimmed };
  }
}

export function buildStreamingToolCalls(
  map: ReadonlyMap<number, AccumulatedToolCall>,
  attachedTools: ReadonlyArray<{ tool_id: string; name: string }> = [],
  finalized = false,
): ChatToolCall[] {
  return Array.from(map.values())
    .sort((a, b) => a.index - b.index)
    .map((entry) => {
      const matched = attachedTools.find((t) => t.name === entry.name);
      return {
        id: entry.id,
        tool_id: matched?.tool_id ?? entry.name,
        tool_name: entry.name,
        input: parseInputObject(entry),
        status: finalized ? 'unavailable' : 'running',
        duration_ms: finalized ? 0 : undefined,
        error: finalized
          ? 'Tool execution requires backend /tools/:id/execute (scheduled after Option A verification).'
          : null,
      };
    });
}

export function formatToolJson(value: unknown): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
