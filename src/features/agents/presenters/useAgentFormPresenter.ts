// src/features/agents/presenters/useAgentFormPresenter.ts
// Headless presenter for Create / Edit Agent modal page.

import { useState, useCallback, useEffect, useRef, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import {
  CreateAgentRequestSchema,
  UpdateAgentRequestSchema,
  type AgentResponse,
  type BlobbieConfig,
} from '../schemas/agents.schemas';
import { useAgentsList } from '../hooks/useAgentsList';
import { useCreateAgentMutation, useUpdateAgentMutation } from '../hooks/useAgentMutations';
import { providerRegistry } from '../../credentials/services/ProviderRegistry';
import {
  DEFAULT_AGENT_MODEL,
  DEFAULT_BLOBBIE_CONFIG,
  type SupportedProvider,
} from '../../../shared/constants/models.constants';
import { createRandomBlobbieConfig } from '../../../shared/utils/blobbie.utils';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerLightHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export function useAgentFormPresenter(
  editingAgentId?: string | null,
  onCloseProp?: () => void,
) {
  const router = useRouter();
  const descriptionRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const systemPromptRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const { agents } = useAgentsList();
  const editingAgent: AgentResponse | null = editingAgentId
    ? (agents.find((a) => a.id === editingAgentId) ?? null)
    : null;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [provider, setProvider] = useState<SupportedProvider>(DEFAULT_AGENT_MODEL.PROVIDER);
  const [modelId, setModelId] = useState<string>(DEFAULT_AGENT_MODEL.MODEL_ID);
  const [avatar, setAvatar] = useState<BlobbieConfig>(DEFAULT_BLOBBIE_CONFIG);
  const [connectors, setConnectors] = useState<Array<'postgres' | 'slack'>>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [, setRegistryTick] = useState(0);

  useEffect(() => {
    void providerRegistry.hydrate();
    return providerRegistry.subscribe(() => setRegistryTick((t) => t + 1));
  }, []);

  const createMutation = useCreateAgentMutation();
  const updateMutation = useUpdateAgentMutation();

  const closeModal = useCallback(() => {
    if (onCloseProp) {
      onCloseProp();
      return;
    }
    router.back();
  }, [onCloseProp, router]);

  useEffect(() => {
    if (editingAgent) {
      setName(editingAgent.name);
      setDescription(editingAgent.description);
      setSystemPrompt(editingAgent.system_prompt);
      const validProvider = (providerRegistry.getProvider(editingAgent.model_provider)
        ? editingAgent.model_provider
        : DEFAULT_AGENT_MODEL.PROVIDER) as SupportedProvider;
      setProvider(validProvider);
      setModelId(editingAgent.model_id);
      setAvatar(editingAgent.avatar);
      setConnectors(editingAgent.attached_connectors);
    } else {
      setName('');
      setDescription('');
      setSystemPrompt('');
      setProvider(DEFAULT_AGENT_MODEL.PROVIDER);
      setModelId(DEFAULT_AGENT_MODEL.MODEL_ID);
      setAvatar(createRandomBlobbieConfig());
      setConnectors([]);
    }
    setErrorMessage(null);
  }, [editingAgent]);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const isEditMode = editingAgent !== null;
  const availableProviders = providerRegistry.listProviders();
  const availableModels = providerRegistry.getModelsForProvider(provider);

  const onSelectProvider = useCallback((nextProvider: SupportedProvider) => {
    triggerLightHaptic();
    setProvider(nextProvider);
    const defaultModel = providerRegistry.getModelsForProvider(nextProvider)[0]?.id ?? '';
    setModelId(defaultModel);
  }, []);

  const onRandomizeAvatar = useCallback(() => {
    triggerLightHaptic();
    setAvatar(() => createRandomBlobbieConfig());
  }, []);

  const onSelectAvatarColor = useCallback((color: string) => {
    triggerLightHaptic();
    setAvatar((prev) => ({ ...prev, color }));
  }, []);

  const onToggleConnector = useCallback((connector: 'postgres' | 'slack') => {
    triggerLightHaptic();
    setConnectors((prev) =>
      prev.includes(connector) ? prev.filter((c) => c !== connector) : [...prev, connector],
    );
  }, []);

  const onSubmit = useCallback(async () => {
    setErrorMessage(null);
    const payload = {
      name: name.trim(),
      description: description.trim(),
      system_prompt: systemPrompt.trim(),
      model_provider: provider,
      model_id: modelId.trim() || DEFAULT_AGENT_MODEL.MODEL_ID,
      avatar,
      attached_connectors: connectors,
    };

    try {
      if (editingAgent) {
        const parsed = UpdateAgentRequestSchema.safeParse(payload);
        if (!parsed.success) {
          setErrorMessage(parsed.error.issues[0]?.message ?? 'Invalid agent details');
          return;
        }
        await updateMutation.mutateAsync({ id: editingAgent.id, body: parsed.data });
      } else {
        const parsed = CreateAgentRequestSchema.safeParse(payload);
        if (!parsed.success) {
          setErrorMessage(parsed.error.issues[0]?.message ?? 'Invalid agent details');
          return;
        }
        await createMutation.mutateAsync(parsed.data);
      }
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setErrorMessage(err instanceof ApiError ? err.message : 'Failed to save agent.');
    }
  }, [
    name, description, systemPrompt, provider, modelId,
    avatar, connectors, editingAgent, updateMutation, createMutation, closeModal,
  ]);

  return {
    name,
    description,
    systemPrompt,
    provider,
    modelId,
    avatar,
    connectors,
    availableProviders,
    availableModels,
    isEditMode,
    isSubmitting,
    errorMessage,
    canSubmit: name.trim().length > 0 && !isSubmitting,
    onNameChange: setName,
    onDescriptionChange: setDescription,
    onSystemPromptChange: setSystemPrompt,
    descriptionRef,
    systemPromptRef,
    onFocusDescription: () => descriptionRef.current?.focus(),
    onFocusSystemPrompt: () => systemPromptRef.current?.focus(),
    onModelIdChange: setModelId,
    onSelectProvider,
    onRandomizeAvatar,
    onSelectAvatarColor,
    onToggleConnector,
    onSubmit,
  };
}
