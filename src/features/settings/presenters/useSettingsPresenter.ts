// src/features/settings/presenters/useSettingsPresenter.ts
// Headless presenter for Settings hub: blurred sheets for profile/keys/connectors, theme sync, logout.

import { useState, useRef, useMemo, useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useAuthContext } from '../../../providers/AuthProvider';
import { useTheme } from '../../../providers/ThemeProvider';
import { useLogoutMutation } from '../../auth/hooks/useAuthMutations';
import { useUpdateSettingsMutation } from '../hooks/useUserSettings';
import { useCredentialsList } from '../../credentials/hooks/useCredentialsList';
import { useLocalCredentials } from '../../credentials/hooks/useLocalCredentials';
import { providerRegistry } from '../../credentials/services/ProviderRegistry';
import { localKeyVaultService } from '../../credentials/services/LocalKeyVaultService';
import { sessionKeyStore } from '../../credentials/services/SessionKeyStore';
import { useConnectorsList } from '../../connectors/hooks/useConnectorsList';
import type { CredentialProvider, ModelCredentialItem } from '../../credentials/schemas/credentials.schemas';
import type { ConnectorItem } from '../../connectors/schemas/connectors.schemas';
import { USER_THEMES } from '../../../shared/constants/constants';
import { getUserDisplayName } from '../../../shared/utils/string.utils';
import { triggerLightHaptic } from '../../../shared/utils/haptics.utils';
import { useRefreshOnFocus } from '../../../shared/hooks/useRefreshOnFocus';

