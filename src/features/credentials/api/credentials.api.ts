// src/features/credentials/api/credentials.api.ts
// Raw API calls for /credentials/models/* endpoints.

import { httpClient } from '../../../shared/api/HttpClient';
import type { ModelCredentialItem, SaveModelCredential } from '../schemas/credentials.schemas';
import type { CredentialProvider } from '../schemas/credentials.schemas';

interface CredentialSaveResponse {
  success: boolean;
  message: string;
  credential: ModelCredentialItem;
}

export const credentialsApi = {
  listCredentials(): Promise<{ success: boolean; credentials: ModelCredentialItem[] }> {
    return httpClient.get('/credentials/models');
  },

  saveCredential(
    provider: CredentialProvider,
    body: SaveModelCredential,
    verify = true,
  ): Promise<CredentialSaveResponse> {
    return httpClient.put(`/credentials/models/${provider}?verify=${verify}`, body);
  },

  deleteCredential(provider: CredentialProvider): Promise<{ success: boolean; message: string }> {
    return httpClient.delete(`/credentials/models/${provider}`);
  },

  testCredential(provider: CredentialProvider): Promise<{ success: boolean; message: string }> {
    return httpClient.post(`/credentials/models/${provider}/test`);
  },
} as const;
