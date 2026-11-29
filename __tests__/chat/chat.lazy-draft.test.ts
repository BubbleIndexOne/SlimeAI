// __tests__/chat/chat.lazy-draft.test.ts
// Unit tests for lazy draft chat helpers and dual-theme palette tokens.

import {
  buildInitialChatTitle,
  buildEmptyChatDetail,
  extractCreatedChatId,
  formatChatErrorDetail,
} from '../../src/features/chat/utils/chatHelpers.utils';
import { CHAT_UX } from '../../src/shared/constants/constants';
import { DEFAULT_NEW_CHAT_TITLE } from '../../src/shared/constants/models.constants';
import { DARK_THEME_COLORS, LIGHT_THEME_COLORS } from '../../src/shared/constants/theme.constants';
import { ApiError } from '../../src/shared/domain/ApiError';

describe('Lazy draft chat helpers', () => {
  it('derives clean truncated chat titles from initial prompts', () => {
    expect(buildInitialChatTitle('   ')).toBe(DEFAULT_NEW_CHAT_TITLE);
    expect(buildInitialChatTitle('Explain React Server Components')).toBe('Explain React Server Components');

    const longPrompt = 'Design an end-to-end onboarding experience for multi-agent mobile chat apps';
    const title = buildInitialChatTitle(longPrompt);
    expect(title.length).toBeLessThanOrEqual(48);
    expect(title.endsWith('...')).toBe(true);
  });

  it('extracts chat id from nested API payloads and builds empty detail', () => {
    expect(extractCreatedChatId({ id: 'chat-1' })).toBe('chat-1');
    expect(extractCreatedChatId({ chat: { id: 'chat-2' } })).toBe('chat-2');
    expect(extractCreatedChatId({ data: { id: 'chat-3' } })).toBe('chat-3');
    expect(extractCreatedChatId({})).toBe('');

    const detail = buildEmptyChatDetail('chat-9', 'agent-4', 'Draft');
    expect(detail.id).toBe('chat-9');
    expect(detail.agent_id).toBe('agent-4');
    expect(detail.messages).toEqual([]);
  });

  it('formats /chats endpoint cleanly when lazy chat creation fails', () => {
    const err = new ApiError(500, 'Database unavailable');
    const detail = formatChatErrorDetail(err, '');
    expect(detail).toContain('HTTP Status: 500');
    expect(detail).toContain('/chats');
    expect(detail).not.toContain('/chats//messages');
  });

  it('defines bluish-purple primary & frosted glass tokens in both light and dark themes', () => {
    expect(CHAT_UX.DRAFT_CHAT_ID).toBe('new');
    expect(CHAT_UX.DRAFT_STARTERS.length).toBeGreaterThanOrEqual(3);
    expect(LIGHT_THEME_COLORS.PRIMARY).toBe('#5b5fe8');
    expect(DARK_THEME_COLORS.PRIMARY).toBe('#7377ff');
    expect(LIGHT_THEME_COLORS.GLASS_SURFACE).toContain('rgba');
    expect(DARK_THEME_COLORS.GLASS_SURFACE).toContain('rgba');
  });
});
