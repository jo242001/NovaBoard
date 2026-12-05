import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PaletteMode } from '@mui/material';
import { STORAGE_KEYS } from '@/constants';
import type { TaskStatus } from '@/types';
import { storage } from '@/utils/storage';
import type { RootState } from '@/store';

interface TaskDialogState {
  open: boolean;
  taskId: string | null;
  defaultStatus: TaskStatus;
}

interface UiState {
  themeMode: PaletteMode;
  sidebarCollapsed: boolean;
  mobileNavOpen: boolean;
  commandPaletteOpen: boolean;
  taskDialog: TaskDialogState;
}

const getInitialThemeMode = (): PaletteMode => {
  const stored = storage.get<unknown>(STORAGE_KEYS.THEME);
  if (stored === 'light' || stored === 'dark') return stored;
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
};

const initialState: UiState = {
  themeMode: getInitialThemeMode(),
  sidebarCollapsed: storage.get<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED) ?? false,
  mobileNavOpen: false,
  commandPaletteOpen: false,
  taskDialog: { open: false, taskId: null, defaultStatus: 'todo' },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    themeModeToggled(state) {
      state.themeMode = state.themeMode === 'light' ? 'dark' : 'light';
    },
    sidebarCollapsedToggled(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    mobileNavOpenChanged(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload;
    },
    commandPaletteOpenChanged(state, action: PayloadAction<boolean>) {
      state.commandPaletteOpen = action.payload;
    },
    createTaskDialogOpened(state, action: PayloadAction<{ status?: TaskStatus } | undefined>) {
      state.taskDialog = {
        open: true,
        taskId: null,
        defaultStatus: action.payload?.status ?? 'todo',
      };
    },
    editTaskDialogOpened(state, action: PayloadAction<string>) {
      state.taskDialog = { open: true, taskId: action.payload, defaultStatus: 'todo' };
    },
    taskDialogClosed(state) {
      state.taskDialog.open = false;
    },
  },
});

export const {
  themeModeToggled,
  sidebarCollapsedToggled,
  mobileNavOpenChanged,
  commandPaletteOpenChanged,
  createTaskDialogOpened,
  editTaskDialogOpened,
  taskDialogClosed,
} = uiSlice.actions;

export default uiSlice.reducer;

export const selectThemeMode = (state: RootState) => state.ui.themeMode;
export const selectSidebarCollapsed = (state: RootState) => state.ui.sidebarCollapsed;
export const selectMobileNavOpen = (state: RootState) => state.ui.mobileNavOpen;
export const selectCommandPaletteOpen = (state: RootState) => state.ui.commandPaletteOpen;
export const selectTaskDialog = (state: RootState) => state.ui.taskDialog;
