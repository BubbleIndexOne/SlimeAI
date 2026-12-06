// src/features/chat/hooks/useSseStream.ts
// React hook wrapping StreamSessionController for proxy or direct SSE streaming and abort.

import { useRef, useState, useCallback, useEffect } from 'react';
import { fetch as expoFetch } from 'expo/fetch';
import { StreamSessionController, type StreamFetchFn } from '../domain/StreamSessionController';
import { httpClient } from '../../../shared/api/HttpClient';
import { API } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import type { ChatToolCall } from '../schemas/chats.schemas';
import type { LlmProxyProvider } from '../utils/sseParser.utils';

export interface StartStreamParams {
  path?: string;
  directUrl?: string;
  directHeaders?: Record<string, string>;
  body: Record<string, unknown>;
  provider: LlmProxyProvider;
  attachedTools?: ReadonlyArray<{ tool_id: string; name: string }>;
  onFinish: (finalText: string, toolCalls: ChatToolCall[]) => Promise<void> | void;
  onMissingKey: (provider: LlmProxyProvider) => void;
  onRejectedKey?: (provider: LlmProxyProvider, reason: string) => void;
  onStreamError?: (error: Error, partialText: string, toolCalls: ChatToolCall[]) => void;
}

export function useSseStream() {
  const controllerRef = useRef<StreamSessionController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new StreamSessionController();
  }

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingToolCalls, setStreamingToolCalls] = useState<ChatToolCall[]>([]);
  const [streamError, setStreamError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const stopStream = useCallback((): string => {
    const partial = controllerRef.current?.abort() ?? '';
    setIsStreaming(false);
    return partial;
  }, []);

  const startStream = useCallback(async ({
    path,
    directUrl,
    directHeaders,
    body,
    provider,
    attachedTools,
    onFinish,
    onMissingKey,
    onRejectedKey,
    onStreamError,
  }: StartStreamParams) => {
    setIsStreaming(true);
    setStreamingText('');
    setStreamingToolCalls([]);
    setStreamError(null);

    const isDirect = Boolean(directUrl);
    const targetUrl = directUrl ?? `${API.BASE_URL}${path ?? ''}`;
    const streamFetch: StreamFetchFn = isDirect
      ? (expoFetch as unknown as StreamFetchFn)
      : (url, init) => httpClient.authorizedRawFetch(url, init, expoFetch as unknown as StreamFetchFn);

    await controllerRef.current!.start(
      targetUrl,
      body,
      provider,
      streamFetch,
      {
        onTextUpdate: (text) => setStreamingText(text),
        onToolCallsUpdate: (calls) => setStreamingToolCalls(calls),
        onComplete: async (finalText, finalTools) => {
          setIsStreaming(false);
          setStreamingText('');
          setStreamingToolCalls([]);
          await onFinish(finalText, finalTools);
        },
        onError: async (error, partialText, finalTools) => {
          setIsStreaming(false);
          setStreamingText('');
          setStreamingToolCalls([]);
          if (error instanceof ApiError) {
            if (error.isNotFound() && !isDirect) {
              onMissingKey(provider);
              return;
            }
            if (error.isUpstreamAuthError() || (isDirect && (error.isUnauthorized() || error.isForbidden()))) {
              onRejectedKey?.(provider, error.message);
              return;
            }
          }
          setStreamError(error.message);
          onStreamError?.(error, partialText, finalTools);
          if (partialText.trim() || finalTools.length > 0) {
            await onFinish(partialText, finalTools);
          }
        },
      },
      directHeaders,
      attachedTools,
    );
  }, []);

  return {
    isStreaming,
    streamingText,
    streamingToolCalls,
    streamError,
    clearStreamError: useCallback(() => setStreamError(null), []),
    startStream,
    stopStream,
  };
}
