import React from 'react';
import { Box, Typography } from '@mui/material';
import { COLORS } from '../../utils/constants';
import { formatNumber, formatPercent } from '../../utils/formatters';

interface FraudDistributionChartProps {
  fraudCount: number;
  legitimateCount: number;
  /** en pourcentage */
  fraudRate: number;
}

const FraudDistributionChart: React.FC<FraudDistributionChartProps> = ({ fraudCount, legitimateCount, fraudRate }) => {
  const legend = [
    { label: 'Fraude', count: fraudCount, rate: fraudRate, dot: COLORS.fraud, text: COLORS.fraudText },
    { label: 'Légitime', count: legitimateCount, rate: 100 - fraudRate, dot: COLORS.legitimate, text: COLORS.legitimateText },
  ];

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 250 }}>
      <Box sx={{ position: 'relative', width: 178, height: 178, flexShrink: 0 }}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <g fill="none" strokeWidth="13.5" transform="rotate(-90 50 50)">
            <circle cx="50" cy="50" r="43" stroke={COLORS.legitimate} />
            <circle cx="50" cy="50" r="43" stroke={COLORS.fraud} pathLength="100" strokeDasharray={`${fraudRate} 100`} />
          </g>
        </svg>
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', textAlign: 'center' }}>
          <Typography sx={{ fontWeight: 600, fontSize: '1.35rem', lineHeight: 1.2, color: COLORS.fraud }}>{formatPercent(fraudRate)}</Typography>
          <Typography variant="caption" sx={{ fontWeight: 500 }}>Fraude</Typography>
        </Box>
      </Box>
      <Box sx={{ flex: '1 1 180px', display: 'grid', gap: 2 }}>
        {legend.map(({ label, count, rate, dot, text }) => (
          <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.5, borderRadius: '6px', backgroundColor: 'background.default' }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: dot, flexShrink: 0 }} />
            <Typography variant="caption" sx={{ flexGrow: 1 }}>{label}</Typography>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: text }}>{formatPercent(rate)}</Typography>
              <Typography variant="caption" color="text.secondary">{formatNumber(count)}</Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default FraudDistributionChart;
