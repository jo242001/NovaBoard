import type { ReactNode } from 'react';
import { Box, Card, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';

interface StatCardProps {
  label: string;
  value: number | string;
  helper?: string;
  icon: ReactNode;
  /** Palette key used to tint the icon tile and helper text. */
  tone?: 'primary' | 'success' | 'warning' | 'error';
}

export const StatCard = ({ label, value, helper, icon, tone = 'primary' }: StatCardProps) => (
  <Card sx={{ p: 2.25, height: '100%' }}>
    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
        {label}
      </Typography>
      <Box
        aria-hidden
        sx={{
          width: 32,
          height: 32,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 2,
          color: `${tone}.main`,
          bgcolor: (theme) => alpha(theme.palette[tone].main, 0.12),
          '& svg': { fontSize: 18 },
        }}
      >
        {icon}
      </Box>
    </Stack>
    <Typography
      sx={{ mt: 0.5, fontSize: 32, fontWeight: 650, letterSpacing: '-0.03em', lineHeight: 1.25 }}
    >
      {value}
    </Typography>
    {helper && (
      <Typography variant="caption" color="text.secondary">
        {helper}
      </Typography>
    )}
  </Card>
);
