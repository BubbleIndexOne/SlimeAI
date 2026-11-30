// src/shared/hooks/useRefreshOnFocus.ts
// Standardized React Native hook to refetch stale queries whenever a screen regains focus in Expo Router / React Navigation.

import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';

export function useRefreshOnFocus(refetch: () => void | Promise<unknown>) {
  const isFirstRun = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (isFirstRun.current) {
        isFirstRun.current = false;
        return;
      }
      refetch();
    }, [refetch]),
  );
}
