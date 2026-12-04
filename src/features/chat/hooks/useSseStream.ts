// src/features/chat/hooks/useSseStream.ts
// React hook wrapping StreamSessionController for proxy or direct SSE streaming and abort.

import { useRef, useState, useCallback, useEffect } from 'react';
import { fetch as expoFetch } from 'expo/fetch';
import { StreamSessionController, type StreamFetchFn } from '../domain/StreamSessionController';
import { httpClient } from '../../../shared/api/HttpClient';
import { API } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import type { LlmProxyProvider } from '../utils/sseParser.utils';

export interface StartStreamParams {
  path?: string;
  directUrl?: string;
  directHeaders?: Record<string, string>;
  body: Record<string, unknown>;
  provider: LlmProxyProvider;
  onFinish: (finalText: string) => Promise<void> | void;
  onMissingKey: (provider: LlmProxyProvider) => void;
  onRejectedKey?: (provider: LlmProxyProvider, reason: string) => void;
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
    directUrl,
    directHeaders,
    body,
    provider,
    onFinish,
    onMissingKey,
    onRejectedKey,
    onStreamError,
  }: StartStreamParams) => {
    setIsStreaming(true);
    setStreamingText('');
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
        onComplete: async (finalText) => {
          setIsStreaming(false);
          setStreamingText('');
          await onFinish(finalText);
        },
        onError: async (error, partialText) => {
          setIsStreaming(false);
          setStreamingText('');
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
          onStreamError?.(error, partialText);
          if (partialText.trim()) {
            await onFinish(partialText);
          }
        },
      },
      directHeaders,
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
