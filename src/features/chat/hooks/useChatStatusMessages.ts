// src/features/chat/hooks/useChatStatusMessages.ts
// Cycles through Claude-style interactive assurance messages while waiting for a response.

import { useState, useEffect } from 'react';
import { CHAT_UX } from '../../../shared/constants/constants';

export function useChatStatusMessages(isWaiting: boolean): string {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isWaiting) {
      setIndex(0);
      return;
    }

    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % CHAT_UX.THINKING_MESSAGES.length);
    }, CHAT_UX.STATUS_ROTATION_MS);

    return () => clearInterval(timer);
  }, [isWaiting]);

  return CHAT_UX.THINKING_MESSAGES[index];
}
