import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import { authService } from '@/services/authService';
import type { AuthUser, LoginCredentials, RegisterInput } from '@/types';
import { getErrorMessage } from '@/utils/errors';
import { createAppAsyncThunk } from '@/store/createAppAsyncThunk';
import type { RootState } from '@/store';

type RequestStatus = 'idle' | 'pending' | 'failed';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  status: RequestStatus;
  error: string | null;
}

const session = authService.restoreSession();

const initialState: AuthState = {
  user: session?.user ?? null,
  token: session?.token ?? null,
  status: 'idle',
  error: null,
};

export const login = createAppAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to sign in.'));
    }
  },
);

export const register = createAppAsyncThunk(
  'auth/register',
  async (input: RegisterInput, { rejectWithValue }) => {
    try {
      return await authService.register(input);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Unable to create your account.'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
    },
    authErrorCleared(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(isAnyOf(login.pending, register.pending), (state) => {
        state.status = 'pending';
        state.error = null;
      })
      .addMatcher(isAnyOf(login.fulfilled, register.fulfilled), (state, action) => {
        state.status = 'idle';
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addMatcher(isAnyOf(login.rejected, register.rejected), (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Something went wrong.';
      });
  },
});

export const { loggedOut, authErrorCleared } = authSlice.actions;
export default authSlice.reducer;

export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) => state.auth.user !== null;
export const selectAuthPending = (state: RootState) => state.auth.status === 'pending';
export const selectAuthError = (state: RootState) => state.auth.error;
