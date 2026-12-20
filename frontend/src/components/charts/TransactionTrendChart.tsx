import React from 'react';
import { Box, Tooltip, Typography } from '@mui/material';
import type { TrendData } from '../../types/dashboard';
import { COLORS } from '../../utils/constants';
import { formatNumber, formatPercent } from '../../utils/formatters';

const HEIGHT = 200;

/** Taux de fraude par moment de la journée ; les volumes s'affichent au survol. */
const TransactionTrendChart: React.FC<{ data: TrendData[] }> = ({ data }) => {
  const rows = data.map(d => ({
    ...d, frauds: d.fraudCount ?? 0, rate: d.count > 0 ? ((d.fraudCount ?? 0) / d.count) * 100 : 0,
  }));
  const max = Math.max(...rows.map(r => r.rate), 1);

  return (
    <Box>
      <Box sx={{
        display: 'flex', alignItems: 'flex-end', height: HEIGHT + 28, borderBottom: `1px solid ${COLORS.control}`,
        // lignes repères tous les tiers de la hauteur
        backgroundImage: `linear-gradient(${COLORS.line} 1px, transparent 1px)`,
        backgroundSize: `100% ${(HEIGHT + 28) / 3}px`,
      }}>
        {rows.map(({ label, count, frauds, rate }) => (
          <Tooltip key={label} arrow title={`${formatNumber(frauds)} fraudes sur ${formatNumber(count)} transactions`}>
            <Box tabIndex={0} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
              <Typography variant="body2" sx={{
                fontWeight: 600, mb: 0.5, px: 0.5, backgroundColor: COLORS.white,
                color: rate === max ? COLORS.fraud : undefined,
              }}>
                {formatPercent(rate)}
              </Typography>
              <Box sx={{
                width: '62%', maxWidth: 110, height: Math.max(2, (rate / max) * HEIGHT),
                borderRadius: '6px 6px 0 0', backgroundColor: COLORS.fraud,
              }} />
            </Box>
          </Tooltip>
        ))}
      </Box>
      <Box sx={{ display: 'flex', mt: 1.5 }}>
        {rows.map(({ label }) => (
          <Typography key={label} variant="caption" color="text.secondary" sx={{ flex: 1, textAlign: 'center', px: 0.5 }}>
            {label}
          </Typography>
        ))}
      </Box>
    </Box>
  );
};

export default TransactionTrendChart;
