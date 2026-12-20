import React from 'react';
import { Box, Button } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

interface PagerProps {
  page: number;
  hasNext: boolean;
  loading: boolean;
  onPage: (page: number) => void;
  children: React.ReactNode;
}

const Pager: React.FC<PagerProps> = ({ page, hasNext, loading, onPage, children }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: 3, py: 2 }}>
    <Button variant="outlined" startIcon={<ChevronLeftIcon />} disabled={loading || page === 0}
      onClick={() => onPage(page - 1)}>
      Précédent
    </Button>
    <Box sx={{
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 3, rowGap: 1,
      order: { xs: -1, sm: 0 }, width: { xs: '100%', sm: 'auto' },
    }}>
      {children}
    </Box>
    <Button variant="outlined" endIcon={<ChevronRightIcon />} disabled={loading || !hasNext}
      onClick={() => onPage(page + 1)}>
      Suivant
    </Button>
  </Box>
);

export default Pager;
