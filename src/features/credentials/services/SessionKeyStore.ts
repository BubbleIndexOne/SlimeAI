// src/features/credentials/services/SessionKeyStore.ts
// Ephemeral RAM-only API key store. Never persisted to disk, SecureStore, or query cache.

import type { CredentialProvider } from '../schemas/credentials.schemas';

export class SessionKeyStore {
  private keys = new Map<CredentialProvider, string>();
  private biometricCached = new Set<CredentialProvider>();
  private needsAttention = new Set<CredentialProvider>();
  private listeners = new Set<() => void>();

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

  public getKey(provider: CredentialProvider): string | null {
    return this.keys.get(provider) ?? null;
  }

  public hasKey(provider: CredentialProvider): boolean {
    const val = this.keys.get(provider);
    return typeof val === 'string' && val.length > 0;
  }

  public getPreview(provider: CredentialProvider): string | null {
    const key = this.keys.get(provider);
    if (!key) return null;
    const trimmed = key.trim();
    const last4 = trimmed.length >= 4 ? trimmed.slice(-4) : trimmed;
    return `••••${last4}`;
  }

  public setKey(provider: CredentialProvider, apiKey: string): void {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      this.keys.delete(provider);
      this.biometricCached.delete(provider);
    } else {
      this.keys.set(provider, trimmed);
      this.biometricCached.delete(provider);
      this.needsAttention.delete(provider);
    }
    this.notify();
  }

  public setBiometricCachedKey(provider: CredentialProvider, apiKey: string): void {
    const trimmed = apiKey.trim();
    if (!trimmed) return;
    this.keys.set(provider, trimmed);
    this.biometricCached.add(provider);
    this.needsAttention.delete(provider);
    this.notify();
  }

  public clearBiometricCachedKeys(): void {
    if (this.biometricCached.size === 0) return;
    for (const provider of this.biometricCached) {
      this.keys.delete(provider);
    }
    this.biometricCached.clear();
    this.notify();
  }

  public clearKey(provider: CredentialProvider): void {
    const deleted = this.keys.delete(provider);
    this.biometricCached.delete(provider);
    const clearedFlag = this.needsAttention.delete(provider);
    if (deleted || clearedFlag) {
      this.notify();
    }
  }

  public markNeedsAttention(provider: CredentialProvider): void {
    if (!this.needsAttention.has(provider)) {
      this.needsAttention.add(provider);
      this.notify();
    }
  }

  public clearNeedsAttention(provider: CredentialProvider): void {
    if (this.needsAttention.delete(provider)) {
      this.notify();
    }
  }

  public hasNeedsAttention(provider: CredentialProvider): boolean {
    return this.needsAttention.has(provider);
  }

  public clearAll(): void {
    const hadData =
      this.keys.size > 0 || this.biometricCached.size > 0 || this.needsAttention.size > 0;
    this.keys.clear();
    this.biometricCached.clear();
    this.needsAttention.clear();
    if (hadData) {
      this.notify();
    }
  }
}

export const sessionKeyStore = new SessionKeyStore();
