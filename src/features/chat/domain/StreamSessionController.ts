// src/features/chat/domain/StreamSessionController.ts
// Isolated OOP class managing SSE AbortController, 50ms throttled token buffer, errors & tool calls.
// Protects React Native JS thread FPS during fast token streaming.

import { SSE } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import type { ChatToolCall } from '../schemas/chats.schemas';
import { parseSseLines, type LlmProxyProvider } from '../utils/sseParser.utils';
import {
  applyToolCallDeltas,
  buildStreamingToolCalls,
  type AccumulatedToolCall,
} from '../utils/toolCallParser.utils';

export interface StreamSessionCallbacks {
  onTextUpdate: (fullText: string) => void;
  onToolCallsUpdate?: (toolCalls: ChatToolCall[]) => void;
  onComplete: (finalText: string, toolCalls: ChatToolCall[]) => void;
  onError: (error: Error, partialText: string, toolCalls: ChatToolCall[]) => void;
}

export type StreamFetchFn = (url: string, init: RequestInit) => Promise<Response>;

export class StreamSessionController {
  private abortController: AbortController | null = null;
  private fullText = '';
  private toolCallMap = new Map<number, AccumulatedToolCall>();
  private attachedTools: ReadonlyArray<{ tool_id: string; name: string }> = [];
  private dirty = false;
  private toolDirty = false;
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private isAborted = false;

  public getIsStreaming(): boolean {
    return this.abortController !== null;
  }

  public getAccumulatedText(): string {
    return this.fullText;
  }

  private startThrottleLoop(callbacks: StreamSessionCallbacks): void {
    this.stopThrottleLoop();
    this.flushTimer = setInterval(() => {
      if (this.dirty) {
        this.dirty = false;
        callbacks.onTextUpdate(this.fullText);
      }
      if (this.toolDirty) {
        this.toolDirty = false;
        callbacks.onToolCallsUpdate?.(
          buildStreamingToolCalls(this.toolCallMap, this.attachedTools, false),
        );
      }
    }, SSE.THROTTLE_INTERVAL_MS);
  }

  private stopThrottleLoop(): void {
    if (this.flushTimer !== null) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }

  public abort(): string {
    this.isAborted = true;
    this.stopThrottleLoop();
    this.abortController?.abort();
    this.abortController = null;
    return this.fullText;
  }

  public async start(
    url: string,
    body: Record<string, unknown>,
    provider: LlmProxyProvider,
    fetchFn: StreamFetchFn,
    callbacks: StreamSessionCallbacks,
    extraHeaders?: Record<string, string>,
    attachedTools: ReadonlyArray<{ tool_id: string; name: string }> = [],
  ): Promise<void> {
    this.abort();
    this.isAborted = false;
    this.fullText = '';
    this.toolCallMap.clear();
    this.attachedTools = attachedTools;
    this.dirty = false;
    this.toolDirty = false;
    this.abortController = new AbortController();

    this.startThrottleLoop(callbacks);

    try {
      const response = await fetchFn(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...extraHeaders },
        body: JSON.stringify(body),
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        let errMessage = response.statusText || 'Streaming failed';
        let errCode: string | undefined;
        try {
          const json = await response.json();
          if (json?.message) errMessage = String(json.message);
          else if (json?.error?.message) errMessage = String(json.error.message);
          if (json?.code) errCode = String(json.code);
        } catch {
          // ignore parse error
        }
        throw new ApiError(response.status, errMessage, undefined, errCode);
      }

      if (response.body && typeof response.body.getReader === 'function') {
        await this.readStream(response.body.getReader(), provider);
      } else {
        const rawText = await response.text();
        this.applyParsedChunk(parseSseLines(`${rawText}\n`, provider));
      }

      this.stopThrottleLoop();
      this.abortController = null;
      const finalTools = buildStreamingToolCalls(this.toolCallMap, this.attachedTools, true);
      callbacks.onTextUpdate(this.fullText);
      callbacks.onToolCallsUpdate?.(finalTools);
      callbacks.onComplete(this.fullText, finalTools);
    } catch (err) {
      this.stopThrottleLoop();
      this.abortController = null;
      const finalTools = buildStreamingToolCalls(this.toolCallMap, this.attachedTools, true);

      if (this.isAborted || (err instanceof Error && err.name === 'AbortError')) {
        callbacks.onTextUpdate(this.fullText);
        callbacks.onToolCallsUpdate?.(finalTools);
        callbacks.onComplete(this.fullText, finalTools);
        return;
      }

      const error = err instanceof Error ? err : new Error('Unknown streaming error');
      callbacks.onError(error, this.fullText, finalTools);
    }
  }

  private applyParsedChunk(parsed: ReturnType<typeof parseSseLines>): void {
    if (parsed.deltaText) {
      this.fullText += parsed.deltaText;
      this.dirty = true;
    }
    if (applyToolCallDeltas(this.toolCallMap, parsed.toolDeltas)) {
      this.toolDirty = true;
    }
    if (parsed.errorMessage) {
      throw new Error(parsed.errorMessage);
    }
  }

  private async readStream(
    reader: ReadableStreamDefaultReader<Uint8Array>,
    provider: LlmProxyProvider,
  ): Promise<void> {
    const decoder = new TextDecoder();
    let lineBuffer = '';

    while (!this.isAborted) {
      const { value, done } = await reader.read();
      if (done) break;
      lineBuffer += decoder.decode(value, { stream: true });
      const parsed = parseSseLines(lineBuffer, provider);
      lineBuffer = parsed.remainder;
      try {
        this.applyParsedChunk(parsed);
      } catch (err) {
        await reader.cancel().catch(() => {});
        throw err;
      }
    }

    if (lineBuffer.trim()) {
      this.applyParsedChunk(parseSseLines(`${lineBuffer}\n`, provider));
    }
  }
}
