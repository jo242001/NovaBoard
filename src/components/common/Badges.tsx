import { Box, Typography, type TypographyProps } from '@mui/material';
import { PRIORITY_META, STATUS_META } from '@/constants';
import type { TaskPriority, TaskStatus } from '@/types';
import { PriorityIcon } from './PriorityIcon';
import { StatusIcon } from './StatusIcon';

interface BadgeProps {
  variant?: TypographyProps['variant'];
  /** Hide the text and render only the glyph (a tooltip/aria-label should be provided by the parent). */
  iconOnly?: boolean;
}

export const StatusBadge = ({
  status,
  variant = 'body2',
  iconOnly = false,
}: BadgeProps & { status: TaskStatus }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.875, minWidth: 0 }}>
    <StatusIcon status={status} />
    {!iconOnly && (
      <Typography variant={variant} noWrap sx={{ fontWeight: 500 }}>
        {STATUS_META[status].label}
      </Typography>
    )}
  </Box>
);

export const PriorityBadge = ({
  priority,
  variant = 'body2',
  iconOnly = false,
}: BadgeProps & { priority: TaskPriority }) => (
  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.875, minWidth: 0 }}>
    <PriorityIcon priority={priority} />
    {!iconOnly && (
      <Typography variant={variant} noWrap sx={{ fontWeight: 500 }}>
        {PRIORITY_META[priority].label}
      </Typography>
    )}
  </Box>
);
