// src/shared/components/BlobbieAvatar.tsx
// Pure declarative Living Vector Avatar renderer using react-native-svg + Reanimated.
// Faithfully matches Blobbies living avatar generator with breathing, looking around & blinking.

import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path, Ellipse } from 'react-native-svg';
import type { BlobbieConfig } from '../domain/types';
import { BLOBBIE, LIVING_AVATAR } from '../constants/constants';
import { useBlobbieAvatarPresenter, type BlobbieAvatarMode } from './useBlobbieAvatarPresenter';

interface BlobbieAvatarProps {
  config: BlobbieConfig;
  size?: number;
  mode?: BlobbieAvatarMode;
  showShadow?: boolean;
  onPress?: () => void;
}

export function BlobbieAvatar({
  config,
  size = BLOBBIE.DEFAULT_SIZE,
  mode = 'idle',
  showShadow = true,
  onPress,
}: BlobbieAvatarProps): React.JSX.Element {
  const p = useBlobbieAvatarPresenter(config, size, mode, onPress);

  const halfSize = size / 2;
  const viewBox = `${-halfSize} ${-halfSize} ${size} ${size}`;

  return (
    <Pressable
      onPress={p.onPress}
      style={[styles.container, { width: size, height: size }]}
    >
      {showShadow ? (
        <Svg width={size} height={size} style={StyleSheet.absoluteFill} viewBox={viewBox}>
          <Ellipse
            cx={0}
            cy={size * 0.38}
            rx={size * 0.26}
            ry={size * 0.07}
            fill={config.color}
            opacity={LIVING_AVATAR.SHADOW_OPACITY}
          />
        </Svg>
      ) : null}

      <Animated.View style={[StyleSheet.absoluteFill, styles.center, p.bodyAnimatedStyle]}>
        <Svg width={size} height={size} viewBox={viewBox}>
          <Path d={p.bodyPath} fill={config.color} />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[
          styles.eyeWrapper,
          {
            left: halfSize + p.eyes.leftEye.baseX - p.eyes.leftEye.width / 2,
            top: halfSize + p.eyes.leftEye.baseY - p.eyes.leftEye.height / 2,
            width: p.eyes.leftEye.width,
            height: p.eyes.leftEye.height,
          },
          p.leftEyeAnimatedStyle,
        ]}
      >
        <View
          style={[
            styles.eyePill,
            {
              width: p.eyes.leftEye.width,
              height: p.eyes.leftEye.height,
              borderRadius: p.eyes.leftEye.rx,
            },
          ]}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.eyeWrapper,
          {
            left: halfSize + p.eyes.rightEye.baseX - p.eyes.rightEye.width / 2,
            top: halfSize + p.eyes.rightEye.baseY - p.eyes.rightEye.height / 2,
            width: p.eyes.rightEye.width,
            height: p.eyes.rightEye.height,
          },
          p.rightEyeAnimatedStyle,
        ]}
      >
        <View
          style={[
            styles.eyePill,
            {
              width: p.eyes.rightEye.width,
              height: p.eyes.rightEye.height,
              borderRadius: p.eyes.rightEye.rx,
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyePill: {
    backgroundColor: '#0a0a0a',
  },
});
