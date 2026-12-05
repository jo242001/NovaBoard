import { RouterProvider } from 'react-router-dom';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { FullPageMessage } from '@/components/feedback/RouteErrorFallback';
import { AppProviders } from '@/providers/AppProviders';
import { router } from '@/routes/router';

export const App = () => (
  <AppProviders>
    {/* Last line of defence: anything not caught by a page/widget boundary lands here. */}
    <ErrorBoundary
      fallback={() => (
        <FullPageMessage
          code="Oops"
          title="NovaBoard hit an unexpected error"
          description="The error has been logged. Reloading usually fixes it."
          primaryLabel="Reload app"
          onPrimary={() => window.location.reload()}
        />
      )}
    >
      <RouterProvider router={router} />
    </ErrorBoundary>
  </AppProviders>
);
