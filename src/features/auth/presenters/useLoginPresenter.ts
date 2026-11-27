// src/features/auth/presenters/useLoginPresenter.ts
// All login screen state, validation, and submission logic — zero in .tsx.

import { useState, useCallback } from 'react';
import { useLoginMutation } from '../hooks/useAuthMutations';
import { LoginSchema } from '../schemas/auth.schemas';
import { ApiError } from '../../../shared/domain/ApiError';

export interface LoginFormState {
  email: string;
  password: string;
}

export interface UseLoginPresenterResult {
  email: string;
  password: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  onEmailChange: (val: string) => void;
  onPasswordChange: (val: string) => void;
  onSubmit: () => Promise<void>;
  canSubmit: boolean;
}

export function useLoginPresenter(): UseLoginPresenterResult {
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
    const result = LoginSchema.safeParse({ email: email.trim(), password });
    if (!result.success) {
      setErrorMessage(result.error.errors[0]?.message ?? 'Invalid input');
      return;
    }
    try {
      await loginMutation.mutateAsync(result.data);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.');
      }
    }
  }, [email, password, loginMutation]);

  return {
    email,
    password,
    isSubmitting: loginMutation.isPending,
    errorMessage,
    onEmailChange,
    onPasswordChange,
    onSubmit,
    canSubmit,
  };
}
