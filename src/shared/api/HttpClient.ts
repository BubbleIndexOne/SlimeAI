// src/shared/api/HttpClient.ts
// Singleton HTTP client with:
//   - Bearer JWT header injection
//   - Single-flight 401 refresh (shared promise, no duplicate refresh calls)
//   - Typed request methods
//   - ApiError wrapping

import { API } from '../constants/constants';
import { ApiError } from '../domain/ApiError';
import { tokenStorageService } from '../../features/auth/services/tokenStorage.service';
import { AuthTokensResponseSchema } from '../../features/auth/schemas/auth.schemas';

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  skipAuth?: boolean;
};

export class HttpClient {
  private baseUrl: string;
  private refreshPromise: Promise<boolean> | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async parseError(response: Response): Promise<ApiError> {
    try {
      const json = await response.json();
      const message = json?.message ?? response.statusText;
      return new ApiError(response.status, message, json?.details, json?.code);
    } catch {
      return new ApiError(response.status, response.statusText);
    }
  }

  private async refreshTokens(): Promise<boolean> {
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      try {
        const refreshToken = await tokenStorageService.getRefreshToken();
        if (!refreshToken) return false;
        const response = await fetch(`${this.baseUrl}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!response.ok) return false;
        const json = await response.json();
        const parsed = AuthTokensResponseSchema.parse(json);
        await tokenStorageService.saveTokens(parsed.accessToken, parsed.refreshToken);
        return true;
      } catch {
        return false;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { skipAuth = false, body, ...restOptions } = options;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(restOptions.headers as Record<string, string>),
    };

    if (!skipAuth) {
      const token = await tokenStorageService.getAccessToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const fetchOptions: RequestInit = {
      ...restOptions,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    };

    let response = await fetch(`${this.baseUrl}${path}`, fetchOptions);

    if (response.status === 401 && !skipAuth) {
      const refreshed = await this.refreshTokens();
      if (refreshed) {
        const newToken = await tokenStorageService.getAccessToken();
        if (newToken) headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(`${this.baseUrl}${path}`, { ...fetchOptions, headers });
      }
    }

    if (!response.ok) {
      throw await this.parseError(response);
    }

    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }

  get<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'GET' });
  }

  post<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'POST', body });
  }

  put<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'PUT', body });
  }

  patch<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'PATCH', body });
  }

  delete<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>(path, { ...opts, method: 'DELETE', body });
  }

  async authorizedRawFetch(
    url: string,
    init: RequestInit,
    fetchImpl: (input: string, init: RequestInit) => Promise<Response> = fetch,
  ): Promise<Response> {
    const token = await tokenStorageService.getAccessToken();
    const headers: Record<string, string> = {
      ...(init.headers as Record<string, string>),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    let response = await fetchImpl(url, { ...init, headers });

    if (response.status === 401) {
      const refreshed = await this.refreshTokens();
      if (refreshed) {
        const newToken = await tokenStorageService.getAccessToken();
        if (newToken) headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetchImpl(url, { ...init, headers });
      }
    }

    return response;
  }
}

export const httpClient = new HttpClient(API.BASE_URL);
