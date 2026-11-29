// src/shared/utils/blobbie.utils.ts
// Pure SVG geometry & randomizer utilities for BlobbieConfig avatars.

import type { BlobbieConfig } from '../domain/types';
import { BLOBBIE_PALETTE } from '../constants/theme.constants';
import { BLOBBIE } from '../constants/constants';

export interface BlobbieEyeGeometry {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface BlobbieRenderData {
  path: string;
  viewBox: string;
  leftEye: BlobbieEyeGeometry;
  rightEye: BlobbieEyeGeometry;
  fill: string;
}

export interface LivingBlobbieEyes {
  u: number;
  tiltDeg: number;
  leftEye: {
    baseX: number;
    baseY: number;
    width: number;
    height: number;
    rx: number;
  };
  rightEye: {
    baseX: number;
    baseY: number;
    width: number;
    height: number;
    rx: number;
  };
}

export function computeNormalizedBlobbiePoints(p: BlobbieConfig): Float32Array {
  const N = 96;
  const TAU = Math.PI * 2;
  const a = new Float32Array(N * 2);
  const cosRot = Math.cos(p.rot);
  const sinRot = Math.sin(p.rot);
  let mx = 0;

  for (let i = 0; i < N; i++) {
    const t = (i / N) * TAU;
    let r = 1;
    if (p.sides >= 3) {
      const q = TAU / p.sides;
      const m = (((t + 1.5708) % q) + q) % q - q / 2;
      r = Math.cos(Math.PI / p.sides) / Math.cos(m);
      r += (1 - r) * p.round;
    }
    r *= 1 + p.bumps * Math.cos(6 * t + 1);
    const d = Math.atan2(Math.sin(t - p.pa), Math.cos(t - p.pa));
    r += p.point * Math.exp((-d * d) / 0.3);
    const x = r * Math.cos(t) * p.sx;
    const y = r * Math.sin(t) * p.sy;
    a[2 * i] = x * cosRot - y * sinRot;
    a[2 * i + 1] = x * sinRot + y * cosRot;
    mx = Math.max(mx, Math.hypot(a[2 * i], a[2 * i + 1]));
  }

  const norm = mx > 0 ? mx : 1;
  for (let i = 0; i < a.length; i++) {
    a[i] /= norm;
  }
  return a;
}

export function generateLivingBlobbiePath(a: Float32Array, u: number): string {
  const N = 96;
  const X = (i: number) => a[(i % N) * 2] * u;
  const Y = (i: number) => a[(i % N) * 2 + 1] * u;

  const x0 = (X(0) + X(1)) / 2;
  const y0 = (Y(0) + Y(1)) / 2;
  let d = `M ${x0.toFixed(2)} ${y0.toFixed(2)}`;

  for (let i = 1; i <= N; i++) {
    const cx = X(i);
    const cy = Y(i);
    const ex = (X(i) + X(i + 1)) / 2;
    const ey = (Y(i) + Y(i + 1)) / 2;
    d += ` Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}`;
  }

  return `${d} Z`;
}

export function computeLivingBlobbieEyes(p: BlobbieConfig, u: number): LivingBlobbieEyes {
  const es = p.es ?? 1.0;
  const sp = p.sp ?? 0.35;
  const fx = p.fx ?? 0;
  const fy = p.fy ?? -0.05;
  const tilt = p.tilt ?? 0.1;

  const width = Math.max(2.4, 0.15 * es * u);
  const height = Math.max(3.8, 0.42 * es * u);
  const rx = width / 2;

  const leftX = (fx - sp / 2) * u;
  const rightX = (fx + sp / 2) * u;
  const baseY = fy * u;

  return {
    u,
    tiltDeg: (tilt * 180) / Math.PI,
    leftEye: { baseX: leftX, baseY, width, height, rx },
    rightEye: { baseX: rightX, baseY, width, height, rx },
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function computeRadialRadius(angle: number, config: BlobbieConfig, radius: number): number {
  const { sides, round, bumps, point, pa } = config;
  let baseR = radius * 0.72;

  if (sides >= 3) {
    const sector = (Math.PI * 2) / sides;
    const localAngle = ((angle % sector) + sector) % sector - sector / 2;
    const polyR = Math.cos(sector / 2) / Math.max(0.4, Math.cos(localAngle));
    baseR *= lerp(polyR, 1, round);
  }

  const bumpWave = Math.cos(angle * 5) * bumps * radius * 1.4;
  const angleDiff = Math.cos(angle - pa);
  const pointPull = angleDiff > 0 ? Math.pow(angleDiff, 3) * point * radius * 0.55 : 0;
  return baseR + bumpWave + pointPull;
}

export function generateBlobbiePath(config: BlobbieConfig, size: number): string {
  const STEPS = 72;
  const center = size / 2;
  const radius = size * 0.48;
  const cosRot = Math.cos(config.rot);
  const sinRot = Math.sin(config.rot);
  const points: string[] = [];

  for (let i = 0; i < STEPS; i++) {
    const angle = (i / STEPS) * Math.PI * 2;
    const r = computeRadialRadius(angle, config, radius);
    const lx = r * Math.cos(angle) * config.sx;
    const ly = r * Math.sin(angle) * config.sy;
    const x = center + lx * cosRot - ly * sinRot;
    const y = center + lx * sinRot + ly * cosRot;
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return `${points.join(' ')} Z`;
}

export function computeBlobbieRenderData(config: BlobbieConfig, size: number): BlobbieRenderData {
  const center = size / 2;
  const faceX = center + config.fx * size * 0.4;
  const faceY = center + config.fy * size * 0.4;
  const eyeOffset = config.sp * size * 0.35;
  const eyeRadiusX = Math.max(1.8, size * 0.055 * config.es);
  const eyeRadiusY = Math.max(2.0, eyeRadiusX * (1.15 - Math.abs(config.tilt) * 0.2));
  const tiltShift = config.tilt * size * 0.05;

  return {
    path: generateBlobbiePath(config, size),
    viewBox: `0 0 ${size} ${size}`,
    leftEye: { cx: faceX - eyeOffset, cy: faceY - tiltShift, rx: eyeRadiusX, ry: eyeRadiusY },
    rightEye: { cx: faceX + eyeOffset, cy: faceY + tiltShift, rx: eyeRadiusX, ry: eyeRadiusY },
    fill: config.color,
  };
}

function randRange(min: number, max: number): number {
  return Number((min + Math.random() * (max - min)).toFixed(2));
}

export function createRandomBlobbieConfig(color?: string): BlobbieConfig {
  const sidesList = BLOBBIE.SIDES_OPTIONS;
  const sides = sidesList[Math.floor(Math.random() * sidesList.length)];
  const pickedColor = color ?? BLOBBIE_PALETTE[Math.floor(Math.random() * BLOBBIE_PALETTE.length)];

  return {
    sides,
    round: randRange(0.45, BLOBBIE.ROUND_MAX),
    bumps: randRange(BLOBBIE.BUMPS_MIN, 0.08),
    point: randRange(0.05, 0.35),
    pa: randRange(BLOBBIE.PA_MIN, BLOBBIE.PA_MAX),
    sx: randRange(0.9, 1.15),
    sy: randRange(0.9, 1.15),
    rot: randRange(-0.4, 0.4),
    color: pickedColor,
    es: randRange(0.85, 1.25),
    tilt: randRange(-0.25, 0.35),
    sp: randRange(0.25, 0.45),
    fx: randRange(-0.1, 0.1),
    fy: randRange(-0.18, 0.05),
  };
}

export function normalizeBlobbieConfig(
  raw: Record<string, unknown> | BlobbieConfig | undefined,
  fallback: BlobbieConfig,
): BlobbieConfig {
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as Partial<BlobbieConfig>;
  if (typeof candidate.color !== 'string' || typeof candidate.sides !== 'number') {
    return fallback;
  }
  return { ...fallback, ...candidate };
}
