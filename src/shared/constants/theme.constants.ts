// src/shared/constants/theme.constants.ts
// Centralized visual design tokens — light & dark palettes with zero hardcoded hex literals in .tsx files.

export interface ThemePalette {
  readonly BACKGROUND: string;
  readonly SURFACE: string;
  readonly SURFACE_ELEVATED: string;
  readonly GLASS_SURFACE: string;
  readonly GLASS_BORDER: string;
  readonly HEADER_TINT: string;
  readonly BORDER: string;
  readonly BORDER_SUBTLE: string;
  readonly PRIMARY: string;
  readonly PRIMARY_SOFT: string;
  readonly PRIMARY_TEXT: string;
  readonly TEXT_PRIMARY: string;
  readonly TEXT_SECONDARY: string;
  readonly TEXT_MUTED: string;
  readonly DANGER: string;
  readonly DANGER_SOFT: string;
  readonly WARNING: string;
  readonly WARNING_SOFT: string;
  readonly SUCCESS: string;
  readonly SUCCESS_SOFT: string;
  readonly INFO: string;
  readonly INFO_SOFT: string;
  readonly USER_BUBBLE: string;
  readonly ASSISTANT_BUBBLE: string;
  readonly SHEET_HANDLE: string;
  readonly STAR_GOLD: string;
  readonly BACKDROP: string;
  readonly SHADOW: string;
}

export const DARK_THEME_COLORS: ThemePalette = {
  BACKGROUND: '#090a10',
  SURFACE: '#11131d',
  SURFACE_ELEVATED: '#191c2b',
  GLASS_SURFACE: 'rgba(17, 19, 29, 0.82)',
  GLASS_BORDER: 'rgba(115, 119, 255, 0.22)',
  HEADER_TINT: 'rgba(115, 119, 255, 0.12)',
  BORDER: '#272c40',
  BORDER_SUBTLE: '#1b1f2e',
  PRIMARY: '#7377ff',
  PRIMARY_SOFT: 'rgba(115, 119, 255, 0.15)',
  PRIMARY_TEXT: '#ffffff',
  TEXT_PRIMARY: '#f2f4fa',
  TEXT_SECONDARY: '#a3abc2',
  TEXT_MUTED: '#6e768f',
  DANGER: '#f87171',
  DANGER_SOFT: 'rgba(248, 113, 113, 0.14)',
  WARNING: '#fbbf24',
  WARNING_SOFT: 'rgba(251, 191, 36, 0.14)',
  SUCCESS: '#4ade80',
  SUCCESS_SOFT: 'rgba(74, 222, 128, 0.14)',
  INFO: '#60a5fa',
  INFO_SOFT: 'rgba(96, 165, 250, 0.14)',
  USER_BUBBLE: '#5b5fe8',
  ASSISTANT_BUBBLE: '#131622',
  SHEET_HANDLE: '#3e4560',
  STAR_GOLD: '#fadb14',
  BACKDROP: 'rgba(5, 6, 12, 0.56)',
  SHADOW: '#000000',
};

export const LIGHT_THEME_COLORS: ThemePalette = {
  BACKGROUND: '#f6f7fb',
  SURFACE: '#ffffff',
  SURFACE_ELEVATED: '#eef0f8',
  GLASS_SURFACE: 'rgba(255, 255, 255, 0.82)',
  GLASS_BORDER: 'rgba(91, 95, 232, 0.16)',
  HEADER_TINT: 'rgba(91, 95, 232, 0.10)',
  BORDER: '#d6daf0',
  BORDER_SUBTLE: '#e6e9f5',
  PRIMARY: '#5b5fe8',
  PRIMARY_SOFT: 'rgba(91, 95, 232, 0.11)',
  PRIMARY_TEXT: '#ffffff',
  TEXT_PRIMARY: '#0d101b',
  TEXT_SECONDARY: '#4a5268',
  TEXT_MUTED: '#737b91',
  DANGER: '#dc2626',
  DANGER_SOFT: 'rgba(220, 38, 38, 0.12)',
  WARNING: '#d97706',
  WARNING_SOFT: 'rgba(217, 119, 6, 0.12)',
  SUCCESS: '#16a34a',
  SUCCESS_SOFT: 'rgba(22, 163, 74, 0.12)',
  INFO: '#3b82f6',
  INFO_SOFT: 'rgba(59, 130, 246, 0.12)',
  USER_BUBBLE: '#5b5fe8',
  ASSISTANT_BUBBLE: '#ffffff',
  SHEET_HANDLE: '#c5cae3',
  STAR_GOLD: '#eab308',
  BACKDROP: 'rgba(13, 16, 27, 0.36)',
  SHADOW: '#0d101b',
};

export const THEME_COLORS: ThemePalette = DARK_THEME_COLORS;

export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 12,
  LG: 16,
  XL: 24,
  XXL: 32,
} as const;

export const RADII = {
  SM: 8,
  MD: 12,
  LG: 16,
  XL: 20,
  FULL: 999,
} as const;

export const BLOBBIE_PALETTE = [
  '#5b5fe8',
  '#7377ff',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
] as const;
