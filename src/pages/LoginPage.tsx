import { useState, type FormEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, ButtonBase, Link, Stack, TextField, Typography } from '@mui/material';
import { DEMO_ACCOUNTS, ROUTES } from '@/constants';
import { PasswordField } from '@/components/auth/PasswordField';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  authErrorCleared,
  login,
  selectAuthError,
  selectAuthPending,
} from '@/store/slices/authSlice';
import { getFirstName } from '@/utils/user';
import { notify } from '@/utils/toast';
import { email as emailRule, required, validate } from '@/utils/validation';

export const LoginPage = () => {
  useDocumentTitle('Sign in');
  const dispatch = useAppDispatch();
  const pending = useAppSelector(selectAuthPending);
  const serverError = useAppSelector(selectAuthError);

  const [form, setForm] = useState({ email: '', password: '' });
  const [submitted, setSubmitted] = useState(false);

  const errors = {
    email: validate(form.email, required('Email'), emailRule),
    password: validate(form.password, required('Password')),
  };

  const update = (key: keyof typeof form, value: string) => {
    if (serverError) dispatch(authErrorCleared());
    setForm((current) => ({ ...current, [key]: value }));
  };

  const signIn = async (credentials: { email: string; password: string }) => {
    const result = await dispatch(login(credentials));
    if (login.fulfilled.match(result)) {
      notify.success(`Welcome back, ${getFirstName(result.payload.user.name)}`);
    }
    // Redirect is handled by <PublicOnlyRoute /> once the session is in the store.
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (errors.email || errors.password) return;
    void signIn(form);
  };

  return (
    <Box component="form" onSubmit={onSubmit} noValidate>
      <Typography variant="h4" component="h1">
        Welcome back
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>
        Sign in to your workspace.
      </Typography>

      {serverError && (
        <Alert severity="error" sx={{ mb: 2 }} role="alert">
          {serverError}
        </Alert>
      )}

      <Stack spacing={2}>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={submitted && errors.email !== null}
          helperText={submitted ? errors.email : undefined}
          autoFocus
          fullWidth
          required
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={(event) => update('password', event.target.value)}
          error={submitted && errors.password !== null}
          helperText={submitted ? errors.password : undefined}
          required
        />
        <Box sx={{ textAlign: 'right', mt: '-4px !important' }}>
          <Link component={RouterLink} to={ROUTES.FORGOT_PASSWORD} variant="body2">
            Forgot password?
          </Link>
        </Box>
        <Button type="submit" variant="contained" size="large" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </Stack>

      <Box sx={{ mt: 3, p: 1.5, borderRadius: 2.5, border: 1, borderColor: 'divider' }}>
        <Typography variant="overline" color="text.secondary">
          Try a demo account
        </Typography>
        <Stack spacing={0.75} sx={{ mt: 0.75 }}>
          {DEMO_ACCOUNTS.map((account) => (
            <ButtonBase
              key={account.email}
              disabled={pending}
              onClick={() => void signIn({ email: account.email, password: account.password })}
              sx={{
                justifyContent: 'flex-start',
                gap: 1.25,
                p: 1,
                borderRadius: 2,
                textAlign: 'left',
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <UserAvatar name={account.name} size={30} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {account.name} · {account.label}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {account.email}
                </Typography>
              </Box>
              <Typography variant="caption" color="primary">
                Sign in →
              </Typography>
            </ButtonBase>
          ))}
        </Stack>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
        New to NovaBoard?{' '}
        <Link component={RouterLink} to={ROUTES.REGISTER} sx={{ fontWeight: 600 }}>
          Create an account
        </Link>
      </Typography>
    </Box>
  );
};
