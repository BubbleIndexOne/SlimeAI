// src/features/agents/api/agents.api.ts
// Raw API calls for /agents/* endpoints.

import { httpClient } from '../../../shared/api/HttpClient';
import type {
  AgentResponse, AgentsListResponse, CreateAgentRequest, UpdateAgentRequest,
} from '../schemas/agents.schemas';

export const agentsApi = {
  listAgents(params?: { include_archived?: boolean; search?: string }): Promise<AgentsListResponse> {
    const qs = new URLSearchParams();
    if (params?.include_archived) qs.set('include_archived', 'true');
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString();
    return httpClient.get(`/agents${query ? `?${query}` : ''}`);
  },

  getAgent(id: string): Promise<AgentResponse> {
    return httpClient.get(`/agents/${id}`);
  },

  createAgent(body: CreateAgentRequest): Promise<AgentResponse> {
    return httpClient.post('/agents', body);
  },

  updateAgent(id: string, body: UpdateAgentRequest): Promise<AgentResponse> {
    return httpClient.patch(`/agents/${id}`, body);
  },

  deleteAgent(id: string, hard = false): Promise<unknown> {
    return httpClient.delete(`/agents/${id}${hard ? '?hard=true' : ''}`);
  },
} as const;
