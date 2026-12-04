// src/features/auth/services/tokenStorage.service.ts
// Wraps expo-secure-store for hardened JWT token persistence.
// Uses WHEN_UNLOCKED_THIS_DEVICE_ONLY + isolated keychainService namespace.

import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEYS, STORAGE_SERVICES } from '../../../shared/constants/constants';

export interface ITokenStorage {
  getAccessToken(): Promise<string | null>;
  getRefreshToken(): Promise<string | null>;
  saveTokens(accessToken: string, refreshToken: string): Promise<void>;
  clearTokens(): Promise<void>;
}

const TOKEN_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainService: STORAGE_SERVICES.TOKENS,
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export class TokenStorageService implements ITokenStorage {
  async getAccessToken(): Promise<string | null> {
    const current = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN, TOKEN_STORE_OPTIONS);
    if (current) return current;
    return SecureStore.getItemAsync(STORAGE_KEYS.LEGACY_ACCESS_TOKEN);
  }

  async getRefreshToken(): Promise<string | null> {
    const current = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN, TOKEN_STORE_OPTIONS);
    if (current) return current;
    return SecureStore.getItemAsync(STORAGE_KEYS.LEGACY_REFRESH_TOKEN);
  }

  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, accessToken, TOKEN_STORE_OPTIONS),
      SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken, TOKEN_STORE_OPTIONS),
    ]);
  }

  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN, TOKEN_STORE_OPTIONS).catch(() => {}),
      SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN, TOKEN_STORE_OPTIONS).catch(() => {}),
      SecureStore.deleteItemAsync(STORAGE_KEYS.LEGACY_ACCESS_TOKEN).catch(() => {}),
      SecureStore.deleteItemAsync(STORAGE_KEYS.LEGACY_REFRESH_TOKEN).catch(() => {}),
    ]);
  }
}

export const tokenStorageService = new TokenStorageService();
