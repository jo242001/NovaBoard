export interface ThemeTokens {
  bg: string;
  paper: string;
  elevated: string;
  border: string;
  hover: string;
  selected: string;
  text: string;
  textSecondary: string;
  textDisabled: string;
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export const tokens: Record<'light' | 'dark', ThemeTokens> = {
  light: {
    bg: '#F3F4F6',
    paper: '#FFFFFF',
    elevated: '#FFFFFF',
    border: '#E5E7EC',
    hover: 'rgba(15, 23, 42, 0.04)',
    selected: 'rgba(94, 106, 210, 0.10)',
    text: '#15171C',
    textSecondary: '#5B6270',
    textDisabled: '#9AA1AE',
    primary: '#5E6AD2',
    secondary: '#0E7490',
    success: '#1F9D63',
    warning: '#C27803',
    error: '#DC3A41',
    info: '#2F6FED',
  },
  dark: {
    bg: '#0B0C0E',
    paper: '#121316',
    elevated: '#1A1B1F',
    border: '#24262B',
    hover: 'rgba(255, 255, 255, 0.05)',
    selected: 'rgba(124, 134, 238, 0.16)',
    text: '#ECEDEF',
    textSecondary: '#9BA1AD',
    textDisabled: '#636978',
    primary: '#6B76E6',
    secondary: '#38BDF8',
    success: '#34C27F',
    warning: '#E8A935',
    error: '#F2555A',
    info: '#5B9BFF',
  },
};
