import { Box, Card, Skeleton, Stack } from '@mui/material';

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

export const PageHeaderSkeleton = () => (
  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
    <Box>
      <Skeleton variant="text" width={180} height={32} />
      <Skeleton variant="text" width={280} height={18} />
    </Box>
    <Skeleton variant="rounded" width={104} height={32} />
  </Stack>
);

export const StatCardsSkeleton = () => (
  <Box
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
    }}
  >
    {range(4).map((index) => (
      <Card key={index} sx={{ p: 2.25 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          <Skeleton variant="text" width={90} height={20} />
          <Skeleton variant="rounded" width={32} height={32} />
        </Stack>
        <Skeleton variant="text" width={70} height={44} />
        <Skeleton variant="text" width={130} height={16} />
      </Card>
    ))}
  </Box>
);

export const ChartsSkeleton = () => (
  <Box
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: { xs: '1fr', lg: 'repeat(12, 1fr)' },
    }}
  >
    {[8, 4, 6, 6].map((span, index) => (
      <Card key={index} sx={{ p: 2.5, gridColumn: { lg: `span ${span}` } }}>
        <Skeleton variant="text" width={140} height={22} />
        <Skeleton variant="text" width={200} height={16} sx={{ mb: 1.5 }} />
        <Skeleton variant="rounded" height={220} />
      </Card>
    ))}
  </Box>
);

export const ListCardSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <Card sx={{ p: 2.5 }}>
    <Skeleton variant="text" width={150} height={24} sx={{ mb: 1 }} />
    {range(rows).map((index) => (
      <Stack key={index} direction="row" spacing={1.5} sx={{ py: 1.25, alignItems: 'center' }}>
        <Skeleton variant="circular" width={28} height={28} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="70%" height={18} />
          <Skeleton variant="text" width="30%" height={14} />
        </Box>
      </Stack>
    ))}
  </Card>
);

export const DashboardSkeleton = () => (
  <Stack spacing={2.5} aria-busy="true" aria-label="Loading dashboard">
    <PageHeaderSkeleton />
    <StatCardsSkeleton />
    <ChartsSkeleton />
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
      <ListCardSkeleton />
      <ListCardSkeleton />
    </Box>
  </Stack>
);

export const TaskListSkeleton = ({ rows = 8 }: { rows?: number }) => (
  <Card aria-busy="true" aria-label="Loading tasks">
    {range(rows).map((index) => (
      <Stack
        key={index}
        direction="row"
        spacing={2}
        sx={{
          px: 2,
          py: 1.5,
          alignItems: 'center',
          borderBottom: index < rows - 1 ? 1 : 0,
          borderColor: 'divider',
        }}
      >
        <Skeleton
          variant="text"
          width={48}
          height={18}
          sx={{ display: { xs: 'none', md: 'block' } }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Skeleton variant="text" width={`${52 + ((index * 13) % 36)}%`} height={20} />
        </Box>
        <Skeleton
          variant="text"
          width={92}
          height={20}
          sx={{ display: { xs: 'none', sm: 'block' } }}
        />
        <Skeleton variant="circular" width={24} height={24} />
        <Skeleton
          variant="text"
          width={56}
          height={18}
          sx={{ display: { xs: 'none', md: 'block' } }}
        />
      </Stack>
    ))}
  </Card>
);

export const BoardSkeleton = () => (
  <Box
    aria-busy="true"
    aria-label="Loading board"
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: 'repeat(4, minmax(272px, 1fr))',
      overflowX: 'auto',
      pb: 1,
    }}
  >
    {range(4).map((column) => (
      <Box key={column} sx={{ p: 1.25, borderRadius: 3, bgcolor: 'action.hover' }}>
        <Stack direction="row" spacing={1} sx={{ px: 0.5, pb: 1.25, alignItems: 'center' }}>
          <Skeleton variant="circular" width={14} height={14} />
          <Skeleton variant="text" width={90} height={20} />
        </Stack>
        <Stack spacing={1.25}>
          {range(3 - (column % 2)).map((card) => (
            <Card key={card} sx={{ p: 1.5 }}>
              <Skeleton variant="text" width="35%" height={14} />
              <Skeleton variant="text" width="90%" height={20} />
              <Skeleton variant="text" width="60%" height={20} />
              <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 1 }}>
                <Skeleton variant="text" width={48} height={16} />
                <Skeleton variant="circular" width={22} height={22} />
              </Stack>
            </Card>
          ))}
        </Stack>
      </Box>
    ))}
  </Box>
);

export const ActivitySkeleton = () => (
  <Card sx={{ p: 2.5 }} aria-busy="true" aria-label="Loading activity">
    {range(7).map((index) => (
      <Stack key={index} direction="row" spacing={1.5} sx={{ py: 1.5 }}>
        <Skeleton variant="circular" width={28} height={28} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width={`${55 + ((index * 11) % 35)}%`} height={20} />
          <Skeleton variant="text" width={80} height={14} />
        </Box>
      </Stack>
    ))}
  </Card>
);

export const TeamSkeleton = () => (
  <Box
    aria-busy="true"
    aria-label="Loading team"
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
    }}
  >
    {range(6).map((index) => (
      <Card key={index} sx={{ p: 2.5 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Skeleton variant="circular" width={44} height={44} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="60%" height={22} />
            <Skeleton variant="text" width="80%" height={16} />
          </Box>
        </Stack>
        <Skeleton variant="rounded" height={6} sx={{ mt: 2.5 }} />
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          <Skeleton variant="rounded" width={72} height={22} />
          <Skeleton variant="rounded" width={72} height={22} />
        </Stack>
      </Card>
    ))}
  </Box>
);

export const NotificationsSkeleton = () => (
  <Box sx={{ p: 1.5 }}>
    {range(4).map((index) => (
      <Stack key={index} direction="row" spacing={1.5} sx={{ py: 1 }}>
        <Skeleton variant="circular" width={8} height={8} sx={{ mt: 1 }} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="45%" height={18} />
          <Skeleton variant="text" width="90%" height={16} />
        </Box>
      </Stack>
    ))}
  </Box>
);

/** Generic Suspense fallback used while a lazy route chunk loads. */
export const PageSkeleton = () => (
  <Stack spacing={2.5} aria-busy="true" aria-label="Loading page">
    <PageHeaderSkeleton />
    <TaskListSkeleton rows={6} />
  </Stack>
);