export function useSettingsPresenter() {
  const router = useRouter();
  const { user } = useAuthContext();
  const { themePreference, setThemePreference } = useTheme();
  const { credentials, refetch: refetchCredentials } = useCredentialsList();
  const { getSessionPreview, hasSessionKey, getDeviceMeta, hasNeedsAttention } = useLocalCredentials();
  const { connectors, refetch: refetchConnectors } = useConnectorsList();

  useRefreshOnFocus(
    useCallback(() => {
      refetchCredentials();
      refetchConnectors();
    }, [refetchCredentials, refetchConnectors]),
  );

  const apiKeySheetRef = useRef<BottomSheetModal>(null);
  const customProviderSheetRef = useRef<BottomSheetModal>(null);
  const connectorSheetRef = useRef<BottomSheetModal>(null);
  const profileSheetRef = useRef<BottomSheetModal>(null);

  const [activeApiKeyProvider, setActiveApiKeyProvider] = useState<CredentialProvider | null>(null);
  const [activeConnectorType, setActiveConnectorType] = useState<'postgres' | 'slack' | null>(null);

  const updateSettingsMutation = useUpdateSettingsMutation();
  const logoutMutation = useLogoutMutation();

  const credentialsMap = useMemo(() => {
    const map = new Map<CredentialProvider, ModelCredentialItem>();
    for (const c of credentials) map.set(c.provider, c);
    return map;
  }, [credentials]);

  const connectorsMap = useMemo(() => {
    const map = new Map<'postgres' | 'slack', ConnectorItem>();
    for (const c of connectors) map.set(c.connector_type, c);
    return map;
  }, [connectors]);

  const displayName = user ? getUserDisplayName(user) : 'Account';
  const currentTheme = themePreference;

  const onSelectTheme = useCallback((theme: typeof USER_THEMES[number]) => {
    triggerLightHaptic();
    setThemePreference(theme);
    updateSettingsMutation.mutate({ theme });
  }, [setThemePreference, updateSettingsMutation]);

  const onOpenApiKeySheet = useCallback((provider: CredentialProvider) => {
    triggerLightHaptic();
    setActiveApiKeyProvider(provider);
    requestAnimationFrame(() => {
      apiKeySheetRef.current?.present();
    });
  }, []);

  const onCloseApiKeySheet = useCallback(() => {
    apiKeySheetRef.current?.dismiss();
  }, []);

  const onDismissApiKeySheet = useCallback(() => {
    setActiveApiKeyProvider(null);
  }, []);

  const onOpenPostgresSheet = useCallback(() => {
    triggerLightHaptic();
    setActiveConnectorType('postgres');
    requestAnimationFrame(() => {
      connectorSheetRef.current?.present();
    });
  }, []);

  const onOpenSlackSheet = useCallback(() => {
    triggerLightHaptic();
    setActiveConnectorType('slack');
    requestAnimationFrame(() => {
      connectorSheetRef.current?.present();
    });
  }, []);

  const onCloseConnectorSheet = useCallback(() => {
    connectorSheetRef.current?.dismiss();
  }, []);

  const onDismissConnectorSheet = useCallback(() => {
    setActiveConnectorType(null);
  }, []);

  const onOpenProfileSheet = useCallback(() => {
    triggerLightHaptic();
    profileSheetRef.current?.present();
  }, []);

  const onCloseProfileSheet = useCallback(() => {
    profileSheetRef.current?.dismiss();
  }, []);

  const onOpenCustomProviderSheet = useCallback(() => {
    triggerLightHaptic();
    customProviderSheetRef.current?.present();
  }, []);

  const onCloseCustomProviderSheet = useCallback(() => {
    customProviderSheetRef.current?.dismiss();
  }, []);

  const onRemoveCustomProvider = useCallback((providerId: string, label: string) => {
    Alert.alert('Remove Provider', `Remove custom provider "${label}" and its local keys?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          sessionKeyStore.clearKey(providerId);
          await localKeyVaultService.deleteKey(providerId);
          await providerRegistry.removeCustomProvider(providerId);
        },
      },
    ]);
  }, []);

  const onLogout = useCallback(() => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logoutMutation.mutateAsync();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }, [logoutMutation, router]);

  const getProviderKeySummary = useCallback((provider: CredentialProvider) => {
    const vaultCred = credentialsMap.get(provider);
    const deviceMeta = getDeviceMeta(provider);
    const sessionPreview = getSessionPreview(provider);
    const rejected = hasNeedsAttention(provider);

    if (rejected) {
      return { subtitle: 'Key rejected — tap to update', isConfigured: false, isAlert: true };
    }
    if (hasSessionKey(provider)) {
      return { subtitle: `Session RAM · ${sessionPreview ?? 'Active'}`, isConfigured: true, isAlert: false };
    }
    if (deviceMeta) {
      const lockTag = deviceMeta.biometricLocked ? 'Biometric' : 'Device';
      return { subtitle: `${lockTag} · ${deviceMeta.preview}`, isConfigured: true, isAlert: false };
    }
    if (vaultCred) {
      const unverified = vaultCred.last_verified_at === null;
      return {
        subtitle: unverified
          ? `Account Vault · ${vaultCred.preview ?? 'Configured'} (Unverified)`
          : `Account Vault · ${vaultCred.preview ?? 'Configured'}`,
        isConfigured: true,
        isAlert: unverified,
      };
    }
    return { subtitle: 'Tap to configure', isConfigured: false, isAlert: false };
  }, [credentialsMap, getDeviceMeta, getSessionPreview, hasNeedsAttention, hasSessionKey]);

  const providers = providerRegistry.listProviders();

  return {
    user,
    displayName,
    currentTheme,
    providers,
    credentialsMap,
    getProviderKeySummary,
    connectorsMap,
    apiKeySheetRef,
    customProviderSheetRef,
    connectorSheetRef,
    profileSheetRef,
    activeApiKeyProvider,
    activeConnectorType,
    onSelectTheme,
    onOpenApiKeySheet,
    onCloseApiKeySheet,
    onDismissApiKeySheet,
    onOpenCustomProviderSheet,
    onCloseCustomProviderSheet,
    onRemoveCustomProvider,
    onOpenPostgresSheet,
    onOpenSlackSheet,
    onCloseConnectorSheet,
    onDismissConnectorSheet,
    onOpenProfileSheet,
    onCloseProfileSheet,
    onLogout,
  };
}
