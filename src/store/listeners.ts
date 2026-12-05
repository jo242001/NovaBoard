import { createListenerMiddleware } from '@reduxjs/toolkit';
import { STORAGE_KEYS } from '@/constants';
import { authService } from '@/services/authService';
import { storage } from '@/utils/storage';
import type { AppDispatch, RootState } from '@/store';
import { loggedOut, login, register } from './slices/authSlice';
import { sidebarCollapsedToggled, themeModeToggled } from './slices/uiSlice';

/** Side effects (persistence) live here so reducers stay pure. */
export const listenerMiddleware = createListenerMiddleware();

const startAppListening = listenerMiddleware.startListening.withTypes<RootState, AppDispatch>();

startAppListening({
  actionCreator: login.fulfilled,
  effect: (action) => authService.persistSession(action.payload),
});

startAppListening({
  actionCreator: register.fulfilled,
  effect: (action) => authService.persistSession(action.payload),
});

startAppListening({
  actionCreator: loggedOut,
  effect: () => authService.clearSession(),
});

startAppListening({
  actionCreator: themeModeToggled,
  effect: (_action, api) => storage.set(STORAGE_KEYS.THEME, api.getState().ui.themeMode),
});

startAppListening({
  actionCreator: sidebarCollapsedToggled,
  effect: (_action, api) =>
    storage.set(STORAGE_KEYS.SIDEBAR_COLLAPSED, api.getState().ui.sidebarCollapsed),
});
