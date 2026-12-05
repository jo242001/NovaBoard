import type { ReactNode } from 'react';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorState } from './ErrorState';

interface BoundaryProps {
  children: ReactNode;
  resetKeys?: readonly unknown[];
}

/**
 * Page-level boundary. Recovers on "Try again" (also resetting failed queries)
 * and automatically when `resetKeys` change, e.g. the user navigates away.
 */
export const PageErrorBoundary = ({ children, resetKeys }: BoundaryProps) => (
  <QueryErrorResetBoundary>
    {({ reset }) => (
      <ErrorBoundary
        resetKeys={resetKeys}
        onReset={reset}
        fallback={({ error, reset: retry }) => (
          <ErrorState error={error} title="This page hit an error" onRetry={retry} />
        )}
      >
        {children}
      </ErrorBoundary>
    )}
  </QueryErrorResetBoundary>
);

/** Widget-level boundary so one broken chart or card never takes down the page. */
export const WidgetErrorBoundary = ({ children, resetKeys }: BoundaryProps) => (
  <ErrorBoundary
    resetKeys={resetKeys}
    fallback={({ error, reset }) => (
      <ErrorState compact error={error} title="Could not render this section" onRetry={reset} />
    )}
  >
    {children}
  </ErrorBoundary>
);
