// src/features/credentials/presenters/useApiKeySheetPresenter.ts
// Headless presenter for AI Provider API Key Vault modal page:
// status check, reveal toggle, clipboard smart-paste, verify & save, test, delete.

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {
  useCredentialsList,
  useSaveCredentialMutation,
  useDeleteCredentialMutation,
  useTestCredentialMutation,
} from '../hooks/useCredentialsList';
import { SaveModelCredentialSchema, type CredentialProvider } from '../schemas/credentials.schemas';
import { KEY_FORMAT_HINTS, PROVIDER_LABELS } from '../../../shared/constants/models.constants';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerLightHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export function useApiKeySheetPresenter(
  provider: CredentialProvider | null,
  hasExistingProp?: boolean,
  onCloseProp?: () => void,
) {
  const router = useRouter();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { credentials } = useCredentialsList();
  const saveMutation = useSaveCredentialMutation();
  const deleteMutation = useDeleteCredentialMutation();
  const testMutation = useTestCredentialMutation();

  const existingCred = provider ? credentials.find((c) => c.provider === provider) : undefined;
  const hasExisting = hasExistingProp ?? Boolean(existingCred);

  useEffect(() => {
    setApiKey('');
    setShowKey(false);
    setFeedback(null);
  }, [provider]);

  const closeModal = useCallback(() => {
    if (onCloseProp) {
      onCloseProp();
      return;
    }
    router.back();
  }, [onCloseProp, router]);

  const isBusy = saveMutation.isPending || deleteMutation.isPending || testMutation.isPending;
  const formatHint = provider ? KEY_FORMAT_HINTS[provider] : '';
  const providerLabel = provider ? PROVIDER_LABELS[provider] : 'AI Provider';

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
    const parsed = SaveModelCredentialSchema.safeParse({ apiKey: apiKey.trim() });
    if (!parsed.success) {
      setFeedback({ type: 'error', text: 'Please enter a valid API key.' });
      return;
    }

    try {
      const res = await saveMutation.mutateAsync({ provider, body: parsed.data, verify: true });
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
  }, [provider, apiKey, saveMutation, closeModal]);

  const onTestStored = useCallback(async () => {
    if (!provider) return;
    setFeedback(null);
    try {
      const res = await testMutation.mutateAsync(provider);
      triggerSuccessHaptic();
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Test connection failed.',
      });
    }
  }, [provider, testMutation]);

  const onDelete = useCallback(async () => {
    if (!provider) return;
    setFeedback(null);
    try {
      await deleteMutation.mutateAsync(provider);
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Could not delete key.',
      });
    }
  }, [provider, deleteMutation, closeModal]);

  return {
    apiKey,
    showKey,
    formatHint,
    providerLabel,
    existingPreview: existingCred?.preview ?? null,
    feedback,
    isBusy,
    hasExisting,
    canSave: apiKey.trim().length > 0 && !isBusy,
    onApiKeyChange: setApiKey,
    onToggleShowKey: () => setShowKey((prev) => !prev),
    onSmartPaste,
    onSaveAndVerify,
    onTestStored,
    onDelete,
  };
}
