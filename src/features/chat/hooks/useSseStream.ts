// src/features/chat/hooks/useSseStream.ts
// React hook wrapping StreamSessionController for throttled SSE streaming and abort.

import { useRef, useState, useCallback, useEffect } from 'react';
import { fetch as expoFetch } from 'expo/fetch';
import { StreamSessionController, type StreamFetchFn } from '../domain/StreamSessionController';
import { httpClient } from '../../../shared/api/HttpClient';
import { API } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import type { LlmProxyProvider } from '../utils/sseParser.utils';

export interface StartStreamParams {
  path: string;
  body: Record<string, unknown>;
  provider: LlmProxyProvider;
  onFinish: (finalText: string) => Promise<void> | void;
  onMissingKey: (provider: LlmProxyProvider) => void;
  onStreamError?: (error: Error, partialText: string) => void;
}

export function useSseStream() {
  const controllerRef = useRef<StreamSessionController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new StreamSessionController();
  }

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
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
    body,
    provider,
    onFinish,
    onMissingKey,
    onStreamError,
  }: StartStreamParams) => {
    setIsStreaming(true);
    setStreamingText('');
    setStreamError(null);

    const streamFetch: StreamFetchFn = (url, init) =>
      httpClient.authorizedRawFetch(url, init, expoFetch as unknown as StreamFetchFn);

    await controllerRef.current!.start(
      `${API.BASE_URL}${path}`,
      body,
      provider,
      streamFetch,
      {
        onTextUpdate: (text) => setStreamingText(text),
        onComplete: async (finalText) => {
          setIsStreaming(false);
          setStreamingText('');
          await onFinish(finalText);
        },
        onError: async (error, partialText) => {
          setIsStreaming(false);
          setStreamingText('');
          if (error instanceof ApiError && error.isNotFound()) {
            onMissingKey(provider);
            return;
          }
          setStreamError(error.message);
          onStreamError?.(error, partialText);
          if (partialText.trim()) {
            await onFinish(partialText);
          }
        },
      },
    );
  }, []);

  return {
    isStreaming,
    streamingText,
    streamError,
    clearStreamError: useCallback(() => setStreamError(null), []),
    startStream,
    stopStream,
  };
}
