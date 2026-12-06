// src/features/marketplace/presenters/useExplorePresenter.ts
// Headless presenter for Marketplace Explore screen:
// search, category chips, sort, infinite scroll, 1-tap atomic install, post-install connector prompt.

import { useState, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useMarketplaceAgents } from '../hooks/useMarketplaceAgents';
import { useInstallMarketplaceAgentMutation } from '../hooks/useMarketplaceMutations';
import type {
  MarketplaceAgentSummary,
  MarketplaceAgentInstallResponse,
} from '../schemas/marketplace.schemas';
import { useRefreshOnFocus } from '../../../shared/hooks/useRefreshOnFocus';
import { MARKETPLACE_SORT_OPTIONS, CHAT_UX } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerLightHaptic, triggerMediumHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export function useExplorePresenter() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<typeof MARKETPLACE_SORT_OPTIONS[number]>('popular');
  const [installingId, setInstallingId] = useState<string | null>(null);
  const [postInstallResult, setPostInstallResult] = useState<MarketplaceAgentInstallResponse | null>(null);
  const [activeConnectorType, setActiveConnectorType] = useState<'postgres' | 'slack' | null>(null);

  const connectorSetupSheetRef = useRef<BottomSheetModal>(null);
  const connectorConfigSheetRef = useRef<BottomSheetModal>(null);

  const {
    agents,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    isError,
    fetchNextPage,
    refetch,
  } = useMarketplaceAgents({
    q: searchQuery.trim() || undefined,
    category: selectedCategory === 'All' ? undefined : selectedCategory,
    sort: sortBy,
  });

  useRefreshOnFocus(refetch);

  const installMutation = useInstallMarketplaceAgentMutation();

  const onSelectCategory = useCallback((cat: string) => {
    triggerLightHaptic();
    setSelectedCategory(cat);
  }, []);

  const onSelectSort = useCallback((sort: typeof MARKETPLACE_SORT_OPTIONS[number]) => {
    triggerLightHaptic();
    setSortBy(sort);
  }, []);

  const onOpenDetail = useCallback((agent: MarketplaceAgentSummary) => {
    triggerLightHaptic();
    router.push({ pathname: '/modal/marketplace/[id]', params: { id: agent.id } });
  }, [router]);

  const startChatWithInstalledAgent = useCallback((installedAgentId: string) => {
    router.push({
      pathname: '/chat/[chatId]',
      params: { chatId: CHAT_UX.DRAFT_CHAT_ID, agentId: installedAgentId },
    });
  }, [router]);

  const onInstallAgent = useCallback(async (agentId: string) => {
    if (installingId) return;
    triggerMediumHaptic();
    setInstallingId(agentId);

    try {
      const result = await installMutation.mutateAsync(agentId);
      triggerSuccessHaptic();

      if (result.needs_connector_setup.length > 0) {
        setPostInstallResult(result);
        connectorSetupSheetRef.current?.present();
      } else {
        const installedId = String(result.agent.id ?? '');
        if (installedId) {
          startChatWithInstalledAgent(installedId);
        }
      }
    } catch (err) {
      triggerErrorHaptic();
      Alert.alert(
        'Install failed',
        err instanceof ApiError ? err.message : 'Unable to install this agent.',
      );
    } finally {
      setInstallingId(null);
    }
  }, [installingId, installMutation, startChatWithInstalledAgent]);

  const onChatAfterConnectorPrompt = useCallback(() => {
    connectorSetupSheetRef.current?.dismiss();
    const installedId = String(postInstallResult?.agent?.id ?? '');
    if (installedId) {
      startChatWithInstalledAgent(installedId);
    }
  }, [postInstallResult, startChatWithInstalledAgent]);

  const onGoToConnectorSettings = useCallback(() => {
    connectorSetupSheetRef.current?.dismiss();
    const first = postInstallResult?.needs_connector_setup[0];
    const type = first?.connector_type === 'slack' ? 'slack' : 'postgres';
    setActiveConnectorType(type);
    requestAnimationFrame(() => {
      connectorConfigSheetRef.current?.present();
    });
  }, [postInstallResult]);

  const onCloseConnectorConfigSheet = useCallback(() => {
    connectorConfigSheetRef.current?.dismiss();
  }, []);

  const onDismissConnectorConfigSheet = useCallback(() => {
    setActiveConnectorType(null);
  }, []);

  const onLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return {
    agents,
    isLoading,
    isFetchingNextPage,
    isError,
    searchQuery,
    selectedCategory,
    sortBy,
    installingId,
    postInstallResult,
    activeConnectorType,
    connectorSetupSheetRef,
    connectorConfigSheetRef,
    onSearchChange: setSearchQuery,
    onSelectCategory,
    onSelectSort,
    onOpenDetail,
    onInstallAgent,
    onChatAfterConnectorPrompt,
    onGoToConnectorSettings,
    onCloseConnectorConfigSheet,
    onDismissConnectorConfigSheet,
    onLoadMore,
    onRefresh: refetch,
  };
}
