// src/features/credentials/services/ProviderRegistry.ts
// Isolated OOP registry unifying built-in provider configs and user-defined custom providers.

import * as SecureStore from 'expo-secure-store';
import {
  BUILTIN_PROVIDER_CONFIGS,
  BUILTIN_PROVIDER_MAP,
  PROTOCOL_DEFAULTS,
  type ApiProtocol,
  type ProviderConfig,
  type ProviderModelOption,
} from '../../../shared/constants/providers.config';
import { STORAGE_SERVICES } from '../../../shared/constants/constants';

export interface CustomProviderInput {
  id?: string;
  label: string;
  protocol: ApiProtocol;
  baseUrl: string;
  models: string[];
  requiresKey: boolean;
  keyHint?: string;
}

const REGISTRY_KEY = 'slimeai_custom_providers_list';
const REGISTRY_OPTS: SecureStore.SecureStoreOptions = {
  keychainService: STORAGE_SERVICES.CUSTOM_PROVIDERS,
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

function toProviderSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, '');
}

export class ProviderRegistry {
  private customProviders = new Map<string, ProviderConfig>();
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

  public async hydrate(): Promise<void> {
    if (this.hydrated) return;
    try {
      const raw = await SecureStore.getItemAsync(REGISTRY_KEY, REGISTRY_OPTS);
      if (raw) {
        const parsed = JSON.parse(raw) as ProviderConfig[];
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item && typeof item.id === 'string' && !BUILTIN_PROVIDER_MAP[item.id]) {
              this.customProviders.set(item.id, { ...item, isCustom: true });
            }
          }
        }
      }
    } catch {
      // ignore corrupted custom provider storage
    }
    this.hydrated = true;
    this.notify();
  }

  private async persist(): Promise<void> {
    const list = Array.from(this.customProviders.values());
    await SecureStore.setItemAsync(REGISTRY_KEY, JSON.stringify(list), REGISTRY_OPTS);
  }

  public listProviders(): ProviderConfig[] {
    return [...BUILTIN_PROVIDER_CONFIGS, ...this.customProviders.values()];
  }

  public listCustomProviders(): ProviderConfig[] {
    return Array.from(this.customProviders.values());
  }

  public getAllProviderIds(): string[] {
    return this.listProviders().map((p) => p.id);
  }

  public getProvider(id: string): ProviderConfig | null {
    return BUILTIN_PROVIDER_MAP[id] ?? this.customProviders.get(id) ?? null;
  }

  public isCustomProvider(id: string): boolean {
    return this.customProviders.has(id);
  }

  public getModelsForProvider(id: string): readonly ProviderModelOption[] {
    return this.getProvider(id)?.models ?? [];
  }

  public async registerCustomProvider(input: CustomProviderInput): Promise<ProviderConfig> {
    const slug = toProviderSlug(input.id || input.label);
    if (!slug) {
      throw new Error('Provider name must contain letters or numbers.');
    }
    if (BUILTIN_PROVIDER_MAP[slug]) {
      throw new Error(`"${slug}" is reserved by a built-in provider.`);
    }

    const baseUrl = normalizeBaseUrl(input.baseUrl);
    if (!/^https?:\/\/.+/.test(baseUrl)) {
      throw new Error('Base URL must start with http:// or https://');
    }

    const cleanModels = input.models
      .map((m) => m.trim())
      .filter((m) => m.length > 0);
    if (cleanModels.length === 0) {
      throw new Error('Provide at least one model ID (e.g., llama3.2, deepseek-chat).');
    }

    const defaults = PROTOCOL_DEFAULTS[input.protocol];
    const config: ProviderConfig = {
      id: slug,
      label: input.label.trim(),
      protocol: input.protocol,
      baseUrl,
      chatPath: defaults.chatPath,
      proxyPath: '',
      verifyPath: defaults.verifyPath,
      authScheme: input.requiresKey ? defaults.authScheme : 'none',
      extraHeaders: defaults.extraHeaders,
      keyMinLength: input.requiresKey ? 4 : 0,
      keyHint: input.requiresKey ? (input.keyHint?.trim() || defaults.keyHint) : 'No key required',
      requiresKey: input.requiresKey,
      supportsAccountVault: false,
      isCustom: true,
      models: cleanModels.map((id) => ({ id, label: id })),
    };

    this.customProviders.set(slug, config);
    this.hydrated = true;
    await this.persist();
    this.notify();
    return config;
  }

  public async removeCustomProvider(id: string): Promise<void> {
    if (!this.customProviders.delete(id)) return;
    await this.persist();
    this.notify();
  }
}

export const providerRegistry = new ProviderRegistry();
