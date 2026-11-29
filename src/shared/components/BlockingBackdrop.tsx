// src/shared/components/BlockingBackdrop.tsx
// Touch-blocking blurred + dimmed backdrop for compact frosted bottom-sheet overlays.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { BottomSheetBackdrop, type BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { useTheme } from '../../providers/ThemeProvider';
import { useBlurTarget } from '../../providers/BlurTargetProvider';
import { MODAL_UX } from '../constants/constants';

export function BlockingBackdrop(props: BottomSheetBackdropProps): React.JSX.Element {
  const { colors, isDark } = useTheme();
  const blurTarget = useBlurTarget();

  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      enableTouchThrough={false}
      pressBehavior="close"
      opacity={MODAL_UX.BACKDROP_OPACITY}
      style={[props.style, styles.transparentBase]}
    >
      <BlurView
        intensity={isDark ? MODAL_UX.BLUR_INTENSITY_DARK : MODAL_UX.BLUR_INTENSITY_LIGHT}
        tint={isDark ? 'dark' : 'light'}
        blurMethod={blurTarget ? 'dimezisBlurView' : 'none'}
        blurTarget={blurTarget}
        style={StyleSheet.absoluteFill}
      />
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.BACKDROP }]}
      />
    </BottomSheetBackdrop>
  );
}

const styles = StyleSheet.create({
  transparentBase: {
    backgroundColor: 'transparent',
  },
});
