// src/features/credentials/hooks/useSessionAutoLock.ts
// AppState listener that wipes biometric-unlocked RAM keys after background TTL expires.

import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { sessionKeyStore } from '../services/SessionKeyStore';
import { SECURITY_TIMEOUTS } from '../../../shared/constants/constants';

export function useSessionAutoLock(): void {
  const backgroundedAtRef = useRef<number | null>(null);

  useEffect(() => {
    const onAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        if (backgroundedAtRef.current === null) {
          backgroundedAtRef.current = Date.now();
        }
        return;
      }

      if (nextState === 'active' && backgroundedAtRef.current !== null) {
        const elapsed = Date.now() - backgroundedAtRef.current;
        backgroundedAtRef.current = null;
        if (elapsed >= SECURITY_TIMEOUTS.BIOMETRIC_CACHE_TTL_MS) {
          sessionKeyStore.clearBiometricCachedKeys();
        }
      }
    };

    const subscription = AppState.addEventListener('change', onAppStateChange);
    return () => subscription.remove();
  }, []);
}
