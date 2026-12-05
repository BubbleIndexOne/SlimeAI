// src/features/auth/presenters/useLoginPresenter.ts
// All login screen state, validation, navigation, and submission logic.

import { useState, useCallback, useRef, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useLoginMutation } from '../hooks/useAuthMutations';
import { LoginSchema } from '../schemas/auth.schemas';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerLightHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export interface UseLoginPresenterResult {
  email: string;
  password: string;
  showPassword: boolean;
  passwordRef: React.RefObject<ComponentRef<typeof TextInput> | null>;
  isSubmitting: boolean;
  errorMessage: string | null;
  canSubmit: boolean;
  onEmailChange: (val: string) => void;
  onPasswordChange: (val: string) => void;
  onToggleShowPassword: () => void;
  onFocusPassword: () => void;
  onSubmit: () => Promise<void>;
}

export function useLoginPresenter(): UseLoginPresenterResult {
  const router = useRouter();
  const passwordRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  const onFocusPassword = useCallback(() => {
    passwordRef.current?.focus();
  }, []);

  const onToggleShowPassword = useCallback(() => {
    triggerLightHaptic();
    setShowPassword((prev) => !prev);
  }, []);

  return {
    email,
    password,
    showPassword,
    passwordRef,
    isSubmitting: loginMutation.isPending,
    errorMessage,
    canSubmit,
    onEmailChange,
    onPasswordChange,
    onToggleShowPassword,
    onFocusPassword,
    onSubmit,
  };
}
