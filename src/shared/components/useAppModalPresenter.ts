// src/shared/components/useAppModalPresenter.ts
// Headless presenter helpers for AppModalLayout and AppBottomSheet.

import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { triggerLightHaptic } from '../utils/haptics.utils';

export function useAppModalPresenter(onClose?: () => void) {
  const router = useRouter();

  const onClosePress = useCallback(() => {
    triggerLightHaptic();
    if (onClose) {
      onClose();
      return;
    }
    router.back();
  }, [onClose, router]);

  return { onClosePress };
}
