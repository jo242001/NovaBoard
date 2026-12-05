import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Box, Card, Skeleton, Stack, Typography } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { APP_NAME, type PRIORITY_META, type STATUS_META } from '@/constants';
import { Logo } from '@/components/common/Logo';
import { StatusIcon } from '@/components/common/StatusIcon';
import { PriorityIcon } from '@/components/common/PriorityIcon';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { ErrorState } from '@/components/feedback/ErrorState';

const HIGHLIGHTS = [
  'Drag-and-drop Kanban with instant, optimistic updates',
  'Live analytics for throughput, priority and team workload',
  'Role-based access, activity timeline and notifications',
];

const PreviewCard = () => (
  <Card
    sx={{
      p: 2,
      width: 320,
      bgcolor: 'rgba(255,255,255,0.06)',
      borderColor: 'rgba(255,255,255,0.14)',
      backdropFilter: 'blur(6px)',
      color: '#fff',
    }}
  >
    <Stack spacing={1.5}>
      {[
        {
          key: 'NB-14',
          title: 'Kubernetes autoscaling policies',
          status: 'review',
          priority: 'high',
        },
        {
          key: 'NB-9',
          title: 'Role-based access controls',
          status: 'in_progress',
          priority: 'critical',
        },
        { key: 'NB-3', title: 'Kanban drag-and-drop', status: 'completed', priority: 'medium' },
      ].map((row) => (
        <Stack key={row.key} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <StatusIcon status={row.status as keyof typeof STATUS_META} />
          <Typography variant="caption" sx={{ opacity: 0.6, fontFamily: 'monospace' }}>
            {row.key}
          </Typography>
          <Typography variant="body2" noWrap sx={{ flex: 1, fontWeight: 500 }}>
            {row.title}
          </Typography>
          <PriorityIcon priority={row.priority as keyof typeof PRIORITY_META} />
        </Stack>
      ))}
    </Stack>
  </Card>
);

export const AuthLayout = () => (
  <Box
    sx={{
      minHeight: '100dvh',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' },
      bgcolor: 'background.default',
    }}
  >
    <Box
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 6,
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        background:
          'radial-gradient(1200px 600px at 0% 0%, rgba(124,134,238,0.55), transparent 55%), radial-gradient(900px 500px at 100% 100%, rgba(14,116,144,0.45), transparent 55%), #0F1020',
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Logo size={34} />
        <Typography variant="h6">{APP_NAME}</Typography>
      </Stack>

      <Box>
        <Typography
          sx={{
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            lineHeight: 1.1,
            maxWidth: 480,
          }}
        >
          Plan, track and ship work with your team.
        </Typography>
        <Stack spacing={1.25} sx={{ mt: 3, maxWidth: 440 }}>
          {HIGHLIGHTS.map((text) => (
            <Stack key={text} direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
              <CheckRoundedIcon sx={{ fontSize: 18, mt: 0.25, color: '#9DA6FF' }} />
              <Typography sx={{ opacity: 0.85 }}>{text}</Typography>
            </Stack>
          ))}
        </Stack>
        <Box sx={{ mt: 5 }}>
          <PreviewCard />
        </Box>
      </Box>

      <Typography variant="caption" sx={{ opacity: 0.55 }}>
        Demo environment · all data stays in your browser
      </Typography>
    </Box>

    <Box component="main" sx={{ display: 'grid', placeItems: 'center', p: { xs: 2.5, sm: 4 } }}>
      <Box sx={{ width: '100%', maxWidth: 400 }}>
        <Stack
          direction="row"
          spacing={1.25}
          sx={{ alignItems: 'center', mb: 4, display: { md: 'none' } }}
        >
          <Logo size={30} />
          <Typography variant="h6">{APP_NAME}</Typography>
        </Stack>
        <ErrorBoundary
          fallback={({ error, reset }) => <ErrorState error={error} onRetry={reset} />}
        >
          <Suspense
            fallback={
              <Stack spacing={2} aria-busy="true" aria-label="Loading form">
                <Skeleton variant="text" width={160} height={36} />
                <Skeleton variant="rounded" height={40} />
                <Skeleton variant="rounded" height={40} />
                <Skeleton variant="rounded" height={40} />
              </Stack>
            }
          >
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </Box>
    </Box>
  </Box>
);
