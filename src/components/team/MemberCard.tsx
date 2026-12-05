import { Box, Button, Card, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import { ROLE_LABELS } from '@/constants';
import { UserAvatar } from '@/components/common/UserAvatar';
import type { PublicUser } from '@/types';

interface MemberCardProps {
  user: PublicUser;
  open: number;
  completed: number;
  overdue: number;
  isCurrentUser: boolean;
  onViewTasks: () => void;
}

export const MemberCard = ({
  user,
  open,
  completed,
  overdue,
  isCurrentUser,
  onViewTasks,
}: MemberCardProps) => {
  const total = open + completed;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <Card sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <UserAvatar name={user.name} seed={user.id} size={44} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography variant="subtitle1" noWrap>
              {user.name}
            </Typography>
            {isCurrentUser && <Chip size="small" label="You" color="primary" variant="outlined" />}
          </Stack>
          <Typography variant="body2" color="text.secondary" noWrap>
            {user.title}
          </Typography>
        </Box>
        <Chip
          size="small"
          label={ROLE_LABELS[user.role]}
          color={user.role === 'admin' ? 'primary' : 'default'}
          variant={user.role === 'admin' ? 'filled' : 'outlined'}
        />
      </Stack>

      <Box>
        <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
          <Typography variant="caption" color="text.secondary">
            Completion
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            {progress}%
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={progress}
          color="success"
          aria-label={`${user.name} has completed ${progress}% of assigned tasks`}
        />
      </Box>

      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Chip size="small" variant="outlined" label={`${open} open`} />
        <Chip size="small" variant="outlined" label={`${completed} done`} />
        {overdue > 0 && (
          <Chip size="small" color="error" variant="outlined" label={`${overdue} overdue`} />
        )}
      </Stack>

      <Stack
        direction="row"
        sx={{ mt: 'auto', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="caption" color="text.secondary" noWrap sx={{ minWidth: 0 }}>
          {user.email}
        </Typography>
        <Button size="small" onClick={onViewTasks} disabled={total === 0}>
          View tasks
        </Button>
      </Stack>
    </Card>
  );
};
