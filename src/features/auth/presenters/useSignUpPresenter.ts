// src/features/auth/presenters/useSignUpPresenter.ts
// All sign-up screen state, validation, and submission logic — zero in .tsx.

import { useState, useCallback } from 'react';
import { useSignUpMutation } from '../hooks/useAuthMutations';
import { SignUpSchema } from '../schemas/auth.schemas';
import { ApiError } from '../../../shared/domain/ApiError';
import { VALIDATION } from '../../../shared/constants/constants';

export interface UseSignUpPresenterResult {
  firstName: string;
  email: string;
  password: string;
  isSubmitting: boolean;
  errorMessage: string | null;
  successMessage: string | null;
  canSubmit: boolean;
  onFirstNameChange: (val: string) => void;
  onEmailChange: (val: string) => void;
  onPasswordChange: (val: string) => void;
  onSubmit: () => Promise<void>;
}

export function useSignUpPresenter(onSuccess: () => void): UseSignUpPresenterResult {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const signUpMutation = useSignUpMutation();

  const canSubmit =
    firstName.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= VALIDATION.PASSWORD_MIN_LENGTH &&
    !signUpMutation.isPending;

  const clearError = useCallback(() => setErrorMessage(null), []);

  const onFirstNameChange = useCallback((val: string) => { setFirstName(val); clearError(); }, [clearError]);
  const onEmailChange = useCallback((val: string) => { setEmail(val); clearError(); }, [clearError]);
  const onPasswordChange = useCallback((val: string) => { setPassword(val); clearError(); }, [clearError]);

  const onSubmit = useCallback(async () => {
    const result = SignUpSchema.safeParse({
      email: email.trim(),
      password,
      first_name: firstName.trim(),
    });
    if (!result.success) {
      setErrorMessage(result.error.errors[0]?.message ?? 'Invalid input');
      return;
    }
    try {
      const response = await signUpMutation.mutateAsync(result.data);
      setSuccessMessage(response.message);
      onSuccess();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Sign up failed. Please try again.');
      }
    }
  }, [email, password, firstName, signUpMutation, onSuccess]);

  return {
    firstName,
    email,
    password,
    isSubmitting: signUpMutation.isPending,
    errorMessage,
    successMessage,
    canSubmit,
    onFirstNameChange,
    onEmailChange,
    onPasswordChange,
    onSubmit,
  };
}
