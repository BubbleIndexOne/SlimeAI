// src/features/credentials/services/CredentialResolver.ts
// Resolves which BYOK tier (session RAM, device Keystore, or account vault) should execute a chat turn.

import type { CredentialProvider, ModelCredentialItem } from '../schemas/credentials.schemas';
import { sessionKeyStore } from './SessionKeyStore';
import { localKeyVaultService } from './LocalKeyVaultService';
import { providerRegistry } from './ProviderRegistry';

export type ResolvedCredential =
  | { status: 'ready'; mode: 'session'; apiKey: string }
  | { status: 'ready'; mode: 'device'; apiKey: string }
  | { status: 'ready'; mode: 'vault' }
  | { status: 'missing' };

export class CredentialResolver {
  public hasAnyCredential(
    provider: CredentialProvider,
    vaultCredentials: ReadonlyArray<ModelCredentialItem>,
  ): boolean {
    const config = providerRegistry.getProvider(provider);
    if (config && !config.requiresKey) return true;
    if (sessionKeyStore.hasKey(provider)) return true;
    if (localKeyVaultService.getMetadata(provider) !== null) return true;
    if (config && !config.supportsAccountVault) return false;
    return vaultCredentials.some((c) => c.provider === provider);
  }

  public async resolveForExecution(
    provider: CredentialProvider,
    vaultCredentials: ReadonlyArray<ModelCredentialItem>,
  ): Promise<ResolvedCredential> {
    const config = providerRegistry.getProvider(provider);
    const sessionKey = sessionKeyStore.getKey(provider);
    if (sessionKey) {
      return { status: 'ready', mode: 'session', apiKey: sessionKey };
    }

    const deviceMeta = localKeyVaultService.getMetadata(provider);
    if (deviceMeta) {
      const deviceKey = await localKeyVaultService.readKey(provider);
      if (deviceKey) {
        // Cache briefly in session RAM if biometric-unlocked; auto-locked after background TTL
        if (deviceMeta.biometricLocked) {
          sessionKeyStore.setBiometricCachedKey(provider, deviceKey);
        }
        return { status: 'ready', mode: 'device', apiKey: deviceKey };
      }
    }

    if (config && !config.requiresKey) {
      return { status: 'ready', mode: 'session', apiKey: '' };
    }

    if ((!config || config.supportsAccountVault) && vaultCredentials.some((c) => c.provider === provider)) {
      return { status: 'ready', mode: 'vault' };
    }

    return { status: 'missing' };
  }
}

export const credentialResolver = new CredentialResolver();
