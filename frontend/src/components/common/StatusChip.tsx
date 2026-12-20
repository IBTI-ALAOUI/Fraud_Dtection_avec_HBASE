import React from 'react';
import { Box } from '@mui/material';
import { COLORS } from '../../utils/constants';

export type Tone = 'fraud' | 'legitimate' | 'warning' | 'neutral';

const TONES: Record<Tone, { dot: string; text: string; background: string }> = {
  fraud: { dot: COLORS.fraud, text: COLORS.fraudText, background: COLORS.fraudSoft },
  legitimate: { dot: COLORS.legitimate, text: COLORS.legitimateText, background: COLORS.legitimateSoft },
  warning: { dot: COLORS.warning, text: '#7C3D06', background: '#FDF1DF' },
  neutral: { dot: COLORS.unknown, text: COLORS.textSecondary, background: COLORS.track },
};

export const Pill: React.FC<{ tone: Tone; children: React.ReactNode }> = ({ tone, children }) => {
  const { dot, text, background } = TONES[tone];
  return (
    <Box component="span" sx={{
      display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 1.25, py: 0.25, borderRadius: 99,
      fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap', color: text, backgroundColor: background,
      '&::before': { content: '""', width: 6, height: 6, borderRadius: '50%', backgroundColor: dot },
    }}>
      {children}
    </Box>
  );
};

/** 1 = fraude, 0 = légitime, autre = inconnu */
const StatusChip: React.FC<{ isFraud: number | null }> = ({ isFraud }) =>
  isFraud === 1 ? <Pill tone="fraud">Fraude</Pill>
    : isFraud === 0 ? <Pill tone="legitimate">Légitime</Pill>
      : <Pill tone="neutral">Inconnu</Pill>;

export default StatusChip;
