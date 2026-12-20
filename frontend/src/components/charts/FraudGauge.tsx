import React from 'react';
import { Box, Typography } from '@mui/material';
import { COLORS } from '../../utils/constants';
import { formatPercent } from '../../utils/formatters';

/** Demi-cercle de 0 à 100 % ; le trait noir marque le seuil de décision. Valeurs entre 0 et 1. */
const FraudGauge: React.FC<{ probability: number; threshold: number; color: string }> = ({ probability, threshold, color }) => {
  const angle = Math.PI * (1 - threshold);
  const at = (radius: number) => ({ x: 110 + radius * Math.cos(angle), y: 115 - radius * Math.sin(angle) });
  const [inner, outer] = [at(83), at(113)];
  const arc = { d: 'M 12 115 A 98 98 0 0 1 208 115', fill: 'none', strokeWidth: 20, strokeLinecap: 'round' as const };

  return (
    <Box sx={{ textAlign: 'center', py: 3 }}>
      <Box sx={{ position: 'relative', width: 220, mx: 'auto' }}>
        <svg viewBox="0 0 220 128" role="img" aria-label={`Probabilité de fraude : ${formatPercent(probability * 100, 1)}`}>
          <path {...arc} stroke={COLORS.track} />
          <path {...arc} stroke={color} pathLength="100" strokeDasharray={`${probability * 100} 200`} />
          <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke={COLORS.textPrimary} strokeWidth="3" strokeLinecap="round" />
        </svg>
        <Box sx={{ position: 'absolute', insetInline: 0, bottom: 2 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '2rem', lineHeight: 1.2, color }}>{formatPercent(probability * 100, 1)}</Typography>
          <Typography variant="caption" color="text.secondary">Probabilité de fraude</Typography>
        </Box>
      </Box>
      <Typography variant="caption" component="p" sx={{
        display: 'inline-flex', alignItems: 'center', gap: 1, mt: 1.5, mb: 0, px: 1.5, py: 0.75,
        borderRadius: '6px', backgroundColor: 'background.default', fontWeight: 500,
      }}>
        <Box component="span" sx={{ width: 12, height: 2, backgroundColor: COLORS.textPrimary }} />
        Seuil de décision : {formatPercent(threshold * 100, 1)}
      </Typography>
    </Box>
  );
};

export default FraudGauge;
