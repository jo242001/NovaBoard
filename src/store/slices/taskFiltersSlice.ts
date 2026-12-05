import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { TaskFilters, TaskSortKey } from '@/types';
import type { RootState } from '@/store';

interface TaskFiltersState {
  filters: TaskFilters;
  sort: TaskSortKey;
}

export const DEFAULT_TASK_FILTERS: TaskFilters = {
  search: '',
  status: 'all',
  priority: 'all',
  assigneeId: 'all',
};

const initialState: TaskFiltersState = {
  filters: DEFAULT_TASK_FILTERS,
  sort: 'updated',
};

const taskFiltersSlice = createSlice({
  name: 'taskFilters',
  initialState,
  reducers: {
    filtersUpdated(state, action: PayloadAction<Partial<TaskFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    filtersReset(state) {
      state.filters = DEFAULT_TASK_FILTERS;
    },
    sortChanged(state, action: PayloadAction<TaskSortKey>) {
      state.sort = action.payload;
    },
  },
});

export const { filtersUpdated, filtersReset, sortChanged } = taskFiltersSlice.actions;
export default taskFiltersSlice.reducer;

export const selectTaskFilters = (state: RootState) => state.taskFilters.filters;
export const selectTaskSort = (state: RootState) => state.taskFilters.sort;
