import { useState } from 'react';
import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  type TextFieldProps,
} from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { getPasswordStrength } from '@/utils/validation';

type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'value'> & {
  value: string;
  showStrength?: boolean;
};

const STRENGTH_COLORS = [
  'error.main',
  'error.main',
  'warning.main',
  'info.main',
  'success.main',
] as const;

export const PasswordField = ({ value, showStrength = false, ...props }: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);
  const strength = getPasswordStrength(value);

  return (
    <Box>
      <TextField
        {...props}
        value={value}
        type={visible ? 'text' : 'password'}
        fullWidth
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  edge="end"
                  onClick={() => setVisible((current) => !current)}
                  aria-label={visible ? 'Hide password' : 'Show password'}
                >
                  {visible ? (
                    <VisibilityOffOutlinedIcon fontSize="small" />
                  ) : (
                    <VisibilityOutlinedIcon fontSize="small" />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      {showStrength && value.length > 0 && (
        <Box sx={{ mt: 1 }} aria-live="polite">
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {[1, 2, 3, 4].map((segment) => (
              <Box
                key={segment}
                sx={{
                  height: 4,
                  flex: 1,
                  borderRadius: 999,
                  bgcolor:
                    segment <= strength.score ? STRENGTH_COLORS[strength.score] : 'action.hover',
                  transition: 'background-color 160ms ease',
                }}
              />
            ))}
          </Box>
          <Typography variant="caption" color="text.secondary">
            Password strength: {strength.label}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
