import { useLocation } from 'react-router-dom';
import {
  Box,
  Button,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { LAYOUT, WORKSPACE_NAME } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { usePermissions } from '@/hooks/usePermissions';
import {
  commandPaletteOpenChanged,
  createTaskDialogOpened,
  mobileNavOpenChanged,
  selectThemeMode,
  themeModeToggled,
} from '@/store/slices/uiSlice';
import { modKeyLabel } from '@/utils/platform';
import { NotificationsMenu } from './NotificationsMenu';
import { UserMenu } from './UserMenu';
import { getPageTitle } from './navigation';

export const TopBar = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const { can } = usePermissions();
  const mode = useAppSelector(selectThemeMode);
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const isNarrow = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Box
      component="header"
      sx={{
        height: LAYOUT.TOPBAR_HEIGHT,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: { xs: 1.5, md: 2.5 },
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      {!isDesktop && (
        <IconButton
          aria-label="Open navigation"
          onClick={() => dispatch(mobileNavOpenChanged(true))}
        >
          <MenuRoundedIcon />
        </IconButton>
      )}

      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
        {!isNarrow && (
          <>
            <Typography variant="body2" color="text.secondary" noWrap>
              {WORKSPACE_NAME}
            </Typography>
            <Typography variant="body2" color="text.disabled">
              /
            </Typography>
          </>
        )}
        <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
          {getPageTitle(pathname)}
        </Typography>
      </Stack>

      <Box sx={{ flex: 1 }} />

      {isNarrow ? (
        <IconButton aria-label="Search" onClick={() => dispatch(commandPaletteOpenChanged(true))}>
          <SearchRoundedIcon fontSize="small" />
        </IconButton>
      ) : (
        <Button
          variant="outlined"
          onClick={() => dispatch(commandPaletteOpenChanged(true))}
          startIcon={<SearchRoundedIcon fontSize="small" />}
          aria-label="Search or run a command"
          sx={{
            justifyContent: 'flex-start',
            color: 'text.secondary',
            minWidth: { sm: 150, md: 240 },
            fontWeight: 400,
          }}
        >
          <Box component="span" sx={{ flex: 1, textAlign: 'left' }}>
            Search…
          </Box>
          <Box
            component="kbd"
            sx={{
              px: 0.75,
              py: 0.125,
              fontSize: 11,
              fontFamily: 'inherit',
              borderRadius: 1,
              border: 1,
              borderColor: 'divider',
              color: 'text.secondary',
            }}
          >
            {modKeyLabel()} K
          </Box>
        </Button>
      )}

      {can('task:create') && (
        <Tooltip title="New task (C)">
          <Button
            variant="contained"
            startIcon={isNarrow ? undefined : <AddRoundedIcon />}
            onClick={() => dispatch(createTaskDialogOpened(undefined))}
            aria-label="New task"
            sx={{ minWidth: isNarrow ? 36 : undefined, px: isNarrow ? 0 : undefined }}
          >
            {isNarrow ? <AddRoundedIcon fontSize="small" /> : 'New task'}
          </Button>
        </Tooltip>
      )}

      <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
        <IconButton
          onClick={() => dispatch(themeModeToggled())}
          aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {mode === 'light' ? (
            <DarkModeOutlinedIcon fontSize="small" />
          ) : (
            <LightModeOutlinedIcon fontSize="small" />
          )}
        </IconButton>
      </Tooltip>

      <NotificationsMenu />
      <UserMenu />
    </Box>
  );
};
