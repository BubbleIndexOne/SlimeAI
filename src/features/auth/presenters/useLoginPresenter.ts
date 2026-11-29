// src/features/auth/presenters/useLoginPresenter.ts
// All login screen state, validation, navigation, and submission logic.

import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useLoginMutation } from '../hooks/useAuthMutations';
import { LoginSchema } from '../schemas/auth.schemas';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerLightHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export interface UseLoginPresenterResult {
  email: string;
  password: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  canSubmit: boolean;
  onEmailChange: (val: string) => void;
  onPasswordChange: (val: string) => void;
  onSubmit: () => Promise<void>;
}

export function useLoginPresenter(): UseLoginPresenterResult {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loginMutation = useLoginMutation();
  const canSubmit = email.trim().length > 0 && password.length > 0 && !loginMutation.isPending;

  const onEmailChange = useCallback((val: string) => {
    setEmail(val);
    setErrorMessage(null);
  }, []);

  const onPasswordChange = useCallback((val: string) => {
    setPassword(val);
    setErrorMessage(null);
  }, []);

  const onSubmit = useCallback(async () => {
    triggerLightHaptic();
    const result = LoginSchema.safeParse({ email: email.trim(), password });
    if (!result.success) {
      setErrorMessage(result.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    try {
      await loginMutation.mutateAsync(result.data);
      triggerSuccessHaptic();
      router.replace('/(tabs)/chats');
    } catch (err) {
      triggerErrorHaptic();
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.');
      }
    }
  }, [email, password, loginMutation, router]);

  return {
    email,
    password,
    isSubmitting: loginMutation.isPending,
    errorMessage,
    canSubmit,
    onEmailChange,
    onPasswordChange,
    onSubmit,
  };
}
