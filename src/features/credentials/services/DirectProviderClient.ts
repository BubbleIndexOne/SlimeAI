// src/features/credentials/services/DirectProviderClient.ts
// Isolated pure-transport service for config-driven key validation and direct upstream LLM calls.

import type { CredentialProvider } from '../schemas/credentials.schemas';
import { providerRegistry } from './ProviderRegistry';
import type { ProviderConfig } from '../../../shared/constants/providers.config';
import { buildLlmRequestSpec } from '../../chat/utils/sseParser.utils';
import type { ChatMessage } from '../../chat/schemas/chats.schemas';

export interface DirectVerificationResult {
  ok: boolean;
  message: string;
}

export interface DirectStreamTarget {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

function buildAuthHeaders(config: ProviderConfig, apiKey: string): Record<string, string> {
  const headers: Record<string, string> = { ...(config.extraHeaders ?? {}) };
  const trimmed = apiKey.trim();
  if (!trimmed || config.authScheme === 'none') return headers;
  if (config.authScheme === 'bearer') {
    headers.Authorization = `Bearer ${trimmed}`;
  } else if (config.authScheme === 'x-api-key') {
    headers['x-api-key'] = trimmed;
  } else if (config.authScheme === 'x-goog-api-key') {
    headers['x-goog-api-key'] = trimmed;
  }
  return headers;
}

export class DirectProviderClient {
  public validateFormat(provider: CredentialProvider, apiKey: string): { valid: boolean; error?: string } {
    const config = providerRegistry.getProvider(provider);
    if (!config) {
      return { valid: false, error: `Unknown provider "${provider}".` };
    }
    const trimmed = apiKey.trim();
    if (!config.requiresKey && !trimmed) return { valid: true };
    if (!trimmed) return { valid: false, error: 'API key cannot be empty.' };

    if (config.keyPrefix && !trimmed.startsWith(config.keyPrefix)) {
      return {
        valid: false,
        error: `${config.label} key must start with "${config.keyPrefix}".`,
      };
    }

    const minLen = config.keyMinLength ?? 4;
    if (trimmed.length < minLen) {
      return {
        valid: false,
        error: `${config.label} key must be at least ${minLen} characters.`,
      };
    }
    return { valid: true };
  }

  public maskPreview(provider: CredentialProvider, apiKey: string): string {
    const config = providerRegistry.getProvider(provider);
    const trimmed = apiKey.trim();
    if (!trimmed) return 'No key';
    const last4 = trimmed.slice(-4);
    if (config?.keyPrefix) return `${config.keyPrefix}••••${last4}`;
    if (config?.id === 'google') return `AIza••••${last4}`;
    return `••••${last4}`;
  }

  public async verifyKey(provider: CredentialProvider, apiKey: string): Promise<DirectVerificationResult> {
    const config = providerRegistry.getProvider(provider);
    if (!config) {
      return { ok: false, message: `Unsupported provider "${provider}".` };
    }
    if (!config.verifyPath) {
      return { ok: true, message: `${config.label} configured (verification skipped).` };
    }

    try {
      const res = await fetch(`${config.baseUrl}${config.verifyPath}`, {
        method: 'GET',
        headers: buildAuthHeaders(config, apiKey),
      });
      if (res.ok) {
        return { ok: true, message: `${config.label} connection verified.` };
      }
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string }; message?: string };
      const reason = body?.error?.message || body?.message || `${config.label} returned HTTP ${res.status}`;
      return { ok: false, message: reason };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return { ok: false, message: `Could not reach ${config.label}: ${msg}` };
    }
  }

  public buildDirectStreamTarget(
    provider: CredentialProvider,
    modelId: string,
    systemPrompt: string,
    history: ReadonlyArray<Pick<ChatMessage, 'role' | 'content'>>,
    apiKey: string,
    modelParams?: Record<string, unknown>,
  ): DirectStreamTarget {
    const config = providerRegistry.getProvider(provider);
    if (!config) {
      throw new Error(`Provider "${provider}" is not registered.`);
    }

    const spec = buildLlmRequestSpec(config.id, modelId, systemPrompt, history, modelParams);
    const resolvedPath = config.chatPath.replace('{model}', encodeURIComponent(modelId));

    return {
      url: `${config.baseUrl}${resolvedPath}`,
      headers: {
        'Content-Type': 'application/json',
        ...buildAuthHeaders(config, apiKey),
      },
      body: spec.body,
    };
  }
}

export const directProviderClient = new DirectProviderClient();
