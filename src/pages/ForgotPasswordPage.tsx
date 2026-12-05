import { useState, type FormEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { ROUTES } from '@/constants';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/utils/errors';
import { email as emailRule, required, validate } from '@/utils/validation';

export const ForgotPasswordPage = () => {
  useDocumentTitle('Reset password');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // This screen renders its own error UI, so the global error toast is suppressed.
  const reset = useMutation({
    mutationFn: (value: string) => authService.requestPasswordReset(value),
    meta: { suppressErrorToast: true },
  });

  const error = validate(email, required('Email'), emailRule);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (error) return;
    reset.mutate(email);
  };

  if (reset.isSuccess) {
    return (
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            display: 'grid',
            placeItems: 'center',
            borderRadius: 3,
            color: 'success.main',
            bgcolor: 'action.hover',
          }}
        >
          <MarkEmailReadOutlinedIcon />
        </Box>
        <Typography variant="h4" component="h1">
          Check your inbox
        </Typography>
        <Typography color="text.secondary">{reset.data.message}</Typography>
        <Typography variant="body2" color="text.secondary">
          This is a demo, so no email is actually sent.
        </Typography>
        <Button component={RouterLink} to={ROUTES.LOGIN} variant="outlined">
          Back to sign in
        </Button>
      </Stack>
    );
  }

  return (
    <Box component="form" onSubmit={onSubmit} noValidate>
      <Typography variant="h4" component="h1">
        Reset your password
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>
        Enter your email and we&apos;ll send you a reset link.
      </Typography>

      {reset.isError && (
        <Alert severity="error" sx={{ mb: 2 }} role="alert">
          {getErrorMessage(reset.error)}
        </Alert>
      )}

      <Stack spacing={2}>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={submitted && error !== null}
          helperText={submitted ? error : undefined}
          autoFocus
          fullWidth
          required
        />
        <Button type="submit" variant="contained" size="large" disabled={reset.isPending}>
          {reset.isPending ? 'Sending…' : 'Send reset link'}
        </Button>
      </Stack>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
        Remembered it?{' '}
        <Link component={RouterLink} to={ROUTES.LOGIN} sx={{ fontWeight: 600 }}>
          Back to sign in
        </Link>
      </Typography>
    </Box>
  );
};
