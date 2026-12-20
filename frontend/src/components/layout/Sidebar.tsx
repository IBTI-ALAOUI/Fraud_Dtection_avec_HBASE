import React from 'react';
import {
  Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box, SvgIcon, Typography, useMediaQuery, type Theme,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import CreditCardIcon from '@mui/icons-material/CreditCardOutlined';
import AnalyticsIcon from '@mui/icons-material/AnalyticsOutlined';
import HistoryIcon from '@mui/icons-material/HistoryOutlined';
import ShieldIcon from '@mui/icons-material/ShieldOutlined';
import { useLocation, useNavigate } from 'react-router-dom';
import { COLORS } from '../../utils/constants';

const DRAWER_WIDTH = 240;

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: <DashboardIcon fontSize="small" /> },
  { label: 'Transactions', path: '/transactions', icon: <CreditCardIcon fontSize="small" /> },
  { label: 'Analyse Fraudes', path: '/prediction', icon: <AnalyticsIcon fontSize="small" /> },
  { label: 'Historique', path: '/history', icon: <HistoryIcon fontSize="small" /> },
];

const Sidebar: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const permanent = useMediaQuery<Theme>(theme => theme.breakpoints.up('md'));

  return (
    <Drawer
      variant={permanent ? 'permanent' : 'temporary'}
      open={permanent || open}
      onClose={onClose}
      sx={{
        width: { md: DRAWER_WIDTH },
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH, boxSizing: 'border-box', border: 'none',
          backgroundColor: COLORS.sidebar, color: COLORS.white,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 4, pt: 3.5, pb: 3 }}>
        <Box sx={{
          display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: '8px',
          backgroundColor: COLORS.accentOrange, color: COLORS.sidebar,
        }}>
          <ShieldIcon sx={{ fontSize: 19 }} />
        </Box>
        <Typography sx={{ fontWeight: 600, fontSize: '1.15rem' }}>FraudWatch</Typography>
      </Box>

      <List component="nav" disablePadding sx={{ px: 3 }}>
        {NAV_ITEMS.map(({ label, path, icon }) => {
          const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
          return (
            <ListItemButton
              key={path}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => { navigate(path); onClose(); }}
              sx={{
                mb: 0.75, px: 1.75, height: 40, borderRadius: '6px',
                color: isActive ? COLORS.sidebar : 'rgba(255,255,255,0.82)',
                backgroundColor: isActive ? COLORS.accentOrange : 'transparent',
                '&:hover': { backgroundColor: isActive ? COLORS.accentOrange : 'rgba(255,255,255,0.08)' },
                '&.Mui-focusVisible': { outlineColor: COLORS.white },
              }}
            >
              <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>{icon}</ListItemIcon>
              <ListItemText primary={label}
                slotProps={{ primary: { sx: { fontSize: '0.9rem', fontWeight: isActive ? 600 : 400 } } }} />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ mt: 'auto', p: 3, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 1, borderRadius: '6px',
          backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.82)',
        }}>
          <SvgIcon sx={{ fontSize: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }}>
            <ellipse cx="12" cy="5.5" rx="8" ry="3" />
            <path d="M4 5.500v13c0 1.700 3.600 3 8 3s8-1.300 8-3v-13M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3" />
          </SvgIcon>
          <Typography variant="caption">Données : Apache HBase</Typography>
        </Box>
      </Box>
    </Drawer>
  );
};

export { DRAWER_WIDTH };
export default Sidebar;
