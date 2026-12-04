// src/features/credentials/services/DirectProviderClient.ts
// Isolated pure-transport service for client-side key validation and direct upstream provider calls.

import type { CredentialProvider } from '../schemas/credentials.schemas';
import { buildLlmRequestSpec, type LlmProxyProvider } from '../../chat/utils/sseParser.utils';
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

export class DirectProviderClient {
  public validateFormat(provider: CredentialProvider, apiKey: string): { valid: boolean; error?: string } {
    const trimmed = apiKey.trim();
    if (!trimmed) return { valid: false, error: 'API key cannot be empty.' };
    if (provider === 'anthropic' && (!trimmed.startsWith('sk-ant-') || trimmed.length < 15)) {
      return { valid: false, error: 'Anthropic key must start with "sk-ant-" and be at least 15 chars.' };
    }
    if (provider === 'openai' && (!trimmed.startsWith('sk-') || trimmed.length < 15)) {
      return { valid: false, error: 'OpenAI key must start with "sk-" and be at least 15 chars.' };
    }
    if (provider === 'google' && trimmed.length < 15) {
      return { valid: false, error: 'Google Gemini key must be at least 15 characters.' };
    }
    return { valid: true };
  }

  public maskPreview(provider: CredentialProvider, apiKey: string): string {
    const trimmed = apiKey.trim();
    const last4 = trimmed.slice(-4);
    if (provider === 'anthropic') return `sk-ant-••••${last4}`;
    if (provider === 'openai') return `sk-••••${last4}`;
    if (provider === 'google') return `AIza••••${last4}`;
    return `••••${last4}`;
  }

  public async verifyKey(provider: CredentialProvider, apiKey: string): Promise<DirectVerificationResult> {
    const trimmed = apiKey.trim();
    try {
      if (provider === 'anthropic') {
        const res = await fetch('https://api.anthropic.com/v1/models', {
          method: 'GET',
          headers: { 'x-api-key': trimmed, 'anthropic-version': '2023-06-01' },
        });
        if (res.ok) return { ok: true, message: 'Anthropic API key verified.' };
        const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        return { ok: false, message: body?.error?.message || `Anthropic returned HTTP ${res.status}` };
      }

      if (provider === 'openai') {
        const res = await fetch('https://api.openai.com/v1/models', {
          method: 'GET',
          headers: { Authorization: `Bearer ${trimmed}` },
        });
        if (res.ok) return { ok: true, message: 'OpenAI API key verified.' };
        const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        return { ok: false, message: body?.error?.message || `OpenAI returned HTTP ${res.status}` };
      }

      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', {
        method: 'GET',
        headers: { 'x-goog-api-key': trimmed },
      });
      if (res.ok) return { ok: true, message: 'Google Gemini API key verified.' };
      const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      return { ok: false, message: body?.error?.message || `Google returned HTTP ${res.status}` };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return { ok: false, message: `Could not reach ${provider}: ${msg}` };
    }
  }

  public buildDirectStreamTarget(
    provider: LlmProxyProvider,
    modelId: string,
    systemPrompt: string,
    history: ReadonlyArray<Pick<ChatMessage, 'role' | 'content'>>,
    apiKey: string,
  ): DirectStreamTarget {
    const spec = buildLlmRequestSpec(provider, modelId, systemPrompt, history);

    if (provider === 'anthropic') {
      return {
        url: 'https://api.anthropic.com/v1/messages',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: spec.body,
      };
    }

    if (provider === 'openai') {
      return {
        url: 'https://api.openai.com/v1/chat/completions',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: spec.body,
      };
    }

    return {
      url: `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:streamGenerateContent?alt=sse`,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: spec.body,
    };
  }
}

export const directProviderClient = new DirectProviderClient();
