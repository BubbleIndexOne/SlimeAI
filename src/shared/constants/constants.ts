// src/shared/constants/constants.ts
// All production constants — zero magic numbers or inline literals anywhere else.

export const API = {
  BASE_URL: 'http://localhost:3000',
  TIMEOUT_MS: 15_000,
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'agent_app_access_token',
  REFRESH_TOKEN: 'agent_app_refresh_token',
} as const;

export const PAGINATION = {
  CHAT_SESSION_LIMIT: 50,
  CHAT_MESSAGE_LIMIT: 100,
  MARKETPLACE_PAGE_SIZE: 20,
  REVIEWS_PAGE_SIZE: 20,
  AGENTS_DEFAULT_LIMIT: 50,
} as const;

export const SSE = {
  THROTTLE_INTERVAL_MS: 50,
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY_MS: 1_000,
} as const;

export const VALIDATION = {
  AGENT_NAME_MAX: 100,
  AGENT_DESC_MAX: 500,
  CHAT_TITLE_MAX: 200,
  REVIEW_TITLE_MAX: 120,
  REVIEW_COMMENT_MAX: 2_000,
  REVIEW_RATING_MIN: 1,
  REVIEW_RATING_MAX: 5,
  PASSWORD_MIN_LENGTH: 8,
} as const;

export const BLOBBIE = {
  SIDES_OPTIONS: [0, 3, 4, 5, 6] as const,
  ROUND_MIN: 0,
  ROUND_MAX: 1,
  BUMPS_MIN: 0,
  BUMPS_MAX: 0.14,
  POINT_MIN: 0,
  POINT_MAX: 0.6,
  PA_MIN: -3,
  PA_MAX: -1.8,
  SCALE_MIN: 0.7,
  SCALE_MAX: 1.3,
  ROT_MIN: -1.6,
  ROT_MAX: 1.6,
  ES_MIN: 0.6,
  ES_MAX: 1.4,
  TILT_MIN: -0.5,
  TILT_MAX: 0.7,
  SP_MIN: 0.15,
  SP_MAX: 0.55,
  FX_MIN: -0.25,
  FX_MAX: 0.35,
  FY_MIN: -0.4,
  FY_MAX: 0.15,
  DEFAULT_SIZE: 48,
} as const;

export const MODEL_PROVIDERS = ['google', 'openai', 'anthropic', 'deepseek'] as const;

export const CREDENTIAL_PROVIDERS = ['anthropic', 'openai', 'google'] as const;

export const CONNECTOR_TYPES = ['postgres', 'slack'] as const;

export const MARKETPLACE_CATEGORIES = [
  'General',
  'Research & Math',
  'Software Engineering',
  'Creative & Writing',
  'Data Science',
  'Customer Support',
  'Quality & Security',
] as const;

export const MARKETPLACE_SORT_OPTIONS = ['popular', 'recent', 'name'] as const;

export const REVIEW_SORT_OPTIONS = ['recent', 'highest', 'lowest'] as const;

export const USER_THEMES = ['system', 'light', 'dark'] as const;

export const QUERY_KEYS = {
  PROFILE: ['profile'] as const,
  USER_SETTINGS: ['user-settings'] as const,
  AGENTS_LIST: ['agents'] as const,
  AGENT_DETAIL: (id: string) => ['agents', id] as const,
  CHATS_LIST: ['chats'] as const,
  CHAT_DETAIL: (id: string) => ['chats', id] as const,
  MARKETPLACE_AGENTS: ['marketplace', 'agents'] as const,
  MARKETPLACE_AGENT_DETAIL: (idOrSlug: string) => ['marketplace', 'agents', idOrSlug] as const,
  MARKETPLACE_AGENT_VERSIONS: (id: string) => ['marketplace', 'agents', id, 'versions'] as const,
  AGENT_REVIEWS: (id: string) => ['marketplace', 'agents', id, 'reviews'] as const,
  CONNECTORS_LIST: ['connectors'] as const,
  CREDENTIALS_LIST: ['credentials', 'models'] as const,
} as const;

export const HAPTIC_EVENTS = {
  SEND_MESSAGE: 'light',
  INSTALL_AGENT: 'medium',
  DELETE_ACTION: 'heavy',
  SUCCESS: 'success',
  ERROR: 'error',
} as const;

export const AVATAR_FALLBACK_COLOR = '#00a590' as const;

export const CHAT_SCROLL = {
  SCROLL_UP_THRESHOLD_PX: 100,
  ESTIMATED_MESSAGE_HEIGHT: 72,
} as const;
