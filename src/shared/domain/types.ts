// src/shared/domain/types.ts
// Shared domain type aliases used across features.

export interface BlobbieConfig {
  sides: 0 | 3 | 4 | 5 | 6;
  round: number;
  bumps: number;
  point: number;
  pa: number;
  sx: number;
  sy: number;
  rot: number;
  color: string;
  es: number;
  tilt: number;
  sp: number;
  fx: number;
  fy: number;
}

export interface PaginationMeta {
  limit: number;
  has_more: boolean;
  next_cursor: string | null;
}
