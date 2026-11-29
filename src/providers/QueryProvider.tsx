// src/providers/QueryProvider.tsx
// Pure declarative wrapper around TanStack QueryClientProvider.

import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { appQueryClient } from './queryClient';

interface QueryProviderProps {
  children: React.ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps): React.JSX.Element {
  return <QueryClientProvider client={appQueryClient}>{children}</QueryClientProvider>;
}
