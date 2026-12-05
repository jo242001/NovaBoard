import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  ButtonBase,
  Chip,
  Divider,
  ListItemIcon,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import { useQueryClient } from '@tanstack/react-query';
import { ROLE_LABELS, ROUTES } from '@/constants';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { workspaceService } from '@/services/workspaceService';
import { getErrorMessage } from '@/utils/errors';
import { notify } from '@/utils/toast';

export const UserMenu = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const { can } = usePermissions();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  if (!user) return null;

  const resetDemoData = async () => {
    setResetting(true);
    try {
      await workspaceService.resetDemoData(user);
      await queryClient.invalidateQueries();
      notify.success('Demo data restored');
      setConfirmReset(false);
    } catch (error) {
      notify.error(getErrorMessage(error));
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <ButtonBase
        onClick={(event) => setAnchor(event.currentTarget)}
        aria-label="Account menu"
        aria-haspopup="menu"
        sx={{ borderRadius: '50%', ml: 0.5 }}
      >
        <UserAvatar name={user.name} seed={user.id} size={30} />
      </ButtonBase>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 232, mt: 1 } } }}
      >
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 650 }}>
            {user.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.75 }}>
            {user.email}
          </Typography>
          <Chip
            size="small"
            label={ROLE_LABELS[user.role]}
            color={user.role === 'admin' ? 'primary' : 'default'}
            variant="outlined"
          />
        </Box>
        <Divider sx={{ my: 0.5 }} />
        {can('workspace:reset') && (
          <MenuItem
            onClick={() => {
              setAnchor(null);
              setConfirmReset(true);
            }}
          >
            <ListItemIcon>
              <RestartAltRoundedIcon fontSize="small" />
            </ListItemIcon>
            Reset demo data
          </MenuItem>
        )}
        <MenuItem
          onClick={() => {
            setAnchor(null);
            logout();
            navigate(ROUTES.LOGIN, { replace: true });
          }}
        >
          <ListItemIcon>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        description="This restores the original sample tasks, activity and notifications, and discards any changes you made in this browser."
        confirmLabel="Reset data"
        destructive
        loading={resetting}
        onConfirm={() => void resetDemoData()}
        onClose={() => setConfirmReset(false)}
      />
    </>
  );
};
