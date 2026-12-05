import { Box } from '@mui/material';

interface LogoProps {
  size?: number;
}

export const Logo = ({ size = 28 }: LogoProps) => (
  <Box
    aria-hidden
    sx={{
      width: size,
      height: size,
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      borderRadius: `${Math.round(size * 0.3)}px`,
      color: '#fff',
      background: 'linear-gradient(145deg, #7C86EE 0%, #5E6AD2 55%, #4651B8 100%)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 1px 2px rgba(70,81,184,0.4)',
    }}
  >
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="3.4" height="12" rx="1.1" fill="currentColor" opacity="0.95" />
      <rect x="6.3" y="2" width="3.4" height="7.5" rx="1.1" fill="currentColor" opacity="0.75" />
      <rect x="10.6" y="2" width="3.4" height="9.5" rx="1.1" fill="currentColor" opacity="0.55" />
    </svg>
  </Box>
);
