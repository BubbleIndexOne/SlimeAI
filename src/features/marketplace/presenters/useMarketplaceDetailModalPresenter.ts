// src/features/marketplace/presenters/useMarketplaceDetailModalPresenter.ts
// Headless presenter for full-screen Marketplace Agent Detail modal page.

import { useState, useRef, useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useAgentDetailPresenter } from './useAgentDetailPresenter';
import { useInstallMarketplaceAgentMutation } from '../hooks/useMarketplaceMutations';
import type { MarketplaceAgentInstallResponse } from '../schemas/marketplace.schemas';
import { CHAT_UX } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import {
  triggerLightHaptic,
  triggerMediumHaptic,
  triggerSuccessHaptic,
  triggerErrorHaptic,
} from '../../../shared/utils/haptics.utils';

export function useMarketplaceDetailModalPresenter(agentId: string | null) {
  const router = useRouter();
  const detailState = useAgentDetailPresenter(agentId);
  const installMutation = useInstallMarketplaceAgentMutation();

  const [isInstalling, setIsInstalling] = useState(false);
  const [postInstallResult, setPostInstallResult] =
    useState<MarketplaceAgentInstallResponse | null>(null);
  const [activeConnectorType, setActiveConnectorType] = useState<'postgres' | 'slack' | null>(null);

  const connectorSetupSheetRef = useRef<BottomSheetModal>(null);
  const connectorConfigSheetRef = useRef<BottomSheetModal>(null);
  const reportSheetRef = useRef<BottomSheetModal>(null);

  const startChatWithInstalled = useCallback(
    (installedAgentId: string) => {
      router.replace({
        pathname: '/chat/[chatId]',
        params: { chatId: CHAT_UX.DRAFT_CHAT_ID, agentId: installedAgentId },
      });
    },
    [router],
  );

  const onInstall = useCallback(async () => {
    const targetId = detailState.detail?.id;
    if (!targetId || isInstalling) return;
    triggerMediumHaptic();
    setIsInstalling(true);

    try {
      const result = await installMutation.mutateAsync(targetId);
      triggerSuccessHaptic();
      if (result.needs_connector_setup.length > 0) {
        setPostInstallResult(result);
        connectorSetupSheetRef.current?.present();
        return;
      }
      const installedId = String(result.agent.id ?? '');
      if (installedId) {
        startChatWithInstalled(installedId);
      }
    } catch (err) {
      triggerErrorHaptic();
      Alert.alert(
        'Install failed',
        err instanceof ApiError ? err.message : 'Unable to install this agent.',
      );
    } finally {
      setIsInstalling(false);
    }
  }, [detailState.detail?.id, isInstalling, installMutation, startChatWithInstalled]);

  const onOpenReport = useCallback(() => {
    triggerLightHaptic();
    reportSheetRef.current?.present();
  }, []);

  const onCloseReport = useCallback(() => {
    reportSheetRef.current?.dismiss();
  }, []);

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

  const onChatAfterConnectorPrompt = useCallback(() => {
    connectorSetupSheetRef.current?.dismiss();
    const installedId = String(postInstallResult?.agent?.id ?? '');
    if (installedId) {
      startChatWithInstalled(installedId);
    }
  }, [postInstallResult, startChatWithInstalled]);

  return {
    ...detailState,
    isInstalling,
    postInstallResult,
    activeConnectorType,
    connectorSetupSheetRef,
    connectorConfigSheetRef,
    reportSheetRef,
    onInstall,
    onOpenReport,
    onCloseReport,
    onGoToConnectorSettings,
    onCloseConnectorConfigSheet,
    onDismissConnectorConfigSheet,
    onChatAfterConnectorPrompt,
  };
}
