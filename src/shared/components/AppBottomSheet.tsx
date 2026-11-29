// src/shared/components/AppBottomSheet.tsx
// Unified frosted blocking bottom-sheet container for compact contextual overlays.

import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useThemedStyles } from '../../providers/ThemeProvider';
import { BlockingBackdrop } from './BlockingBackdrop';
import { RADII, type ThemePalette } from '../constants/theme.constants';

interface AppBottomSheetProps {
  sheetRef: React.RefObject<BottomSheetModal | null>;
  snapPoints: readonly string[] | string[];
  keyboardBehavior?: 'interactive' | 'extend' | 'fillParent';
  onDismiss?: () => void;
  children: React.ReactNode;
}

export function AppBottomSheet({
  sheetRef,
  snapPoints,
  keyboardBehavior = 'interactive',
  onDismiss,
  children,
}: AppBottomSheetProps): React.JSX.Element {
  const styles = useThemedStyles(createStyles);
  const memoizedSnapPoints = useMemo(() => [...snapPoints], [snapPoints]);

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={memoizedSnapPoints}
      backdropComponent={BlockingBackdrop}
      backgroundStyle={styles.sheetBg}
      handleIndicatorStyle={styles.handle}
      keyboardBehavior={keyboardBehavior}
      keyboardBlurBehavior="restore"
      onDismiss={onDismiss}
      enablePanDownToClose
    >
      {children}
    </BottomSheetModal>
  );
}

const createStyles = (colors: ThemePalette) =>
  StyleSheet.create({
    sheetBg: {
      backgroundColor: colors.SURFACE,
      borderTopLeftRadius: RADII.XL,
      borderTopRightRadius: RADII.XL,
      borderTopWidth: 1,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: colors.GLASS_BORDER,
    },
    handle: {
      backgroundColor: colors.SHEET_HANDLE,
      width: 40,
      height: 4,
    },
  });
