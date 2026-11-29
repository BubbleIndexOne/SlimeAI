// src/features/marketplace/presenters/useReportAgentPresenter.ts
// Headless presenter for Report Marketplace Agent bottom sheet.

import { useState, useCallback, useEffect } from 'react';
import { useReportAgentMutation } from '../hooks/useMarketplaceMutations';
import { AgentReportInputSchema } from '../schemas/marketplace.schemas';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export type ReportReason = 'malicious' | 'broken' | 'spam' | 'other';
export const REPORT_REASONS: readonly ReportReason[] = ['broken', 'malicious', 'spam', 'other'];

export function useReportAgentPresenter(agentId: string | null, onClose: () => void) {
  const [reason, setReason] = useState<ReportReason>('broken');
  const [details, setDetails] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reportMutation = useReportAgentMutation();

  useEffect(() => {
    setReason('broken');
    setDetails('');
    setErrorMessage(null);
  }, [agentId]);

  const onSubmit = useCallback(async () => {
    if (!agentId) return;
    setErrorMessage(null);

    const parsed = AgentReportInputSchema.safeParse({
      reason,
      details: details.trim() || undefined,
    });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Invalid report');
      return;
    }

    try {
      await reportMutation.mutateAsync({ id: agentId, body: parsed.data });
      triggerSuccessHaptic();
      onClose();
    } catch (err) {
      triggerErrorHaptic();
      setErrorMessage(err instanceof ApiError ? err.message : 'Unable to submit report.');
    }
  }, [agentId, reason, details, reportMutation, onClose]);

  return {
    reason,
    details,
    errorMessage,
    isSubmitting: reportMutation.isPending,
    onSelectReason: setReason,
    onDetailsChange: setDetails,
    onSubmit,
  };
}
