import { useState, type FormEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Link, Stack, TextField, Typography } from '@mui/material';
import { ROUTES } from '@/constants';
import { PasswordField } from '@/components/auth/PasswordField';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  authErrorCleared,
  register,
  selectAuthError,
  selectAuthPending,
} from '@/store/slices/authSlice';
import { notify } from '@/utils/toast';
import { getFirstName } from '@/utils/user';
import {
  email as emailRule,
  hasErrors,
  minLength,
  required,
  validate,
  type ValidationErrors,
} from '@/utils/validation';

interface RegisterForm {
  name: string;
  email: string;
  password: string;
}

export const RegisterPage = () => {
  useDocumentTitle('Create account');
  const dispatch = useAppDispatch();
  const pending = useAppSelector(selectAuthPending);
  const serverError = useAppSelector(selectAuthError);

  const [form, setForm] = useState<RegisterForm>({ name: '', email: '', password: '' });
  const [submitted, setSubmitted] = useState(false);

  const errors: ValidationErrors<RegisterForm> = {
    name: validate(form.name, required('Name')) ?? undefined,
    email: validate(form.email, required('Email'), emailRule) ?? undefined,
    password: validate(form.password, required('Password'), minLength('Password', 6)) ?? undefined,
  };

  const update = (key: keyof RegisterForm, value: string) => {
    if (serverError) dispatch(authErrorCleared());
    setForm((current) => ({ ...current, [key]: value }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors(errors)) return;
    const result = await dispatch(register(form));
    if (register.fulfilled.match(result)) {
      notify.success(`Welcome to NovaBoard, ${getFirstName(result.payload.user.name)}`);
    }
  };

  return (
    <Box component="form" onSubmit={(event) => void onSubmit(event as FormEvent)} noValidate>
      <Typography variant="h4" component="h1">
        Create your account
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>
        Join your team on NovaBoard.
      </Typography>

      {serverError && (
        <Alert severity="error" sx={{ mb: 2 }} role="alert">
          {serverError}
        </Alert>
      )}

      <Stack spacing={2}>
        <TextField
          label="Full name"
          autoComplete="name"
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
          error={submitted && Boolean(errors.name)}
          helperText={submitted ? errors.name : undefined}
          autoFocus
          fullWidth
          required
        />
        <TextField
          label="Work email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={submitted && Boolean(errors.email)}
          helperText={submitted ? errors.email : undefined}
          fullWidth
          required
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => update('password', event.target.value)}
          error={submitted && Boolean(errors.password)}
          helperText={submitted ? errors.password : 'At least 6 characters.'}
          showStrength
          required
        />
        <Button type="submit" variant="contained" size="large" disabled={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </Stack>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
        Already have an account?{' '}
        <Link component={RouterLink} to={ROUTES.LOGIN} sx={{ fontWeight: 600 }}>
          Sign in
        </Link>
      </Typography>
    </Box>
  );
};
