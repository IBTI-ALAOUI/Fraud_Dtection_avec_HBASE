import React from 'react';
import { AppBar, Toolbar, Typography, IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useLocation } from 'react-router-dom';
import { DRAWER_WIDTH } from './Sidebar';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/transactions': 'Explorateur des transactions',
  '/prediction': 'Analyse Fraudes',
  '/history': 'Historique des analyses',
};

const TopBar: React.FC<{ onMenu: () => void }> = ({ onMenu }) => {
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname]
    ?? (pathname.startsWith('/transactions/') ? 'Détail de la transaction' : 'FraudWatch');

  return (
    <AppBar position="fixed" elevation={0} color="inherit"
      sx={{ width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, borderBottom: 1, borderColor: 'divider' }}>
      <Toolbar sx={{ px: { xs: 2, sm: 4 } }}>
        <IconButton aria-label="Ouvrir le menu" onClick={onMenu} edge="start" sx={{ mr: 1, display: { md: 'none' } }}>
          <MenuIcon />
        </IconButton>
        <Typography component="h1" variant="h5" noWrap sx={{ fontSize: { xs: '1.15rem', sm: '1.4rem' } }}>{title}</Typography>
      </Toolbar>
    </AppBar>
  );
};

export default TopBar;
