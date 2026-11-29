// __tests__/blobbie/blobbie.living.test.ts
// Unit tests for Living Vector Blobbie avatar geometry, spline path generator & randomization.

import {
  computeNormalizedBlobbiePoints,
  generateLivingBlobbiePath,
  computeLivingBlobbieEyes,
  createRandomBlobbieConfig,
  normalizeBlobbieConfig,
} from '../../src/shared/utils/blobbie.utils';
import { DEFAULT_BLOBBIE_CONFIG } from '../../src/shared/constants/models.constants';
import { BLOBBIE_PALETTE } from '../../src/shared/constants/theme.constants';

describe('Living Vector Blobbie Utilities', () => {
  it('computes 96 normalized perimeter points (192 coordinates) within unit bounds', () => {
    const points = computeNormalizedBlobbiePoints(DEFAULT_BLOBBIE_CONFIG);
    expect(points.length).toBe(96 * 2);

    for (let i = 0; i < points.length; i++) {
      expect(Number.isFinite(points[i])).toBe(true);
      expect(Math.abs(points[i])).toBeLessThanOrEqual(1.001);
    }
  });

  it('generates a smooth quadratic bezier spline SVG path (M...Q...Z)', () => {
    const points = computeNormalizedBlobbiePoints(DEFAULT_BLOBBIE_CONFIG);
    const u = 48 * 0.4;
    const path = generateLivingBlobbiePath(points, u);

    expect(path.startsWith('M')).toBe(true);
    expect(path.includes('Q')).toBe(true);
    expect(path.endsWith('Z')).toBe(true);
  });

  it('computes living eye positions, capsule dimensions, and tilt in degrees', () => {
    const u = 48 * 0.4;
    const eyes = computeLivingBlobbieEyes(DEFAULT_BLOBBIE_CONFIG, u);

    expect(eyes.u).toBe(u);
    expect(eyes.tiltDeg).toBeCloseTo((DEFAULT_BLOBBIE_CONFIG.tilt * 180) / Math.PI, 1);
    expect(eyes.leftEye.baseX).toBeLessThan(0);
    expect(eyes.rightEye.baseX).toBeGreaterThan(0);
    expect(eyes.leftEye.width).toBeGreaterThan(0);
    expect(eyes.leftEye.height).toBeGreaterThan(eyes.leftEye.width);
  });

  it('randomizes avatar colors across BLOBBIE_PALETTE when no fixed color is provided', () => {
    const pickedColors = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const config = createRandomBlobbieConfig();
      expect(BLOBBIE_PALETTE).toContain(config.color);
      pickedColors.add(config.color);
    }
    // Across 30 random calls, multiple distinct palette colors should be chosen
    expect(pickedColors.size).toBeGreaterThan(1);
  });

  it('respects fixed color parameter when explicitly provided', () => {
    const config = createRandomBlobbieConfig('#0e72e8');
    expect(config.color).toBe('#0e72e8');
  });

  it('safely normalizes partial or invalid avatar json', () => {
    const fallback = DEFAULT_BLOBBIE_CONFIG;
    expect(normalizeBlobbieConfig(undefined, fallback)).toBe(fallback);
    expect(normalizeBlobbieConfig({ invalid: true }, fallback)).toBe(fallback);

    const validPartial = { color: '#00a05a', sides: 4 };
    const normalized = normalizeBlobbieConfig(validPartial, fallback);
    expect(normalized.color).toBe('#00a05a');
    expect(normalized.sides).toBe(4);
    expect(normalized.round).toBe(fallback.round);
  });
});
