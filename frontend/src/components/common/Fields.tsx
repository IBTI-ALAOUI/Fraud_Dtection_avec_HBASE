import React, { useId } from 'react';
import { Box, InputAdornment, MenuItem, OutlinedInput, Select, Typography, type OutlinedInputProps } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const labelStyle = { display: 'block', mb: 0.5, fontWeight: 500, color: 'text.secondary' } as const;

/** Champ avec son nom au-dessus ; `hint` s'affiche en gris à droite de la valeur. */
export const InputField: React.FC<{ label: string; hint?: string } & Omit<OutlinedInputProps, 'label'>> =
  ({ label, hint, ...input }) => {
    const id = useId();
    return (
      <Box>
        <Typography variant="caption" component="label" htmlFor={id} sx={labelStyle}>{label}</Typography>
        <OutlinedInput id={id} size="small" fullWidth {...input}
          endAdornment={hint && (
            <InputAdornment position="end">
              <Typography variant="caption" color="text.secondary">{hint}</Typography>
            </InputAdornment>
          )} />
      </Box>
    );
  };

interface SelectFieldProps {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}

export const SelectField: React.FC<SelectFieldProps> = ({ label, value, options, onChange }) => {
  const id = useId();
  return (
    <Box>
      <Typography variant="caption" component="label" id={id} sx={labelStyle}>{label}</Typography>
      <Select size="small" fullWidth displayEmpty labelId={id} value={value} IconComponent={KeyboardArrowDownIcon}
        onChange={e => onChange(e.target.value)}>
        {options.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
      </Select>
    </Box>
  );
};

export const RowsPerPage: React.FC<{ value: number; options: readonly number[]; onChange: (size: number) => void }> =
  ({ value, options, onChange }) => {
    const id = useId();
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="caption" id={id} sx={{ fontWeight: 500, color: 'text.secondary' }}>Lignes par page</Typography>
        <Select size="small" labelId={id} value={value} IconComponent={KeyboardArrowDownIcon}
          sx={{ '& .MuiSelect-select': { py: 0.6 } }} onChange={e => onChange(Number(e.target.value))}>
          {options.map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
        </Select>
      </Box>
    );
  };
