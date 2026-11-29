// src/providers/queryClient.ts
// Configured TanStack QueryClient singleton — keeps retry logic out of QueryProvider.tsx.

import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../shared/domain/ApiError';

export const appQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && (error.isUnauthorized() || error.isForbidden())) {
          return false;
        }
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
