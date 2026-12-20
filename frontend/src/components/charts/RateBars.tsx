import React from 'react';
import { Box, Typography } from '@mui/material';
import { COLORS } from '../../utils/constants';
import { formatPercent } from '../../utils/formatters';

interface Row {
  label: string;
  /** en pourcentage */
  rate: number;
  /** précision affichée au survol */
  title?: string;
}

interface RateBarsProps {
  rows: Row[];
  /** valeur d'une barre pleine */
  max?: number;
  digits?: number;
  color?: string;
  /** à partir de ce taux, le chiffre est écrit en rouge */
  highlightFrom?: number;
}

const RateBars: React.FC<RateBarsProps> = ({ rows, max = 100, digits = 2, color = COLORS.fraud, highlightFrom = Infinity }) => (
  <Box sx={{ display: 'grid', gap: 2 }}>
    {rows.map(({ label, rate, title }) => (
      <Box key={label} title={title}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 0.75 }}>
          <Typography variant="body2">{label}</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap', color: rate >= highlightFrom ? COLORS.fraud : undefined }}>
            {formatPercent(rate, digits)}
          </Typography>
        </Box>
        <Box sx={{ height: 9, borderRadius: 5, backgroundColor: COLORS.track }}>
          <Box sx={{ height: '100%', width: `${Math.min(100, (rate / max) * 100)}%`, borderRadius: 5, backgroundColor: color }} />
        </Box>
      </Box>
    ))}
  </Box>
);

export default RateBars;
