// __tests__/marketplace/marketplace.install.test.ts
// Unit tests for Marketplace schemas, atomic install response & connector setup trigger.

import {
  MarketplaceAgentInstallResponseSchema,
  MarketplaceAgentSummarySchema,
  SubmitReviewInputSchema,
} from '../../src/features/marketplace/schemas/marketplace.schemas';
import { BlobbieConfigSchema, AgentResponseSchema } from '../../src/features/agents/schemas/agents.schemas';
import { DEFAULT_BLOBBIE_CONFIG } from '../../src/shared/constants/models.constants';

describe('Marketplace & Agent OpenAPI Zod Contracts', () => {
  it('validates BlobbieConfig boundaries', () => {
    expect(BlobbieConfigSchema.safeParse(DEFAULT_BLOBBIE_CONFIG).success).toBe(true);
    expect(
      BlobbieConfigSchema.safeParse({ ...DEFAULT_BLOBBIE_CONFIG, sides: 7 }).success,
    ).toBe(false);
  });

  it('parses MarketplaceAgentSummary from OpenAPI shape', () => {
    const res = MarketplaceAgentSummarySchema.safeParse({
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      name: 'SQL Analyst',
      slug: 'alice/sql-analyst',
      role: 'Data Analyst',
      description: 'Queries PostgreSQL safely.',
      category: 'Data Science',
      tags: ['sql', 'analytics'],
      install_count: 14,
      is_verified: true,
      author: {
        id: 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
        handle: 'alice',
        display_name: 'Alice',
      },
    });
    expect(res.success).toBe(true);
  });

  it('parses atomic install response with needs_connector_setup', () => {
    const payload = {
      success: true,
      agent: { id: 'e4b2d184-722a-4632-a5e2-040212a42167', name: 'Slack Reporter' },
      auto_installed_tools: [{ tool_id: '8a931920-58f1-4db8-bca7-8173426e2f42' }],
      already_owned_tools: [],
      needs_connector_setup: [{ connector_type: 'slack', tool_name: 'post_message' }],
      warning: null,
    };

    const parsed = MarketplaceAgentInstallResponseSchema.parse(payload);
    expect(parsed.needs_connector_setup).toHaveLength(1);
    expect(parsed.needs_connector_setup[0].connector_type).toBe('slack');
  });

  it('validates review rating bounds (1..5)', () => {
    expect(SubmitReviewInputSchema.safeParse({ rating: 5, title: 'Great' }).success).toBe(true);
    expect(SubmitReviewInputSchema.safeParse({ rating: 0 }).success).toBe(false);
    expect(SubmitReviewInputSchema.safeParse({ rating: 6 }).success).toBe(false);
  });

  it('validates AgentResponse read-only attached_tools metadata', () => {
    const parsed = AgentResponseSchema.safeParse({
      id: 'e4b2d184-722a-4632-a5e2-040212a42167',
      name: 'Dr. Elena Vance',
      description: 'Senior Quant Specialist',
      system_prompt: 'You analyze formulas rigorously.',
      model_provider: 'google',
      model_id: 'gemini-2.5-flash',
      model_params: {},
      avatar: DEFAULT_BLOBBIE_CONFIG,
      attached_tools: [
        {
          tool_id: '8a931920-58f1-4db8-bca7-8173426e2f42',
          name: 'math_calculator',
          pinned_version: null,
          current_version: 2,
          status: 'verified',
          type: 'client',
        },
      ],
      attached_connectors: ['postgres'],
      is_archived: false,
      created_at: '2026-09-20T12:00:00.000Z',
      updated_at: '2026-09-20T12:00:00.000Z',
    });
    expect(parsed.success).toBe(true);
  });
});
