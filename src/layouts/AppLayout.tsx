import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Box, Link } from '@mui/material';
import { LAYOUT } from '@/constants';
import { PageErrorBoundary } from '@/components/feedback/boundaries';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { PageSkeleton } from '@/components/skeletons/Skeletons';
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog';

export const AppLayout = () => {
  const { pathname } = useLocation();

  return (
    <Box sx={{ display: 'flex', height: '100dvh', bgcolor: 'background.default' }}>
      <Link
        href="#main-content"
        sx={{
          position: 'fixed',
          top: 8,
          left: 8,
          zIndex: (theme) => theme.zIndex.tooltip + 1,
          px: 1.5,
          py: 0.75,
          borderRadius: 2,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          transform: 'translateY(-200%)',
          '&:focus': { transform: 'none' },
        }}
      >
        Skip to content
      </Link>

      <Sidebar />

      <Box sx={{ flex: 1, minWidth: 0, p: { xs: 0, md: '8px 8px 8px 0' } }}>
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            bgcolor: 'background.paper',
            border: { md: 1 },
            borderColor: 'divider',
            borderRadius: { xs: 0, md: 3 },
          }}
        >
          <TopBar />
          <Box
            component="main"
            id="main-content"
            tabIndex={-1}
            sx={{ flex: 1, overflowY: 'auto', p: { xs: 2, md: 3 }, outline: 'none' }}
          >
            <Box sx={{ maxWidth: LAYOUT.CONTENT_MAX_WIDTH, mx: 'auto' }}>
              <PageErrorBoundary resetKeys={[pathname]}>
                <Suspense fallback={<PageSkeleton />}>
                  <Outlet />
                </Suspense>
              </PageErrorBoundary>
            </Box>
          </Box>
        </Box>
      </Box>

      <TaskFormDialog />
      <CommandPalette />
    </Box>
  );
};
