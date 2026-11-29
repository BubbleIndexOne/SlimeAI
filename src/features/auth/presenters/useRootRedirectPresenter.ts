// src/features/auth/presenters/useRootRedirectPresenter.ts
// Handles initial auth-based route redirection outside app/index.tsx.

import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthContext } from '../../../providers/AuthProvider';

export function useRootRedirectPresenter(): void {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthContext();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace('/(tabs)/chats');
    } else {
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, isLoading, router]);
}
