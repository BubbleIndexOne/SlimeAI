// src/providers/AuthProvider.tsx
// Pure context provider — exposes auth state derived from token storage + profile query.
// No business logic; delegates to useAuthSession and useLogoutMutation.

import React, { createContext, useContext } from 'react';
import { useAuthSession } from '../features/auth/hooks/useAuthSession';
import type { UserProfileResponse } from '../features/auth/schemas/auth.schemas';

interface AuthContextValue {
  user: UserProfileResponse | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: undefined,
  isLoading: true,
  isAuthenticated: false,
});

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): React.JSX.Element {
  const { user, isLoading } = useAuthSession();

  const value: AuthContextValue = {
    user,
    isLoading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  return useContext(AuthContext);
}
