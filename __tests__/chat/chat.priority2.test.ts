// __tests__/chat/chat.priority2.test.ts
// Unit tests for model_params forwarding, in-band SSE errors, tool-call parsing & Markdown tokenizer.

import { buildLlmRequestSpec, normalizeProxyProvider, parseSseLines } from '../../src/features/chat/utils/sseParser.utils';
import {
  applyToolCallDeltas,
  buildStreamingToolCalls,
  type AccumulatedToolCall,
} from '../../src/features/chat/utils/toolCallParser.utils';
import { parseMarkdownBlocks } from '../../src/features/chat/utils/markdownParser.utils';

describe('Priority 2 — Protocol Adapters, SSE Errors & model_params', () => {
  it('normalizes deepseek and forwards model_params across all protocols', () => {
    expect(normalizeProxyProvider('deepseek')).toBe('deepseek');

    const dsSpec = buildLlmRequestSpec(
      'deepseek',
      'deepseek-chat',
      'System',
      [{ role: 'user', content: 'Hi' }],
      { temperature: 0.2, max_tokens: 1024, top_p: 0.9 },
    );
    expect(dsSpec.path).toBe('/llm/deepseek/v1/chat/completions');
    expect(dsSpec.body.temperature).toBe(0.2);
    expect(dsSpec.body.max_tokens).toBe(1024);

    const gemSpec = buildLlmRequestSpec(
      'google',
      'gemini-2.5-flash',
      'System',
      [{ role: 'user', content: 'Hi' }],
      { temperature: 0.5, max_tokens: 2048, top_k: 40 },
    );
    expect(gemSpec.body.generationConfig).toEqual({
      temperature: 0.5,
      topK: 40,
      maxOutputTokens: 2048,
    });
  });

  it('extracts mid-stream HTTP 200 SSE error events for Anthropic, OpenAI/DeepSeek, and Google', () => {
    const antErr = parseSseLines(
      'data: {"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}\n',
      'anthropic',
    );
    expect(antErr.errorMessage).toBe('Overloaded');

    const dsErr = parseSseLines(
      'data: {"error":{"message":"Insufficient Balance"}}\n',
      'deepseek',
    );
    expect(dsErr.errorMessage).toBe('Insufficient Balance');

    const gemErr = parseSseLines(
      'data: {"promptFeedback":{"blockReason":"SAFETY"}}\n',
      'google',
    );
    expect(gemErr.errorMessage).toContain('SAFETY');
  });
});

describe('Priority 2 — SSE Tool-Call Parsing (Option A)', () => {
  it('assembles OpenAI/DeepSeek tool_calls deltas and marks unbacked tools unavailable cleanly', () => {
    const c1 = parseSseLines(
      'data: {"choices":[{"delta":{"tool_calls":[{"index":0,"id":"call_1","function":{"name":"run_sql","arguments":"{\\"q\\":"}}]}}]}\n',
      'deepseek',
    );
    const c2 = parseSseLines(
      'data: {"choices":[{"delta":{"tool_calls":[{"index":0,"function":{"arguments":"\\"SELECT 1\\"}"}}]}}]}\n',
      'deepseek',
    );

    const map = new Map<number, AccumulatedToolCall>();
    applyToolCallDeltas(map, c1.toolDeltas);
    applyToolCallDeltas(map, c2.toolDeltas);

    const finalized = buildStreamingToolCalls(map, [{ tool_id: 'uuid-sql', name: 'run_sql' }], true);
    expect(finalized).toHaveLength(1);
    expect(finalized[0]).toMatchObject({
      id: 'call_1',
      tool_id: 'uuid-sql',
      tool_name: 'run_sql',
      input: { q: 'SELECT 1' },
      status: 'unavailable',
      duration_ms: 0,
    });
  });

  it('assembles Anthropic tool_use and Google functionCall blocks', () => {
    const ant = parseSseLines(
      'data: {"type":"content_block_start","index":1,"content_block":{"type":"tool_use","id":"tu_1","name":"search","input":{}}}\ndata: {"type":"content_block_delta","index":1,"delta":{"type":"input_json_delta","partial_json":"{\\"term\\":\\"expo\\"}"}}\n',
      'anthropic',
    );
    const mapA = new Map<number, AccumulatedToolCall>();
    applyToolCallDeltas(mapA, ant.toolDeltas);
    const toolsA = buildStreamingToolCalls(mapA, [], true);
    expect(toolsA[0].tool_name).toBe('search');
    expect(toolsA[0].input).toEqual({ term: 'expo' });

    const gem = parseSseLines(
      'data: {"candidates":[{"content":{"parts":[{"functionCall":{"name":"get_weather","args":{"city":"NYC"}}}]}}]}\n',
      'google',
    );
    const mapG = new Map<number, AccumulatedToolCall>();
    applyToolCallDeltas(mapG, gem.toolDeltas);
    const toolsG = buildStreamingToolCalls(mapG, [], true);
    expect(toolsG[0].tool_name).toBe('get_weather');
    expect(toolsG[0].input).toEqual({ city: 'NYC' });
  });
});

describe('Priority 2 — Markdown Block & Inline Tokenizer', () => {
  it('parses headings, lists, links, tables, and fenced code blocks', () => {
    const md = [
      '# Title',
      '',
      '- **Bold** item with [docs](https://example.com)',
      '',
      '```ts',
      'const x = 1;',
      '```',
      '',
      '| Key | Val |',
      '| --- | --- |',
      '| A | `42` |',
    ].join('\n');

    const blocks = parseMarkdownBlocks(md);
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'list', 'code', 'table']);
    if (blocks[2].type === 'code') {
      expect(blocks[2].language).toBe('ts');
      expect(blocks[2].code).toBe('const x = 1;');
    }
    if (blocks[3].type === 'table') {
      expect(blocks[3].rows[0][1]).toEqual([{ type: 'code', value: '42' }]);
    }
  });
});
