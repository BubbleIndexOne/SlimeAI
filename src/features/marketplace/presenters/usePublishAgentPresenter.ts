// src/features/marketplace/presenters/usePublishAgentPresenter.ts
// Headless presenter for Publish Personal Agent to Marketplace modal page.

import { useState, useCallback, useEffect, useRef, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { usePublishAgentMutation } from '../hooks/useMarketplaceMutations';
import { PublishAgentInputSchema } from '../schemas/marketplace.schemas';
import { useAgentsList } from '../../agents/hooks/useAgentsList';
import { MARKETPLACE_CATEGORIES } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

type MarketplaceCategory = typeof MARKETPLACE_CATEGORIES[number];

export function usePublishAgentPresenter(agentId?: string | null, onCloseProp?: () => void) {
  const router = useRouter();
  const descriptionRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const { agents } = useAgentsList();
  const agent = agentId ? (agents.find((a) => a.id === agentId) ?? null) : null;

  const [category, setCategory] = useState<MarketplaceCategory>('General');
  const [role, setRole] = useState('');
  const [description, setDescription] = useState('');
  const [changelog, setChangelog] = useState('Initial release');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const publishMutation = usePublishAgentMutation();

  const closeModal = useCallback(() => {
    if (onCloseProp) {
      onCloseProp();
      return;
    }
    router.back();
  }, [onCloseProp, router]);

  useEffect(() => {
    if (agent) {
      setRole(agent.description || '');
      setDescription(agent.description || '');
    }
    setErrorMessage(null);
  }, [agent]);

  const onSubmit = useCallback(async () => {
    if (!agent) return;
    setErrorMessage(null);

    const parsed = PublishAgentInputSchema.safeParse({
      source_agent_id: agent.id,
      category,
      role: role.trim() || undefined,
      description: description.trim() || undefined,
      changelog: changelog.trim() || undefined,
    });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Invalid submission');
      return;
    }

    try {
      await publishMutation.mutateAsync(parsed.data);
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setErrorMessage(err instanceof ApiError ? err.message : 'Unable to publish agent.');
    }
  }, [agent, category, role, description, changelog, publishMutation, closeModal]);

  return {
    agentName: agent?.name ?? 'Publish Agent',
    category,
    role,
    description,
    changelog,
    errorMessage,
    isSubmitting: publishMutation.isPending,
    onSelectCategory: setCategory,
    onRoleChange: setRole,
    onDescriptionChange: setDescription,
    onChangelogChange: setChangelog,
    descriptionRef,
    onFocusDescription: () => descriptionRef.current?.focus(),
    onSubmit,
  };
}
