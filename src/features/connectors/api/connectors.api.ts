// src/features/connectors/api/connectors.api.ts
// Raw API calls for /connectors/* endpoints.

import { httpClient } from '../../../shared/api/HttpClient';
import type { ConnectorItem, PostgresCredentials, SlackCredentials } from '../schemas/connectors.schemas';

type ConnectorCredentials = PostgresCredentials | SlackCredentials;

interface ConnectorSaveResponse {
  success: boolean;
  message: string;
  connector: ConnectorItem;
}

interface ConnectorTestResponse {
  success: boolean;
  message: string;
}

export const connectorsApi = {
  listConnectors(): Promise<{ success: boolean; connectors: ConnectorItem[] }> {
    return httpClient.get('/connectors');
  },

  upsertCredentials(
    type: 'postgres' | 'slack',
    credentials: ConnectorCredentials,
    verify = false,
  ): Promise<ConnectorSaveResponse> {
    return httpClient.put(`/connectors/${type}/credentials?verify=${verify}`, credentials);
  },

  deleteCredentials(type: 'postgres' | 'slack'): Promise<{ success: boolean; message: string }> {
    return httpClient.delete(`/connectors/${type}/credentials`);
  },

  testConnection(
    type: 'postgres' | 'slack',
    credentials?: ConnectorCredentials,
  ): Promise<ConnectorTestResponse> {
    return httpClient.post(`/connectors/${type}/test`, credentials);
  },
} as const;
