import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { FullPageMessage } from '@/components/feedback/RouteErrorFallback';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export const NotFoundPage = () => {
  useDocumentTitle('Page not found');
  const navigate = useNavigate();

  return (
    <FullPageMessage
      code="404"
      title="Page not found"
      description="The page you're looking for doesn't exist or has moved."
      primaryLabel="Back to dashboard"
      onPrimary={() => navigate(ROUTES.DASHBOARD)}
    />
  );
};
