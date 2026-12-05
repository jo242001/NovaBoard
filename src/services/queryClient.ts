import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { getErrorMessage } from '@/utils/errors';
import { logger } from '@/utils/logger';
import { notify } from '@/utils/toast';
import { isApiError } from './api/ApiError';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** Opt out of the global error toast when the caller renders its own error UI. */
      suppressErrorToast?: boolean;
    };
  }
}

const MAX_RETRIES = 2;

export const createQueryClient = (): QueryClient =>
  new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        logger.error(`Query failed: ${JSON.stringify(query.queryKey)}`, error);
        // Initial-load failures are rendered inline; only background refreshes toast.
        if (query.state.data !== undefined) {
          notify.error('Could not refresh data', getErrorMessage(error));
        }
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        logger.error('Mutation failed', error);
        if (!mutation.meta?.suppressErrorToast) {
          notify.error(getErrorMessage(error));
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) =>
          (!isApiError(error) || error.isRetryable) && failureCount < MAX_RETRIES,
      },
      mutations: {
        retry: false,
      },
    },
  });
