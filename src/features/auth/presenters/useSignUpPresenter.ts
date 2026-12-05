// src/features/auth/presenters/useSignUpPresenter.ts
// All sign-up screen state, validation, navigation, and submission logic.

import { useState, useCallback, useRef, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useSignUpMutation } from '../hooks/useAuthMutations';
import { SignUpSchema } from '../schemas/auth.schemas';
import { ApiError } from '../../../shared/domain/ApiError';
import { VALIDATION } from '../../../shared/constants/constants';
import { triggerLightHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export interface UseSignUpPresenterResult {
  firstName: string;
  email: string;
  password: string;
  showPassword: boolean;
  emailRef: React.RefObject<ComponentRef<typeof TextInput> | null>;
  passwordRef: React.RefObject<ComponentRef<typeof TextInput> | null>;
  isSubmitting: boolean;
  errorMessage: string | null;
  canSubmit: boolean;
  onFirstNameChange: (val: string) => void;
  onEmailChange: (val: string) => void;
  onPasswordChange: (val: string) => void;
  onToggleShowPassword: () => void;
  onFocusEmail: () => void;
  onFocusPassword: () => void;
  onSubmit: () => Promise<void>;
}

export function useSignUpPresenter(): UseSignUpPresenterResult {
  const router = useRouter();
  const emailRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
    triggerLightHaptic();
    const result = SignUpSchema.safeParse({
      email: email.trim(),
      password,
      first_name: firstName.trim(),
    });
    if (!result.success) {
      setErrorMessage(result.error.issues[0]?.message ?? 'Invalid input');
      return;
    }
    try {
      await signUpMutation.mutateAsync(result.data);
      triggerSuccessHaptic();
      router.replace('/(auth)/login');
    } catch (err) {
      triggerErrorHaptic();
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Sign up failed. Please try again.');
      }
    }
  }, [email, password, firstName, signUpMutation, router]);

  const onFocusEmail = useCallback(() => {
    emailRef.current?.focus();
  }, []);

  const onFocusPassword = useCallback(() => {
    passwordRef.current?.focus();
  }, []);

  const onToggleShowPassword = useCallback(() => {
    triggerLightHaptic();
    setShowPassword((prev) => !prev);
  }, []);

  return {
    firstName,
    email,
    password,
    showPassword,
    emailRef,
    passwordRef,
    isSubmitting: signUpMutation.isPending,
    errorMessage,
    canSubmit,
    onFirstNameChange,
    onEmailChange,
    onPasswordChange,
    onToggleShowPassword,
    onFocusEmail,
    onFocusPassword,
    onSubmit,
  };
}
