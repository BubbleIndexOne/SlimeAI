// src/features/credentials/hooks/useLocalCredentials.ts
// Reactive hook subscribing to SessionKeyStore and LocalKeyVaultService metadata.

import { useEffect, useState, useCallback } from 'react';
import type { CredentialProvider } from '../schemas/credentials.schemas';
import { sessionKeyStore } from '../services/SessionKeyStore';
import { localKeyVaultService, type LocalKeyMetadata } from '../services/LocalKeyVaultService';

export function useLocalCredentials() {
  const [, setTick] = useState(0);

  const bump = useCallback(() => {
    setTick((t) => t + 1);
  }, []);

  useEffect(() => {
    void localKeyVaultService.hydrateMetadata();
    const unsubSession = sessionKeyStore.subscribe(bump);
    const unsubLocal = localKeyVaultService.subscribe(bump);
    return () => {
      unsubSession();
      unsubLocal();
    };
  }, [bump]);

  const getSessionPreview = useCallback(
    (provider: CredentialProvider): string | null => sessionKeyStore.getPreview(provider),
    [],
  );

  const hasSessionKey = useCallback(
    (provider: CredentialProvider): boolean => sessionKeyStore.hasKey(provider),
    [],
  );

  const getDeviceMeta = useCallback(
    (provider: CredentialProvider): LocalKeyMetadata | null => localKeyVaultService.getMetadata(provider),
    [],
  );

  const hasNeedsAttention = useCallback(
    (provider: CredentialProvider): boolean => sessionKeyStore.hasNeedsAttention(provider),
    [],
  );

  return {
    getSessionPreview,
    hasSessionKey,
    getDeviceMeta,
    hasNeedsAttention,
  };
}
