// src/shared/constants/mock_constants.ts
// Staging placeholder data only — never used in production logic.

import type { BlobbieConfig } from '../domain/types';

export const MOCK_BLOBBIE_CONFIG: BlobbieConfig = {
  sides: 0,
  round: 0.88,
  bumps: 0.04,
  point: 0.32,
  pa: -2.3,
  sx: 1.05,
  sy: 0.96,
  rot: 0.12,
  color: '#00a590',
  es: 1.1,
  tilt: 0.15,
  sp: 0.36,
  fx: 0.05,
  fy: -0.15,
};

export const MOCK_AGENT_NAMES = [
  'Dr. Elena Vance',
  'Research Assistant',
  'Code Reviewer',
  'Creative Writer',
] as const;
