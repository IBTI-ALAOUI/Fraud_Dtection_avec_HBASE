import React from 'react';
import { Box, Card, Typography } from '@mui/material';
import { COLORS } from '../../utils/constants';

interface KpiCardProps {
  title: string;
  value: string;
  /** Une icône, ou un point de couleur pour les cartes fraude / légitime */
  icon?: React.ReactNode;
  tone?: 'fraud' | 'legitimate';
  caption?: string;
  /** La carte principale : bordure rouge, chiffre plus grand, barre de proportion */
  share?: number;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, icon, tone, caption, share }) => {
  const main = share !== undefined;
  return (
    <Card sx={{ p: 3, height: '100%', ...(main && { borderColor: COLORS.fraud }) }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 22 }}>
        <Typography variant="caption" sx={{ fontWeight: main ? 600 : 500, color: main ? 'text.primary' : 'text.secondary' }}>
          {title}
        </Typography>
        {icon ?? (tone && <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: COLORS[tone] }} />)}
      </Box>
      <Typography variant="h4" component="p" sx={{
        my: 0.5, whiteSpace: 'nowrap',
        fontSize: main ? '2.5rem' : undefined, lineHeight: main ? 1.3 : undefined,
        color: tone === 'fraud' ? COLORS.fraud : tone === 'legitimate' ? COLORS.legitimateText : 'text.primary',
      }}>
        {value}
      </Typography>
      {caption && <Typography variant="caption" color="text.secondary">{caption}</Typography>}
      {main && (
        <Box sx={{ height: 8, borderRadius: 4, backgroundColor: COLORS.legitimateSoft, overflow: 'hidden' }}>
          <Box sx={{ height: '100%', width: `${share}%`, borderRadius: 4, backgroundColor: COLORS.fraud }} />
        </Box>
      )}
    </Card>
  );
};

export default KpiCard;
