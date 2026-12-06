// src/features/credentials/services/LocalKeyVaultService.ts
// Hardware-backed local API key vault using expo-secure-store.
// Separates non-secret metadata from encrypted secrets & supports optional biometric lock.

import * as SecureStore from 'expo-secure-store';
import type { CredentialProvider } from '../schemas/credentials.schemas';
import { providerRegistry } from './ProviderRegistry';
import {
  MODAL_UX,
  STORAGE_SERVICES,
  type KeyStorageMode,
} from '../../../shared/constants/constants';

export interface LocalKeyMetadata {
  provider: CredentialProvider;
  preview: string;
  biometricLocked: boolean;
  verifiedAt: string | null;
  preferredMode: KeyStorageMode;
}

const STANDARD_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainService: STORAGE_SERVICES.LOCAL_KEYS,
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

const BIOMETRIC_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainService: STORAGE_SERVICES.LOCAL_KEYS_BIO,
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  requireAuthentication: true,
  requireConfirmation: false,
  authenticationPrompt: MODAL_UX.BIOMETRIC_PROMPT,
};

const METADATA_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainService: STORAGE_SERVICES.KEY_METADATA,
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

function secretStorageKey(provider: CredentialProvider): string {
  return `slimeai_local_key_${provider}`;
}

function metaStorageKey(provider: CredentialProvider): string {
  return `slimeai_local_meta_${provider}`;
}

export class LocalKeyVaultService {
  private metadataCache = new Map<CredentialProvider, LocalKeyMetadata>();
  private listeners = new Set<() => void>();
  private hydrated = false;

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public async hydrateMetadata(): Promise<void> {
    if (this.hydrated) return;
    await providerRegistry.hydrate();
    const providerIds = providerRegistry.getAllProviderIds();
    await Promise.all(
      providerIds.map(async (provider) => {
        try {
          const raw = await SecureStore.getItemAsync(metaStorageKey(provider), METADATA_OPTIONS);
          if (!raw) return;
          const parsed = JSON.parse(raw) as LocalKeyMetadata;
          this.metadataCache.set(provider, parsed);
        } catch {
          // ignore corrupted metadata
        }
      }),
    );
    this.hydrated = true;
    this.notify();
  }

  public getMetadata(provider: CredentialProvider): LocalKeyMetadata | null {
    return this.metadataCache.get(provider) ?? null;
  }

  public getAllMetadata(): Map<CredentialProvider, LocalKeyMetadata> {
    return new Map(this.metadataCache);
  }

  public canUseBiometrics(): boolean {
    try {
      return typeof SecureStore.canUseBiometricAuthentication === 'function'
        ? SecureStore.canUseBiometricAuthentication()
        : false;
    } catch {
      return false;
    }
  }

  public async saveKey(
    provider: CredentialProvider,
    apiKey: string,
    preview: string,
    biometricLocked: boolean,
    verifiedAt: string | null,
  ): Promise<LocalKeyMetadata> {
    const useBiometrics = biometricLocked && this.canUseBiometrics();
    const trimmed = apiKey.trim();
    const targetOpts = useBiometrics ? BIOMETRIC_OPTIONS : STANDARD_OPTIONS;
    const otherOpts = useBiometrics ? STANDARD_OPTIONS : BIOMETRIC_OPTIONS;

    await SecureStore.setItemAsync(secretStorageKey(provider), trimmed, targetOpts);
    await SecureStore.deleteItemAsync(secretStorageKey(provider), otherOpts).catch(() => {});

    const meta: LocalKeyMetadata = {
      provider,
      preview,
      biometricLocked: useBiometrics,
      verifiedAt,
      preferredMode: 'device',
    };

    await SecureStore.setItemAsync(metaStorageKey(provider), JSON.stringify(meta), METADATA_OPTIONS);
    this.metadataCache.set(provider, meta);
    this.notify();
    return meta;
  }

  public async readKey(provider: CredentialProvider): Promise<string | null> {
    const meta = this.metadataCache.get(provider);
    if (!meta) return null;

    const opts = meta.biometricLocked ? BIOMETRIC_OPTIONS : STANDARD_OPTIONS;
    try {
      const value = await SecureStore.getItemAsync(secretStorageKey(provider), opts);
      if (!value) {
        await this.deleteKey(provider);
        return null;
      }
      return value;
    } catch {
      return null;
    }
  }

  public async setPreferredMode(provider: CredentialProvider, mode: KeyStorageMode): Promise<void> {
    const current = this.metadataCache.get(provider);
    if (!current) return;
    const updated: LocalKeyMetadata = { ...current, preferredMode: mode };
    await SecureStore.setItemAsync(metaStorageKey(provider), JSON.stringify(updated), METADATA_OPTIONS);
    this.metadataCache.set(provider, updated);
    this.notify();
  }

  public async deleteKey(provider: CredentialProvider): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(secretStorageKey(provider), STANDARD_OPTIONS).catch(() => {}),
      SecureStore.deleteItemAsync(secretStorageKey(provider), BIOMETRIC_OPTIONS).catch(() => {}),
      SecureStore.deleteItemAsync(metaStorageKey(provider), METADATA_OPTIONS).catch(() => {}),
    ]);
    this.metadataCache.delete(provider);
    this.notify();
  }

  public async clearAllLocalKeys(): Promise<void> {
    const ids = new Set<string>([
      ...providerRegistry.getAllProviderIds(),
      ...this.metadataCache.keys(),
    ]);
    await Promise.all(Array.from(ids).map((p) => this.deleteKey(p)));
  }
}

export const localKeyVaultService = new LocalKeyVaultService();
