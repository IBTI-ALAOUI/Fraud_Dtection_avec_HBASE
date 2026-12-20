import React, { useState } from 'react';
import { Box, Toolbar } from '@mui/material';
import Sidebar, { DRAWER_WIDTH } from './Sidebar';
import TopBar from './TopBar';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Box sx={{ flexGrow: 1, minWidth: 0, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        <TopBar onMenu={() => setMenuOpen(true)} />
        <Toolbar /> {/* espace sous la barre fixe */}
        <Box component="main" sx={{ p: { xs: 2, sm: 4 }, maxWidth: 1440 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
