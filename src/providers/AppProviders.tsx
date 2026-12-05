import { useMemo, useState, type ReactNode } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { CssBaseline, GlobalStyles } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { Toaster } from 'sonner';
import { store } from '@/store';
import { useAppSelector } from '@/hooks/redux';
import { createQueryClient } from '@/services/queryClient';
import { selectThemeMode } from '@/store/slices/uiSlice';
import { getAppTheme } from '@/theme';

const ThemedApp = ({ children }: { children: ReactNode }) => {
  const mode = useAppSelector(selectThemeMode);
  const theme = useMemo(() => getAppTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <GlobalStyles styles={{ '#root': { minHeight: '100dvh' } }} />
      {children}
      <Toaster
        theme={mode}
        position="bottom-right"
        closeButton
        richColors
        toastOptions={{ style: { fontFamily: theme.typography.fontFamily } }}
      />
    </ThemeProvider>
  );
};

export const AppProviders = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(createQueryClient);

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        <ThemedApp>{children}</ThemedApp>
      </QueryClientProvider>
    </ReduxProvider>
  );
};
