// src/shared/constants/constants.ts
// All production constants — zero magic numbers or inline literals anywhere else.

export const APP_BRAND = {
  NAME: 'SlimeAI',
  SCHEME: 'slimeai',
} as const;

export const API = {
  BASE_URL: 'https://agent-playground-backend-dev.bubbleindexone-dev.workers.dev',
  TIMEOUT_MS: 15_000,
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'slimeai_access_token',
  REFRESH_TOKEN: 'slimeai_refresh_token',
  LEGACY_ACCESS_TOKEN: 'agent_app_access_token',
  LEGACY_REFRESH_TOKEN: 'agent_app_refresh_token',
} as const;

export const STORAGE_SERVICES = {
  TOKENS: 'slimeai.vault.tokens.v1',
  LOCAL_KEYS: 'slimeai.vault.apikeys.v1',
  LOCAL_KEYS_BIO: 'slimeai.vault.apikeys.bio.v1',
  KEY_METADATA: 'slimeai.vault.keymeta.v1',
  CUSTOM_PROVIDERS: 'slimeai.registry.custom_providers.v1',
} as const;

export const KEY_STORAGE_MODES = ['session', 'device', 'vault'] as const;
export type KeyStorageMode = (typeof KEY_STORAGE_MODES)[number];

export const SECURITY_TIMEOUTS = {
  BIOMETRIC_CACHE_TTL_MS: 5 * 60 * 1000,
} as const;

export const KEY_STATUS = {
  VERIFIED: 'verified',
  UNVERIFIED: 'unverified',
  REJECTED: 'rejected',
  MISSING: 'missing',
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

export const LIVING_AVATAR = {
  POINTS_COUNT: 96,
  UNIT_SCALE_FACTOR: 0.40,
  BREATH_SCALE_AMP: 0.024,
  BREATH_BOB_AMP: 1.2,
  BREATH_DURATION_IDLE_MS: 2200,
  BREATH_DURATION_THINKING_MS: 1100,
  GAZE_WANDER_MIN_MS: 1800,
  GAZE_WANDER_MAX_MS: 4000,
  BLINK_MIN_MS: 2400,
  BLINK_MAX_MS: 5200,
  BLINK_CLOSE_MS: 85,
  BLINK_OPEN_MS: 140,
  SHADOW_OPACITY: 0.15,
} as const;

export const MODEL_PROVIDERS = ['google', 'openai', 'anthropic', 'deepseek'] as const;

export const CREDENTIAL_PROVIDERS = ['anthropic', 'openai', 'google', 'deepseek'] as const;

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

export const AVATAR_FALLBACK_COLOR = '#5b5fe8' as const;

export const CHAT_SCROLL = {
  SCROLL_UP_THRESHOLD_PX: 100,
  ESTIMATED_MESSAGE_HEIGHT: 72,
} as const;

export const CHAT_UX = {
  DRAFT_CHAT_ID: 'new',
  DRAFT_GREETING: 'Hi there!',
  DRAFT_SUBTITLE: 'Ask anything or pick a quick starter below.',
  DRAFT_STARTERS: [
    'Summarize a complex topic clearly',
    'Draft a step-by-step execution plan',
    'Review & improve my code or writing',
    'Brainstorm 5 creative approaches',
  ] as const,
  STATUS_ROTATION_MS: 1800,
  THINKING_MESSAGES: [
    'Thinking...',
    'Reading your prompt...',
    'Analyzing context...',
    'Connecting to agent...',
    'Drafting response...',
    'Working on it...',
  ] as const,
  SEND_ERROR_HEADING: 'Failed to send',
  STREAM_ERROR_HEADING: 'Response failed',
  NO_BACKEND_HINT:
    'Unable to reach the API server. Verify your backend is running and reachable from this device.',
} as const;

export const MODAL_UX = {
  BACKDROP_OPACITY: 1,
  BLUR_INTENSITY_LIGHT: 28,
  BLUR_INTENSITY_DARK: 36,
  GLASS_BLUR_LIGHT: 24,
  GLASS_BLUR_DARK: 30,
  VAULT_SECURITY_NOTE:
    'Encrypted in your private account vault on our server. Syncs across devices.',
  DEVICE_SECURITY_NOTE:
    'Encrypted in hardware Keystore/Keychain on this device only. Never uploaded to our servers.',
  SESSION_SECURITY_NOTE:
    'Kept in RAM for this session only. Wiped immediately on sign out or app termination.',
  BIOMETRIC_PROMPT: 'Authenticate to unlock your SlimeAI API key',
  POSTGRES_HELP_TITLE: 'PostgreSQL Setup',
  POSTGRES_HELP_BODY:
    'Paste a connection URL (postgresql://user:pass@host:5432/db?sslmode=require) or enter your database host, port, and credentials below.',
  POSTGRES_DEFAULT_PORT: 5432,
  SLACK_HELP_TITLE: 'Slack Bot Integration',
  SLACK_HELP_BODY:
    'Use a Slack Bot User OAuth Token (starts with xoxb-) with channels:read and chat:write scopes enabled.',
  API_KEY_HELP_TITLE: 'Bring Your Own Key',
  API_KEY_HELP_BODY:
    'Your key is verified directly with the provider before saving and used only when chatting with agents on that provider.',
} as const;
