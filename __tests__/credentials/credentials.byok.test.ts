// __tests__/credentials/credentials.byok.test.ts
// Unit tests for 3-tier BYOK security: SessionKeyStore, LocalKeyVaultService, CredentialResolver, DirectProviderClient, and secret redaction.

import * as SecureStore from 'expo-secure-store';
import { SessionKeyStore } from '../../src/features/credentials/services/SessionKeyStore';
import { LocalKeyVaultService } from '../../src/features/credentials/services/LocalKeyVaultService';
import { CredentialResolver } from '../../src/features/credentials/services/CredentialResolver';
import { DirectProviderClient } from '../../src/features/credentials/services/DirectProviderClient';
import { ApiError } from '../../src/shared/domain/ApiError';
import { redactSecrets } from '../../src/features/chat/utils/chatHelpers.utils';
import { STORAGE_SERVICES } from '../../src/shared/constants/constants';

describe('3-Tier BYOK Storage & Security', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('SessionKeyStore (RAM-only)', () => {
    it('stores, masks, flags, and wipes session keys without touching disk', () => {
      const store = new SessionKeyStore();
      store.setKey('anthropic', '  sk-ant-secret-123456  ');

      expect(store.hasKey('anthropic')).toBe(true);
      expect(store.getKey('anthropic')).toBe('sk-ant-secret-123456');
      expect(store.getPreview('anthropic')).toBe('••••3456');
      expect(SecureStore.setItemAsync).not.toHaveBeenCalled();

      store.markNeedsAttention('anthropic');
      expect(store.hasNeedsAttention('anthropic')).toBe(true);

      store.clearAll();
      expect(store.hasKey('anthropic')).toBe(false);
      expect(store.hasNeedsAttention('anthropic')).toBe(false);
    });

    it('clears only biometric-cached RAM keys on auto-lock without wiping manual session keys', () => {
      const store = new SessionKeyStore();
      store.setKey('anthropic', 'sk-ant-manual-session-1111');
      store.setBiometricCachedKey('openai', 'sk-bio-cached-2222');

      store.clearBiometricCachedKeys();
      expect(store.hasKey('anthropic')).toBe(true);
      expect(store.hasKey('openai')).toBe(false);
    });
  });

  describe('LocalKeyVaultService (Hardware Keystore)', () => {
    it('isolates biometric-locked secrets with WHEN_UNLOCKED_THIS_DEVICE_ONLY', async () => {
      (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);
      (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined);

      const vault = new LocalKeyVaultService();
      const meta = await vault.saveKey(
        'openai',
        'sk-proj-abcdef123456',
        'sk-••••3456',
        true,
        '2026-12-04T00:00:00Z',
      );

      expect(meta.biometricLocked).toBe(true);
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'slimeai_local_key_openai',
        'sk-proj-abcdef123456',
        expect.objectContaining({
          keychainService: STORAGE_SERVICES.LOCAL_KEYS_BIO,
          keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
          requireAuthentication: true,
        }),
      );
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'slimeai_local_meta_openai',
        expect.any(String),
        expect.objectContaining({
          keychainService: STORAGE_SERVICES.KEY_METADATA,
          keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        }),
      );
    });

    it('clears stale metadata when an invalidated key returns null', async () => {
      (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);
      (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined);
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

      const vault = new LocalKeyVaultService();
      await vault.saveKey('google', 'AIzaSyTestKey1234567890', 'AIza••••7890', true, null);
      const read = await vault.readKey('google');

      expect(read).toBeNull();
      expect(vault.getMetadata('google')).toBeNull();
    });

    it('falls back to standard non-biometric Keystore when device lacks biometric enrollment', async () => {
      (SecureStore.canUseBiometricAuthentication as jest.Mock).mockReturnValueOnce(false);
      (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);
      (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined);

      const vault = new LocalKeyVaultService();
      const meta = await vault.saveKey('openai', 'sk-proj-fallback-1234', 'sk-••••1234', true, null);

      expect(meta.biometricLocked).toBe(false);
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
        'slimeai_local_key_openai',
        'sk-proj-fallback-1234',
        expect.objectContaining({
          keychainService: STORAGE_SERVICES.LOCAL_KEYS,
        }),
      );
    });
  });

  describe('DirectProviderClient & Secret Redaction', () => {
    it('validates provider formats and builds direct upstream headers', () => {
      const client = new DirectProviderClient();
      expect(client.validateFormat('anthropic', 'bad-key').valid).toBe(false);
      expect(client.validateFormat('anthropic', 'sk-ant-valid-key-12345').valid).toBe(true);
      expect(client.maskPreview('google', 'AIzaSyTestKey9876')).toBe('AIza••••9876');

      const target = client.buildDirectStreamTarget(
        'openai',
        'gpt-4o',
        'You are helpful.',
        [{ role: 'user', content: 'Hi' }],
        'sk-live-secret-9999',
      );
      expect(target.url).toBe('https://api.openai.com/v1/chat/completions');
      expect(target.headers.Authorization).toBe('Bearer sk-live-secret-9999');
    });

    it('redacts raw API keys from error details', () => {
      const sanitized = redactSecrets('Failed with sk-ant-api03-abcdef123456 and AIzaSyAbCdEfGh1234');
      expect(sanitized).not.toContain('abcdef123456');
      expect(sanitized).not.toContain('AbCdEfGh1234');
      expect(sanitized).toContain('sk-ant-••••');
      expect(sanitized).toContain('AIza••••');
    });

    it('detects 502 UPSTREAM_PROVIDER_AUTH_ERROR in ApiError', () => {
      const err = new ApiError(502, 'Upstream provider rejected key', undefined, 'UPSTREAM_PROVIDER_AUTH_ERROR');
      expect(err.isUpstreamAuthError()).toBe(true);
    });
  });

  describe('CredentialResolver', () => {
    it('falls back cleanly from session -> vault -> missing', async () => {
      const resolver = new CredentialResolver();
      const empty = await resolver.resolveForExecution('anthropic', []);
      expect(empty).toEqual({ status: 'missing' });

      const vaultOnly = await resolver.resolveForExecution('anthropic', [
        {
          id: '11111111-1111-1111-1111-111111111111',
          provider: 'anthropic',
          preview: 'sk-ant-••••1234',
          key_version: 1,
          last_verified_at: '2026-12-04T00:00:00Z',
          created_at: '2026-12-04T00:00:00Z',
          updated_at: '2026-12-04T00:00:00Z',
        },
      ]);
      expect(vaultOnly).toEqual({ status: 'ready', mode: 'vault' });
    });
  });
});
