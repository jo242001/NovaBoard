import { Box, Button, Stack, Typography } from '@mui/material';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { getErrorMessage } from '@/utils/errors';

interface FullPageMessageProps {
  code: string;
  title: string;
  description: string;
  primaryLabel: string;
  onPrimary: () => void;
}

export const FullPageMessage = ({
  code,
  title,
  description,
  primaryLabel,
  onPrimary,
}: FullPageMessageProps) => (
  <Box
    role="alert"
    sx={{
      minHeight: '100dvh',
      display: 'grid',
      placeItems: 'center',
      p: 3,
      bgcolor: 'background.default',
    }}
  >
    <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center', maxWidth: 420 }}>
      <Typography
        sx={{
          fontSize: 56,
          fontWeight: 700,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: 'primary.main',
        }}
      >
        {code}
      </Typography>
      <Typography variant="h5">{title}</Typography>
      <Typography color="text.secondary">{description}</Typography>
      <Button variant="contained" onClick={onPrimary} sx={{ mt: 1 }}>
        {primaryLabel}
      </Button>
    </Stack>
  </Box>
);

/** Router-level `errorElement`: handles 404s and errors thrown outside the app shell. */
export const RouteErrorFallback = () => {
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <FullPageMessage
      code={notFound ? '404' : 'Oops'}
      title={notFound ? 'Page not found' : 'Something went wrong'}
      description={
        notFound
          ? "The page you're looking for doesn't exist or has moved."
          : getErrorMessage(error, 'An unexpected error occurred.')
      }
      primaryLabel="Back to dashboard"
      onPrimary={() => window.location.assign(ROUTES.DASHBOARD)}
    />
  );
};
