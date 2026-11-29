// src/shared/constants/models.constants.ts
// Centralized consumer-friendly model catalog and default agent configuration.
// No Model Presets — agents carry model_provider, model_id, and model_params directly.

import type { BlobbieConfig } from '../domain/types';

export type SupportedProvider = 'google' | 'openai' | 'anthropic' | 'deepseek';

export interface ProviderModelOption {
  id: string;
  label: string;
}

export const PROVIDER_LABELS: Record<SupportedProvider, string> = {
  google: 'Google Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic Claude',
  deepseek: 'DeepSeek',
} as const;

export const SUPPORTED_MODELS_BY_PROVIDER: Record<SupportedProvider, readonly ProviderModelOption[]> = {
  google: [
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
  ],
  openai: [
    { id: 'gpt-4o', label: 'GPT-4o' },
    { id: 'gpt-4o-mini', label: 'GPT-4o Mini' },
  ],
  anthropic: [
    { id: 'claude-3-5-sonnet-latest', label: 'Claude 3.5 Sonnet' },
    { id: 'claude-3-5-haiku-latest', label: 'Claude 3.5 Haiku' },
  ],
  deepseek: [
    { id: 'deepseek-chat', label: 'DeepSeek Chat' },
    { id: 'deepseek-reasoner', label: 'DeepSeek Reasoner' },
  ],
} as const;

export const DEFAULT_AGENT_MODEL = {
  PROVIDER: 'google' as SupportedProvider,
  MODEL_ID: 'gemini-2.5-flash',
} as const;

export const DEFAULT_NEW_CHAT_TITLE = 'New Conversation' as const;

export const DEFAULT_BLOBBIE_CONFIG: BlobbieConfig = {
  sides: 0,
  round: 0.88,
  bumps: 0.04,
  point: 0.25,
  pa: -2.3,
  sx: 1.0,
  sy: 1.0,
  rot: 0,
  color: '#5b5fe8',
  es: 1.0,
  tilt: 0.1,
  sp: 0.35,
  fx: 0,
  fy: -0.05,
};

export const KEY_FORMAT_HINTS = {
  anthropic: 'sk-ant-...',
  openai: 'sk-...',
  google: 'AIza...',
} as const;

export const TAB_BAR_CONFIG = {
  CHATS_TITLE: 'Chats',
  AGENTS_TITLE: 'Agents',
  EXPLORE_TITLE: 'Explore',
  SETTINGS_TITLE: 'Settings',
} as const;

export const SHEET_SNAP_POINTS = {
  AGENT_INFO: ['56%', '86%'],
  AGENT_FORM: ['88%'],
  NEW_CHAT_PICKER: ['84%'],
  CONNECTOR_SETUP: ['72%', '90%'],
  API_KEY_SETUP: ['65%', '85%'],
  PROFILE_EDIT: ['52%', '74%'],
  REVIEW_FORM: ['60%'],
  PUBLISH_AGENT: ['72%'],
  REPORT_AGENT: ['55%'],
  CHAT_SESSIONS: ['60%', '85%'],
} as const;
