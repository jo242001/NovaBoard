import {
  Badge,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { NavLink } from 'react-router-dom';
import { APP_NAME, LAYOUT, ROLE_LABELS, ROUTES, WORKSPACE_NAME } from '@/constants';
import { Logo } from '@/components/common/Logo';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useTasksQuery } from '@/hooks/queries/useTasks';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import {
  mobileNavOpenChanged,
  selectMobileNavOpen,
  selectSidebarCollapsed,
  sidebarCollapsedToggled,
} from '@/store/slices/uiSlice';
import { NAV_ITEMS } from './navigation';

interface SidebarContentProps {
  collapsed: boolean;
  onNavigate?: () => void;
  showCollapseToggle: boolean;
}

const SidebarContent = ({ collapsed, onNavigate, showCollapseToggle }: SidebarContentProps) => {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { data: tasks } = useTasksQuery();
  const openCount = tasks?.filter((task) => task.status !== 'completed').length ?? 0;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 1.25, gap: 1.5 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          gap: 1.25,
          px: 0.75,
          pt: 0.5,
          justifyContent: collapsed ? 'center' : 'flex-start',
        }}
      >
        <Logo size={30} />
        {!collapsed && (
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="subtitle2" noWrap sx={{ lineHeight: 1.2 }}>
              {APP_NAME}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {WORKSPACE_NAME}
            </Typography>
          </Box>
        )}
        {showCollapseToggle && !collapsed && (
          <Tooltip title="Collapse sidebar">
            <IconButton
              size="small"
              aria-label="Collapse sidebar"
              onClick={() => dispatch(sidebarCollapsedToggled())}
            >
              <ChevronLeftRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      {showCollapseToggle && collapsed && (
        <Tooltip title="Expand sidebar" placement="right">
          <IconButton
            size="small"
            aria-label="Expand sidebar"
            onClick={() => dispatch(sidebarCollapsedToggled())}
            sx={{ alignSelf: 'center' }}
          >
            <ChevronRightRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      <Box component="nav" aria-label="Main navigation" sx={{ flex: 1 }}>
        {!collapsed && (
          <Typography
            variant="overline"
            color="text.disabled"
            sx={{ px: 1.25, display: 'block', mb: 0.5 }}
          >
            Workspace
          </Typography>
        )}
        <List disablePadding sx={{ display: 'grid', gap: 0.25 }}>
          {NAV_ITEMS.map((item) => {
            const button = (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                onClick={onNavigate}
                sx={{
                  py: 0.75,
                  px: collapsed ? 0 : 1.25,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  color: 'text.secondary',
                  '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
                  '&.active': {
                    bgcolor: 'action.selected',
                    color: 'text.primary',
                    fontWeight: 600,
                  },
                  '&.active .MuiListItemIcon-root': { color: 'primary.main' },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: collapsed ? 0 : 32,
                    color: 'inherit',
                    justifyContent: 'center',
                    '& svg': { fontSize: 19 },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!collapsed && (
                  <>
                    <ListItemText
                      primary={item.label}
                      slotProps={{ primary: { variant: 'body2', sx: { fontWeight: 'inherit' } } }}
                    />
                    {item.to === ROUTES.TASKS && openCount > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        {openCount}
                      </Typography>
                    )}
                  </>
                )}
              </ListItemButton>
            );

            return collapsed ? (
              <Tooltip key={item.to} title={item.label} placement="right">
                <Badge
                  color="primary"
                  variant="dot"
                  invisible={item.to !== ROUTES.TASKS || openCount === 0}
                  sx={{ display: 'block', '& .MuiBadge-badge': { top: 8, right: 8 } }}
                >
                  {button}
                </Badge>
              </Tooltip>
            ) : (
              button
            );
          })}
        </List>
      </Box>

      {user && (
        <Stack
          direction="row"
          spacing={1.25}
          sx={{
            alignItems: 'center',
            p: 1,
            borderRadius: 2.5,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}
        >
          <UserAvatar name={user.name} seed={user.id} size={30} tooltip={collapsed} />
          {!collapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" noWrap sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                {user.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {ROLE_LABELS[user.role]}
              </Typography>
            </Box>
          )}
        </Stack>
      )}
    </Box>
  );
};

export const Sidebar = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const collapsed = useAppSelector(selectSidebarCollapsed);
  const mobileOpen = useAppSelector(selectMobileNavOpen);

  if (!isDesktop) {
    return (
      <Drawer
        open={mobileOpen}
        onClose={() => dispatch(mobileNavOpenChanged(false))}
        slotProps={{
          paper: { sx: { width: LAYOUT.SIDEBAR_WIDTH, bgcolor: 'background.default' } },
        }}
      >
        <SidebarContent
          collapsed={false}
          showCollapseToggle={false}
          onNavigate={() => dispatch(mobileNavOpenChanged(false))}
        />
      </Drawer>
    );
  }

  return (
    <Box
      component="aside"
      sx={{
        width: collapsed ? LAYOUT.SIDEBAR_COLLAPSED_WIDTH : LAYOUT.SIDEBAR_WIDTH,
        flexShrink: 0,
        overflow: 'hidden',
        transition: theme.transitions.create('width', { duration: 180 }),
      }}
    >
      <SidebarContent collapsed={collapsed} showCollapseToggle />
    </Box>
  );
};
