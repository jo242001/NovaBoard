import { configureStore } from '@reduxjs/toolkit';
import { listenerMiddleware } from './listeners';
import authReducer from './slices/authSlice';
import taskFiltersReducer from './slices/taskFiltersSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    taskFilters: taskFiltersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
