// src/shared/components/useBlobbieAvatarPresenter.ts
// Headless living avatar presenter: breathing, gaze wandering, blinking & pop-on-tap.
// Faithfully ports vector dynamics from Blobbies living generator to Reanimated.

import { useEffect, useRef, useMemo, useCallback } from 'react';
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import type { BlobbieConfig } from '../domain/types';
import {
  computeNormalizedBlobbiePoints,
  generateLivingBlobbiePath,
  computeLivingBlobbieEyes,
} from '../utils/blobbie.utils';
import { LIVING_AVATAR } from '../constants/constants';
import { triggerLightHaptic } from '../utils/haptics.utils';

export type BlobbieAvatarMode = 'idle' | 'thinking' | 'hero' | 'static';

export function useBlobbieAvatarPresenter(
  config: BlobbieConfig,
  size: number,
  mode: BlobbieAvatarMode = 'idle',
  onPressProp?: () => void,
) {
  const u = size * LIVING_AVATAR.UNIT_SCALE_FACTOR;
  const isStatic = mode === 'static';

  const points = useMemo(() => computeNormalizedBlobbiePoints(config), [config]);
  const bodyPath = useMemo(() => generateLivingBlobbiePath(points, u), [points, u]);
  const eyes = useMemo(() => computeLivingBlobbieEyes(config, u), [config, u]);

  const breathScale = useSharedValue(1);
  const bobY = useSharedValue(0);
  const gazeX = useSharedValue(0);
  const gazeY = useSharedValue(0);
  const leftEyeScaleY = useSharedValue(1);
  const rightEyeScaleY = useSharedValue(1);
  const popScale = useSharedValue(1);

  const gazeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isStatic) return;

    const cycleMs =
      mode === 'thinking'
        ? LIVING_AVATAR.BREATH_DURATION_THINKING_MS
        : LIVING_AVATAR.BREATH_DURATION_IDLE_MS;
    const half = cycleMs / 2;

    breathScale.value = withRepeat(
      withSequence(
        withTiming(1 + LIVING_AVATAR.BREATH_SCALE_AMP, {
          duration: half,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(1 - LIVING_AVATAR.BREATH_SCALE_AMP, {
          duration: half,
          easing: Easing.inOut(Easing.sin),
        }),
      ),
      -1,
      true,
    );

    bobY.value = withRepeat(
      withSequence(
        withTiming(LIVING_AVATAR.BREATH_BOB_AMP, {
          duration: half * 1.15,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(-LIVING_AVATAR.BREATH_BOB_AMP, {
          duration: half * 1.15,
          easing: Easing.inOut(Easing.sin),
        }),
      ),
      -1,
      true,
    );

    const scheduleGaze = () => {
      const delay =
        LIVING_AVATAR.GAZE_WANDER_MIN_MS +
        Math.random() * (LIVING_AVATAR.GAZE_WANDER_MAX_MS - LIVING_AVATAR.GAZE_WANDER_MIN_MS);
      gazeTimerRef.current = setTimeout(() => {
        if (Math.random() < 0.3) {
          gazeX.value = withTiming(0, { duration: 320 });
          gazeY.value = withTiming(0, { duration: 320 });
        } else {
          const angle = Math.random() * Math.PI * 2;
          const amp = 0.45 + Math.random() * 0.55;
          gazeX.value = withTiming(Math.cos(angle) * amp, {
            duration: 360,
            easing: Easing.out(Easing.cubic),
          });
          gazeY.value = withTiming(Math.sin(angle) * 0.7 * amp, {
            duration: 360,
            easing: Easing.out(Easing.cubic),
          });
        }
        scheduleGaze();
      }, delay);
    };

    const scheduleBlink = () => {
      const delay =
        LIVING_AVATAR.BLINK_MIN_MS +
        Math.random() * (LIVING_AVATAR.BLINK_MAX_MS - LIVING_AVATAR.BLINK_MIN_MS);
      blinkTimerRef.current = setTimeout(() => {
        const isDouble = Math.random() < 0.2;
        leftEyeScaleY.value = withSequence(
          withTiming(0.08, { duration: LIVING_AVATAR.BLINK_CLOSE_MS }),
          withTiming(1, { duration: LIVING_AVATAR.BLINK_OPEN_MS }),
        );
        rightEyeScaleY.value = withSequence(
          withTiming(0.08, { duration: LIVING_AVATAR.BLINK_CLOSE_MS }),
          withTiming(1, { duration: LIVING_AVATAR.BLINK_OPEN_MS }),
        );
        if (isDouble) {
          setTimeout(() => {
            leftEyeScaleY.value = withSequence(
              withTiming(0.08, { duration: 65 }),
              withTiming(1, { duration: 110 }),
            );
            rightEyeScaleY.value = withSequence(
              withTiming(0.08, { duration: 65 }),
              withTiming(1, { duration: 110 }),
            );
          }, 230);
        }
        scheduleBlink();
      }, delay);
    };

    scheduleGaze();
    scheduleBlink();

    return () => {
      if (gazeTimerRef.current) clearTimeout(gazeTimerRef.current);
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    };
  }, [isStatic, mode, breathScale, bobY, gazeX, gazeY, leftEyeScaleY, rightEyeScaleY]);

  const onPress = useCallback(() => {
    triggerLightHaptic();
    popScale.value = withSequence(
      withSpring(1.22, { damping: 9, stiffness: 280 }),
      withSpring(1, { damping: 11, stiffness: 220 }),
    );
    rightEyeScaleY.value = withSequence(
      withTiming(0.08, { duration: 75 }),
      withTiming(1, { duration: 130 }),
    );
    if (onPressProp) {
      onPressProp();
    }
  }, [popScale, rightEyeScaleY, onPressProp]);

  const sp = config.sp ?? 0.35;

  const bodyAnimatedStyle = useAnimatedStyle(() => {
    const popDiff = popScale.value - 1;
    return {
      transform: [
        { translateX: gazeX.value * 0.04 * u },
        { translateY: bobY.value + gazeY.value * 0.03 * u },
        { scaleX: breathScale.value * (1 + 0.12 * popDiff) },
        { scaleY: breathScale.value * (1 - 0.08 * popDiff) },
      ],
    };
  });

  const leftEyeAnimatedStyle = useAnimatedStyle(() => {
    const gx = gazeX.value;
    const gy = gazeY.value;
    const deltaX = (gx * 0.16 + (0.25 * Math.abs(gx) * sp) / 2) * u;
    const deltaY = gy * 0.12 * u;
    const far = 1 + 0.14 * gx;
    return {
      transform: [
        { translateX: deltaX },
        { translateY: deltaY },
        { rotate: `${eyes.tiltDeg}deg` },
        { scaleX: Math.max(0.65, far) },
        { scaleY: leftEyeScaleY.value },
      ],
    };
  });

  const rightEyeAnimatedStyle = useAnimatedStyle(() => {
    const gx = gazeX.value;
    const gy = gazeY.value;
    const deltaX = (gx * 0.16 - (0.25 * Math.abs(gx) * sp) / 2) * u;
    const deltaY = gy * 0.12 * u;
    const far = 1 - 0.14 * gx;
    return {
      transform: [
        { translateX: deltaX },
        { translateY: deltaY },
        { rotate: `${eyes.tiltDeg}deg` },
        { scaleX: Math.max(0.65, far) },
        { scaleY: rightEyeScaleY.value },
      ],
    };
  });

  return {
    u,
    bodyPath,
    eyes,
    bodyAnimatedStyle,
    leftEyeAnimatedStyle,
    rightEyeAnimatedStyle,
    onPress,
  };
}
