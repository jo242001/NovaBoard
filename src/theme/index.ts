import { alpha, createTheme, type PaletteMode, type Theme } from '@mui/material/styles';
import { tokens } from './tokens';

const FONT_STACK =
  '"Inter Variable", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

export const getAppTheme = (mode: PaletteMode): Theme => {
  const t = tokens[mode];

  const base = createTheme({
    palette: {
      mode,
      primary: { main: t.primary, contrastText: '#FFFFFF' },
      secondary: { main: t.secondary },
      success: { main: t.success },
      warning: { main: t.warning },
      error: { main: t.error },
      info: { main: t.info },
      background: { default: t.bg, paper: t.paper },
      text: { primary: t.text, secondary: t.textSecondary, disabled: t.textDisabled },
      divider: t.border,
      action: { hover: t.hover, selected: t.selected },
    },
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: FONT_STACK,
      fontSize: 14,
      h4: { fontSize: '1.75rem', fontWeight: 650, letterSpacing: '-0.025em', lineHeight: 1.2 },
      h5: { fontSize: '1.25rem', fontWeight: 650, letterSpacing: '-0.02em', lineHeight: 1.3 },
      h6: { fontSize: '1rem', fontWeight: 600, letterSpacing: '-0.01em' },
      subtitle1: { fontSize: '0.9375rem', fontWeight: 600, letterSpacing: '-0.005em' },
      subtitle2: { fontSize: '0.8125rem', fontWeight: 600 },
      body1: { fontSize: '0.875rem', lineHeight: 1.5 },
      body2: { fontSize: '0.8125rem', lineHeight: 1.5 },
      caption: { fontSize: '0.75rem', lineHeight: 1.4 },
      overline: {
        fontSize: '0.6875rem',
        fontWeight: 600,
        letterSpacing: '0.06em',
        lineHeight: 1.4,
      },
      button: { fontSize: '0.8125rem', fontWeight: 550, textTransform: 'none' },
    },
  });

  const { palette } = base;
  const softBorder = `1px solid ${palette.divider}`;

  return createTheme(base, {
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { WebkitTextSizeAdjust: '100%' },
          body: { fontFeatureSettings: '"cv11", "ss01"', textRendering: 'optimizeLegibility' },
          '*::-webkit-scrollbar': { width: 10, height: 10 },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: alpha(palette.text.primary, 0.16),
            borderRadius: 8,
            border: '2px solid transparent',
            backgroundClip: 'content-box',
          },
          '*::-webkit-scrollbar-thumb:hover': {
            backgroundColor: alpha(palette.text.primary, 0.28),
          },
          ':focus-visible': {
            outline: `2px solid ${palette.primary.main}`,
            outlineOffset: 2,
          },
          '::selection': { backgroundColor: alpha(palette.primary.main, 0.28) },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: 8,
            boxShadow: 'none',
            '&:hover': { boxShadow: 'none' },
          },
          sizeSmall: { padding: '4px 10px' },
          sizeMedium: { padding: '6px 14px' },
          outlined: {
            borderColor: palette.divider,
            color: palette.text.primary,
            '&:hover': {
              borderColor: alpha(palette.text.primary, 0.28),
              backgroundColor: palette.action.hover,
            },
          },
          text: {
            color: palette.text.secondary,
            '&:hover': { backgroundColor: palette.action.hover, color: palette.text.primary },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: { borderRadius: 8, color: palette.text.secondary },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { border: softBorder, borderRadius: 12, boxShadow: 'none' },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 6, height: 22, fontSize: 12, fontWeight: 500 },
          label: { paddingLeft: 8, paddingRight: 8 },
          sizeSmall: { height: 20 },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: false, enterDelay: 400 },
        styleOverrides: {
          tooltip: {
            backgroundColor: mode === 'light' ? '#15171C' : '#2A2C33',
            color: '#F5F6F8',
            fontSize: 12,
            fontWeight: 500,
            borderRadius: 6,
            padding: '4px 8px',
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            backgroundColor: t.elevated,
            border: softBorder,
            borderRadius: 12,
            boxShadow:
              mode === 'light'
                ? '0 8px 30px rgba(15, 23, 42, 0.12)'
                : '0 8px 30px rgba(0, 0, 0, 0.55)',
          },
        },
      },
      MuiMenu: {
        styleOverrides: { list: { padding: 4 } },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            minHeight: 32,
            fontSize: 13,
            '&.Mui-selected': { backgroundColor: palette.action.selected },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: t.elevated,
            border: softBorder,
            borderRadius: 16,
            boxShadow:
              mode === 'light'
                ? '0 24px 60px rgba(15, 23, 42, 0.18)'
                : '0 24px 60px rgba(0, 0, 0, 0.6)',
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontSize: '1rem', fontWeight: 600, padding: '18px 24px 8px' } },
      },
      MuiDialogActions: {
        styleOverrides: { root: { padding: '12px 24px 20px' } },
      },
      MuiTextField: { defaultProps: { size: 'small', variant: 'outlined' } },
      MuiFormControl: { defaultProps: { size: 'small' } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: mode === 'light' ? '#FFFFFF' : alpha('#FFFFFF', 0.02),
            '& .MuiOutlinedInput-notchedOutline': { borderColor: palette.divider },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha(palette.text.primary, 0.3),
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottom: softBorder, padding: '8px 16px' },
          head: {
            color: palette.text.secondary,
            fontSize: 12,
            fontWeight: 500,
            backgroundColor: mode === 'light' ? '#FAFAFB' : alpha('#FFFFFF', 0.02),
            padding: '8px 16px',
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: { root: { borderRadius: 8 } },
      },
      MuiSkeleton: {
        defaultProps: { animation: 'wave' },
        styleOverrides: {
          root: { backgroundColor: alpha(palette.text.primary, mode === 'light' ? 0.07 : 0.1) },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { borderRadius: 999, height: 6, backgroundColor: palette.action.hover },
          bar: { borderRadius: 999 },
        },
      },
      MuiAlert: {
        styleOverrides: { root: { borderRadius: 10, fontSize: 13 } },
      },
      MuiLink: {
        defaultProps: { underline: 'hover' },
      },
    },
  });
};
