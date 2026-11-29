// __tests__/chat/chat.sse-stream.test.ts
// Unit tests for throttled SSE streaming, provider delta parsing, and AbortController cancellation.

import { StreamSessionController } from '../../src/features/chat/domain/StreamSessionController';
import { buildLlmRequestSpec, parseSseLines } from '../../src/features/chat/utils/sseParser.utils';
import { SSE } from '../../src/shared/constants/constants';

describe('SSE Parser & Request Builder', () => {
  it('builds valid Anthropic proxy request payload', () => {
    const spec = buildLlmRequestSpec('anthropic', 'claude-3-5-sonnet-latest', 'Be concise', [
      { role: 'user', content: 'Hello' },
    ]);
    expect(spec.path).toBe('/llm/anthropic/v1/messages');
    expect(spec.body.stream).toBe(true);
    expect(spec.body.system).toBe('Be concise');
  });

  it('builds valid Google Gemini proxy request payload', () => {
    const spec = buildLlmRequestSpec('google', 'gemini-2.5-flash', 'Helper', [
      { role: 'user', content: 'Hi' },
      { role: 'assistant', content: 'Hey!' },
    ]);
    expect(spec.path).toBe('/llm/google/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse');
    const contents = spec.body.contents as Array<{ role: string }>;
    expect(contents[1].role).toBe('model');
  });

  it('extracts OpenAI SSE token deltas and preserves incomplete remainder', () => {
    const chunk = 'data: {"choices":[{"delta":{"content":"Hel"}}]}\n\ndata: {"choices":[{"delta":{"content":"lo"}}]}\n\ndata: {"partial';
    const parsed = parseSseLines(chunk, 'openai');
    expect(parsed.deltaText).toBe('Hello');
    expect(parsed.remainder).toBe('data: {"partial');
  });

  it('extracts Anthropic and Google SSE deltas', () => {
    const ant = parseSseLines('data: {"type":"content_block_delta","delta":{"text":"World"}}\n', 'anthropic');
    expect(ant.deltaText).toBe('World');

    const goo = parseSseLines('data: {"candidates":[{"content":{"parts":[{"text":"Gem"}]}}]}\n', 'google');
    expect(goo.deltaText).toBe('Gem');
  });
});

describe('StreamSessionController — throttled buffering & AbortController', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('batches token deltas on the configured throttle interval and completes cleanly', async () => {
    const controller = new StreamSessionController();
    const updates: string[] = [];
    let completedText = '';

    const encoder = new TextEncoder();
    const chunks = [
      'data: {"choices":[{"delta":{"content":"One "}}]}\n',
      'data: {"choices":[{"delta":{"content":"Two"}}]}\n',
    ];
    let index = 0;

    const fakeReader = {
      read: jest.fn(async () => {
        if (index < chunks.length) {
          const value = encoder.encode(chunks[index++]);
          return { value, done: false };
        }
        return { value: undefined, done: true };
      }),
    };

    const fakeFetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      body: { getReader: () => fakeReader },
    } as unknown as Response));

    const startPromise = controller.start(
      'http://localhost:3000/llm/openai/v1/chat/completions',
      { model: 'gpt-4o', messages: [] },
      'openai',
      fakeFetch,
      {
        onTextUpdate: (text) => updates.push(text),
        onComplete: (final) => { completedText = final; },
        onError: () => fail('should not error'),
      },
    );

    await Promise.resolve();
    jest.advanceTimersByTime(SSE.THROTTLE_INTERVAL_MS);
    await startPromise;

    expect(completedText).toBe('One Two');
    expect(updates[updates.length - 1]).toBe('One Two');
  });

  it('aborts active fetch and returns accumulated partial text', async () => {
    const controller = new StreamSessionController();
    let capturedSignal: AbortSignal | undefined;

    const fakeFetch = jest.fn((_url: string, init: RequestInit) => {
      capturedSignal = init.signal ?? undefined;
      return new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => {
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      });
    });

    const onComplete = jest.fn();
    const runPromise = controller.start(
      'http://localhost:3000/llm/openai/v1/chat/completions',
      {},
      'openai',
      fakeFetch,
      {
        onTextUpdate: jest.fn(),
        onComplete,
        onError: jest.fn(),
      },
    );

    expect(controller.getIsStreaming()).toBe(true);
    controller.abort();
    await runPromise;

    expect(capturedSignal?.aborted).toBe(true);
    expect(controller.getIsStreaming()).toBe(false);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
