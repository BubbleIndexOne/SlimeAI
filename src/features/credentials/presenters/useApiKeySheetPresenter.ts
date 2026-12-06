// src/features/credentials/presenters/useApiKeySheetPresenter.ts
// Headless presenter for 3-tier BYOK API Key sheet (Session RAM | Device Keystore | Account Vault).

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {
  useCredentialsList,
  useSaveCredentialMutation,
  useDeleteCredentialMutation,
  useTestCredentialMutation,
} from '../hooks/useCredentialsList';
import { useLocalCredentials } from '../hooks/useLocalCredentials';
import { sessionKeyStore } from '../services/SessionKeyStore';
import { localKeyVaultService } from '../services/LocalKeyVaultService';
import { directProviderClient } from '../services/DirectProviderClient';
import { providerRegistry } from '../services/ProviderRegistry';
import { SaveModelCredentialSchema, type CredentialProvider } from '../schemas/credentials.schemas';
import { KEY_STORAGE_MODES, MODAL_UX, type KeyStorageMode } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import {
  triggerLightHaptic,
  triggerSuccessHaptic,
  triggerErrorHaptic,
} from '../../../shared/utils/haptics.utils';

export function useApiKeySheetPresenter(
  provider: CredentialProvider | null,
  hasExistingProp?: boolean,
  onCloseProp?: () => void,
) {
  const router = useRouter();
  const biometricAvailable = localKeyVaultService.canUseBiometrics();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [storageMode, setStorageMode] = useState<KeyStorageMode>('device');
  const [biometricLocked, setBiometricLocked] = useState(biometricAvailable);
  const [verifyBeforeSave, setVerifyBeforeSave] = useState(true);
  const [localBusy, setLocalBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { credentials } = useCredentialsList();
  const { getSessionPreview, hasSessionKey, getDeviceMeta, hasNeedsAttention } = useLocalCredentials();
  const saveMutation = useSaveCredentialMutation();
  const deleteMutation = useDeleteCredentialMutation();
  const testMutation = useTestCredentialMutation();

  const existingVault = provider ? credentials.find((c) => c.provider === provider) : undefined;
  const existingDevice = provider ? getDeviceMeta(provider) : null;
  const existingSession = provider ? hasSessionKey(provider) : false;
  const existingSessionPreview = provider ? getSessionPreview(provider) : null;
  const needsAttention = provider ? hasNeedsAttention(provider) : false;

  const hasExisting =
    hasExistingProp ?? Boolean(existingSession || existingDevice || existingVault);

  useEffect(() => {
    setApiKey('');
    setShowKey(false);
    setFeedback(null);
    if (existingSession) setStorageMode('session');
    else if (existingDevice) {
      setStorageMode('device');
      setBiometricLocked(existingDevice.biometricLocked && biometricAvailable);
    } else if (existingVault) {
      setStorageMode('vault');
    } else {
      setStorageMode('device');
      setBiometricLocked(biometricAvailable);
    }
    return () => {
      setApiKey('');
    };
  }, [provider, existingSession, existingDevice, existingVault, biometricAvailable]);

  const closeModal = useCallback(() => {
    setApiKey('');
    if (onCloseProp) {
      onCloseProp();
      return;
    }
    router.back();
  }, [onCloseProp, router]);

  const providerConfig = provider ? providerRegistry.getProvider(provider) : null;
  const availableModes = providerConfig && !providerConfig.supportsAccountVault
    ? (['session', 'device'] as const)
    : KEY_STORAGE_MODES;
  const isBusy =
    localBusy || saveMutation.isPending || deleteMutation.isPending || testMutation.isPending;
  const formatHint = providerConfig?.keyHint ?? '';
  const providerLabel = providerConfig?.label ?? provider ?? 'AI Provider';

  const securityNote =
    storageMode === 'session'
      ? MODAL_UX.SESSION_SECURITY_NOTE
      : storageMode === 'device'
        ? MODAL_UX.DEVICE_SECURITY_NOTE
        : MODAL_UX.VAULT_SECURITY_NOTE;

  const existingSummary = existingSession
    ? `Session RAM: ${existingSessionPreview ?? 'Active'}`
    : existingDevice
      ? `Device Keystore${existingDevice.biometricLocked ? ' (Biometric)' : ''}: ${existingDevice.preview}`
      : existingVault
        ? `Account Vault: ${existingVault.preview ?? 'Configured'}`
        : 'Not configured yet';

  const onSelectMode = useCallback((mode: KeyStorageMode) => {
    triggerLightHaptic();
    setStorageMode(mode);
    setFeedback(null);
  }, []);

  const onSmartPaste = useCallback(async () => {
    triggerLightHaptic();
    const clip = await Clipboard.getStringAsync();
    if (clip?.trim()) {
      setApiKey(clip.trim());
      setFeedback(null);
    }
  }, []);

  const onSaveAndVerify = useCallback(async () => {
    if (!provider) return;
    setFeedback(null);
    const trimmed = apiKey.trim();
    const parsed = SaveModelCredentialSchema.safeParse({ apiKey: trimmed });
    if (!parsed.success) {
      setFeedback({ type: 'error', text: 'Please enter a valid API key.' });
      return;
    }

    const fmt = directProviderClient.validateFormat(provider, trimmed);
    if (!fmt.valid) {
      setFeedback({ type: 'error', text: fmt.error ?? 'Invalid key format.' });
      return;
    }

    if (storageMode === 'vault') {
      try {
        const res = await saveMutation.mutateAsync({
          provider,
          body: parsed.data,
          verify: verifyBeforeSave,
        });
        sessionKeyStore.clearNeedsAttention(provider);
        triggerSuccessHaptic();
        setFeedback({ type: 'success', text: res.message });
        setApiKey('');
        closeModal();
      } catch (err) {
        triggerErrorHaptic();
        setFeedback({
          type: 'error',
          text: err instanceof ApiError ? err.message : 'Verification failed.',
        });
      }
      return;
    }

    setLocalBusy(true);
    try {
      let verifiedAt: string | null = null;
      if (verifyBeforeSave) {
        const check = await directProviderClient.verifyKey(provider, trimmed);
        if (!check.ok) {
          triggerErrorHaptic();
          setFeedback({ type: 'error', text: check.message });
          return;
        }
        verifiedAt = new Date().toISOString();
      }

      if (storageMode === 'session') {
        sessionKeyStore.setKey(provider, trimmed);
      } else {
        const preview = directProviderClient.maskPreview(provider, trimmed);
        await localKeyVaultService.saveKey(provider, trimmed, preview, biometricLocked, verifiedAt);
        sessionKeyStore.clearNeedsAttention(provider);
      }

      triggerSuccessHaptic();
      setApiKey('');
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to store local key.',
      });
    } finally {
      setLocalBusy(false);
    }
  }, [
    provider, apiKey, storageMode, verifyBeforeSave, biometricLocked,
    saveMutation, closeModal,
  ]);

  const onTestStored = useCallback(async () => {
    if (!provider) return;
    setFeedback(null);
    if (existingSession || existingDevice) {
      setLocalBusy(true);
      try {
        const key = existingSession
          ? sessionKeyStore.getKey(provider)
          : await localKeyVaultService.readKey(provider);
        if (!key) {
          setFeedback({ type: 'error', text: 'Could not unlock local key. Please re-enter it.' });
          return;
        }
        const check = await directProviderClient.verifyKey(provider, key);
        if (check.ok) {
          sessionKeyStore.clearNeedsAttention(provider);
          triggerSuccessHaptic();
          setFeedback({ type: 'success', text: check.message });
        } else {
          triggerErrorHaptic();
          setFeedback({ type: 'error', text: check.message });
        }
      } finally {
        setLocalBusy(false);
      }
      return;
    }

    try {
      const res = await testMutation.mutateAsync(provider);
      sessionKeyStore.clearNeedsAttention(provider);
      triggerSuccessHaptic();
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Test connection failed.',
      });
    }
  }, [provider, existingSession, existingDevice, testMutation]);

  const onDelete = useCallback(async () => {
    if (!provider) return;
    setFeedback(null);
    setLocalBusy(true);
    try {
      sessionKeyStore.clearKey(provider);
      if (existingDevice) {
        await localKeyVaultService.deleteKey(provider);
      }
      if (existingVault) {
        await deleteMutation.mutateAsync(provider);
      }
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Could not delete key.',
      });
    } finally {
      setLocalBusy(false);
    }
  }, [provider, existingDevice, existingVault, deleteMutation, closeModal]);

  return {
    apiKey,
    showKey,
    storageMode,
    availableModes,
    biometricAvailable,
    biometricLocked,
    verifyBeforeSave,
    formatHint,
    providerLabel,
    securityNote,
    existingSummary,
    existingPreview: existingSessionPreview ?? existingDevice?.preview ?? existingVault?.preview ?? null,
    needsAttention,
    feedback,
    isBusy,
    hasExisting,
    canSave: apiKey.trim().length > 0 && !isBusy,
    onApiKeyChange: setApiKey,
    onToggleShowKey: () => setShowKey((prev) => !prev),
    onSelectMode,
    onToggleBiometric: () => setBiometricLocked((prev) => !prev),
    onToggleVerify: () => setVerifyBeforeSave((prev) => !prev),
    onSmartPaste,
    onSaveAndVerify,
    onTestStored,
    onDelete,
  };
}
