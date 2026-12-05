import { Box, Button, Stack, Typography } from '@mui/material';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { isApiError } from '@/services/api/ApiError';
import { getErrorMessage } from '@/utils/errors';

interface ErrorStateProps {
  error?: unknown;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  /** Smaller layout for use inside cards/widgets. */
  compact?: boolean;
}

/** Inline, recoverable error panel (failed queries, crashed widgets). */
export const ErrorState = ({
  error,
  title = 'Something went wrong',
  onRetry,
  retrying = false,
  compact = false,
}: ErrorStateProps) => {
  const description = isApiError(error)
    ? error.message
    : getErrorMessage(error, 'We could not load this content.');

  return (
    <Box
      role="alert"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 1,
        py: compact ? 4 : 8,
        px: 3,
        border: 1,
        borderStyle: 'dashed',
        borderColor: 'divider',
        borderRadius: 3,
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          color: 'error.main',
          bgcolor: (theme) => `${theme.palette.error.main}1A`,
        }}
      >
        <ErrorOutlineRoundedIcon fontSize="small" />
      </Box>
      <Typography variant="subtitle1">{title}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380 }}>
        {description}
      </Typography>
      {onRetry && (
        <Stack direction="row" sx={{ mt: 1.5 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshRoundedIcon />}
            onClick={onRetry}
            disabled={retrying}
          >
            {retrying ? 'Retrying…' : 'Try again'}
          </Button>
        </Stack>
      )}
    </Box>
  );
};
