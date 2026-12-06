// src/features/credentials/presenters/useCustomProviderSheetPresenter.ts
// Headless presenter for adding a custom OpenAI/Anthropic/Gemini-compatible LLM provider.

import { useState, useCallback, useRef, type ComponentRef } from 'react';
import type { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { providerRegistry } from '../services/ProviderRegistry';
import { CustomProviderInputSchema } from '../schemas/credentials.schemas';
import type { ApiProtocol } from '../../../shared/constants/providers.config';
import {
  triggerLightHaptic,
  triggerSuccessHaptic,
  triggerErrorHaptic,
} from '../../../shared/utils/haptics.utils';

export function useCustomProviderSheetPresenter(onClose: () => void) {
  const baseUrlRef = useRef<ComponentRef<typeof BottomSheetTextInput> | null>(null);
  const modelsRef = useRef<ComponentRef<typeof BottomSheetTextInput> | null>(null);

  const [label, setLabel] = useState('');
  const [protocol, setProtocol] = useState<ApiProtocol>('openai-chat');
  const [baseUrl, setBaseUrl] = useState('');
  const [modelsText, setModelsText] = useState('');
  const [requiresKey, setRequiresKey] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const onSelectProtocol = useCallback((next: ApiProtocol) => {
    triggerLightHaptic();
    setProtocol(next);
    setFeedback(null);
  }, []);

  const onReset = useCallback(() => {
    setLabel('');
    setProtocol('openai-chat');
    setBaseUrl('');
    setModelsText('');
    setRequiresKey(true);
    setFeedback(null);
  }, []);

  const onSave = useCallback(async () => {
    setFeedback(null);
    const models = modelsText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const parsed = CustomProviderInputSchema.safeParse({
      label,
      protocol,
      baseUrl,
      models,
      requiresKey,
    });
    if (!parsed.success) {
      triggerErrorHaptic();
      setFeedback(parsed.error.issues[0]?.message ?? 'Invalid custom provider configuration.');
      return;
    }

    setIsSaving(true);
    try {
      await providerRegistry.registerCustomProvider(parsed.data);
      triggerSuccessHaptic();
      onReset();
      onClose();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback(err instanceof Error ? err.message : 'Failed to save custom provider.');
    } finally {
      setIsSaving(false);
    }
  }, [label, protocol, baseUrl, modelsText, requiresKey, onReset, onClose]);

  return {
    label,
    protocol,
    baseUrl,
    modelsText,
    requiresKey,
    isSaving,
    feedback,
    baseUrlRef,
    modelsRef,
    canSave: label.trim().length > 0 && baseUrl.trim().length > 0 && modelsText.trim().length > 0 && !isSaving,
    onLabelChange: setLabel,
    onSelectProtocol,
    onBaseUrlChange: setBaseUrl,
    onModelsChange: setModelsText,
    onToggleRequiresKey: () => setRequiresKey((prev) => !prev),
    onFocusBaseUrl: () => (baseUrlRef.current as { focus?: () => void } | null)?.focus?.(),
    onFocusModels: () => (modelsRef.current as { focus?: () => void } | null)?.focus?.(),
    onSave,
    onReset,
  };
}
