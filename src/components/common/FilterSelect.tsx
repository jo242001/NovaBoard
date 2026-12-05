import type { ReactNode } from 'react';
import { Box, MenuItem, Select, Typography } from '@mui/material';

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface FilterSelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly FilterOption<T>[];
  /** The option value that means "no filter applied". */
  allValue?: T;
  onChange: (value: T) => void;
  minWidth?: number;
}

/** Compact "pill" select used for filters and sorting. */
export const FilterSelect = <T extends string>({
  label,
  value,
  options,
  allValue,
  onChange,
  minWidth = 128,
}: FilterSelectProps<T>) => {
  const active = allValue !== undefined && value !== allValue;

  return (
    <Select<T>
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      inputProps={{ 'aria-label': label }}
      renderValue={(selected) => {
        const option = options.find((item) => item.value === selected);
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Typography variant="body2" color="text.secondary" noWrap>
              {label}
              {active ? ':' : ''}
            </Typography>
            {active && option && (
              <>
                {option.icon}
                <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                  {option.label}
                </Typography>
              </>
            )}
            {allValue === undefined && option && (
              <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                {option.label}
              </Typography>
            )}
          </Box>
        );
      }}
      sx={{
        minWidth,
        '& .MuiSelect-select': { py: 0.625, display: 'flex', alignItems: 'center' },
        ...(active && {
          '& .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main' },
          bgcolor: 'action.selected',
        }),
      }}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} sx={{ gap: 1 }}>
          {option.icon}
          {option.label}
        </MenuItem>
      ))}
    </Select>
  );
};
