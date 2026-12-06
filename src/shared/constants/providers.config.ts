// src/shared/constants/providers.config.ts
// Single config-driven registry of supported LLM wire protocols and built-in providers.
// Adding a new provider only requires adding an entry to BUILTIN_PROVIDER_CONFIGS.

export type ApiProtocol = 'openai-chat' | 'anthropic-messages' | 'google-gemini';

export type AuthHeaderScheme = 'bearer' | 'x-api-key' | 'x-goog-api-key' | 'none';

export interface ProviderModelOption {
  id: string;
  label: string;
}

export interface ProviderConfig {
  id: string;
  label: string;
  protocol: ApiProtocol;
  baseUrl: string;
  chatPath: string;
  proxyPath: string;
  verifyPath?: string;
  authScheme: AuthHeaderScheme;
  extraHeaders?: Record<string, string>;
  keyPrefix?: string;
  keyMinLength?: number;
  keyHint: string;
  requiresKey: boolean;
  supportsAccountVault: boolean;
  isCustom?: boolean;
  models: readonly ProviderModelOption[];
}

export const API_PROTOCOLS = ['openai-chat', 'anthropic-messages', 'google-gemini'] as const;

export const PROTOCOL_DEFAULTS: Record<
  ApiProtocol,
  {
    label: string;
    chatPath: string;
    verifyPath: string;
    authScheme: AuthHeaderScheme;
    extraHeaders?: Record<string, string>;
    keyHint: string;
  }
> = {
  'openai-chat': {
    label: 'OpenAI-Compatible',
    chatPath: '/chat/completions',
    verifyPath: '/models',
    authScheme: 'bearer',
    keyHint: 'sk-...',
  },
  'anthropic-messages': {
    label: 'Anthropic-Compatible',
    chatPath: '/v1/messages',
    verifyPath: '/v1/models',
    authScheme: 'x-api-key',
    extraHeaders: { 'anthropic-version': '2023-06-01' },
    keyHint: 'sk-ant-...',
  },
  'google-gemini': {
    label: 'Google Gemini-Compatible',
    chatPath: '/v1beta/models/{model}:streamGenerateContent?alt=sse',
    verifyPath: '/v1beta/models?pageSize=1',
    authScheme: 'x-goog-api-key',
    keyHint: 'AIza...',
  },
};

export const BUILTIN_PROVIDER_CONFIGS: readonly ProviderConfig[] = [
  {
    id: 'google',
    label: 'Google Gemini',
    protocol: 'google-gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    chatPath: '/v1beta/models/{model}:streamGenerateContent?alt=sse',
    proxyPath: '/llm/google/v1beta/models/{model}:streamGenerateContent?alt=sse',
    verifyPath: '/v1beta/models?pageSize=1',
    authScheme: 'x-goog-api-key',
    keyMinLength: 15,
    keyHint: 'AIza...',
    requiresKey: true,
    supportsAccountVault: true,
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
    ],
  },
  {
    id: 'openai',
    label: 'OpenAI',
    protocol: 'openai-chat',
    baseUrl: 'https://api.openai.com/v1',
    chatPath: '/chat/completions',
    proxyPath: '/llm/openai/v1/chat/completions',
    verifyPath: '/models',
    authScheme: 'bearer',
    keyPrefix: 'sk-',
    keyMinLength: 15,
    keyHint: 'sk-...',
    requiresKey: true,
    supportsAccountVault: true,
    models: [
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
    ],
  },
  {
    id: 'anthropic',
    label: 'Anthropic Claude',
    protocol: 'anthropic-messages',
    baseUrl: 'https://api.anthropic.com',
    chatPath: '/v1/messages',
    proxyPath: '/llm/anthropic/v1/messages',
    verifyPath: '/v1/models',
    authScheme: 'x-api-key',
    extraHeaders: { 'anthropic-version': '2023-06-01' },
    keyPrefix: 'sk-ant-',
    keyMinLength: 15,
    keyHint: 'sk-ant-...',
    requiresKey: true,
    supportsAccountVault: true,
    models: [
      { id: 'claude-3-5-sonnet-latest', label: 'Claude 3.5 Sonnet' },
      { id: 'claude-3-5-haiku-latest', label: 'Claude 3.5 Haiku' },
    ],
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    protocol: 'openai-chat',
    baseUrl: 'https://api.deepseek.com/v1',
    chatPath: '/chat/completions',
    proxyPath: '/llm/deepseek/v1/chat/completions',
    verifyPath: '/models',
    authScheme: 'bearer',
    keyPrefix: 'sk-',
    keyMinLength: 15,
    keyHint: 'sk-...',
    requiresKey: true,
    supportsAccountVault: true,
    models: [
      { id: 'deepseek-chat', label: 'DeepSeek Chat' },
      { id: 'deepseek-reasoner', label: 'DeepSeek Reasoner' },
    ],
  },
] as const;

export const BUILTIN_PROVIDER_MAP: Record<string, ProviderConfig> = Object.fromEntries(
  BUILTIN_PROVIDER_CONFIGS.map((cfg) => [cfg.id, cfg]),
);
