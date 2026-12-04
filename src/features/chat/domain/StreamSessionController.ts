// src/features/chat/domain/StreamSessionController.ts
// Isolated OOP class managing SSE AbortController + 50ms throttled token buffer.
// Protects React Native JS thread FPS during fast token streaming.

import { SSE } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import { parseSseLines, type LlmProxyProvider } from '../utils/sseParser.utils';

export interface StreamSessionCallbacks {
  onTextUpdate: (fullText: string) => void;
  onComplete: (finalText: string) => void;
  onError: (error: Error, partialText: string) => void;
}

export type StreamFetchFn = (url: string, init: RequestInit) => Promise<Response>;

export class StreamSessionController {
  private abortController: AbortController | null = null;
  private fullText = '';
  private dirty = false;
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private isAborted = false;

  public getIsStreaming(): boolean {
    return this.abortController !== null;
  }

  public getAccumulatedText(): string {
    return this.fullText;
  }

  private startThrottleLoop(onTextUpdate: (fullText: string) => void): void {
    this.stopThrottleLoop();
    this.flushTimer = setInterval(() => {
      if (this.dirty) {
        this.dirty = false;
        onTextUpdate(this.fullText);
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
  ): Promise<void> {
    this.abort();
    this.isAborted = false;
    this.fullText = '';
    this.dirty = false;
    this.abortController = new AbortController();

    this.startThrottleLoop(callbacks.onTextUpdate);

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
        const { deltaText } = parseSseLines(`${rawText}\n`, provider);
        this.fullText += deltaText;
      }

      this.stopThrottleLoop();
      this.abortController = null;
      callbacks.onTextUpdate(this.fullText);
      callbacks.onComplete(this.fullText);
    } catch (err) {
      this.stopThrottleLoop();
      this.abortController = null;

      if (this.isAborted || (err instanceof Error && err.name === 'AbortError')) {
        callbacks.onTextUpdate(this.fullText);
        callbacks.onComplete(this.fullText);
        return;
      }

      const error = err instanceof Error ? err : new Error('Unknown streaming error');
      callbacks.onError(error, this.fullText);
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
      const { deltaText, remainder } = parseSseLines(lineBuffer, provider);
      lineBuffer = remainder;
      if (deltaText) {
        this.fullText += deltaText;
        this.dirty = true;
      }
    }

    if (lineBuffer.trim()) {
      const { deltaText } = parseSseLines(`${lineBuffer}\n`, provider);
      if (deltaText) {
        this.fullText += deltaText;
        this.dirty = true;
      }
    }
  }
}
