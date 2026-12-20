import { createTheme } from '@mui/material';
import { COLORS } from './utils/constants';

const theme = createTheme({
  palette: {
    primary: { main: COLORS.accentOrange, dark: '#F25A22', contrastText: COLORS.textPrimary },
    secondary: { main: COLORS.sidebar },
    error: { main: COLORS.fraud },
    success: { main: COLORS.legitimate },
    warning: { main: COLORS.warning },
    background: { default: COLORS.background, paper: COLORS.white },
    text: { primary: COLORS.textPrimary, secondary: COLORS.textSecondary },
    divider: COLORS.line,
  },
  shape: { borderRadius: 6 },
  typography: {
    fontFamily: '"Instrument Sans Variable", "Segoe UI", Arial, sans-serif',
    h4: { fontWeight: 700, fontSize: '1.85rem', lineHeight: 1.25 },
    h5: { fontWeight: 600, fontSize: '1.4rem' },
    h6: { fontWeight: 600, fontSize: '1.15rem' },
    body2: { fontSize: '0.875rem' },
    caption: { fontSize: '0.8rem' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: `1px solid ${COLORS.line}`, borderRadius: 8, boxShadow: '0 1px 2px rgba(26,32,53,0.06)' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      variants: [{
        props: { variant: 'outlined' },
        style: { color: COLORS.textPrimary, borderColor: COLORS.control, backgroundColor: COLORS.white },
      }],
      styleOverrides: { root: { paddingInline: 16, minHeight: 38 } },
    },
    MuiButtonBase: {
      styleOverrides: { root: { '&.Mui-focusVisible': { outline: `2px solid ${COLORS.sidebar}`, outlineOffset: 2 } } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { fontSize: '0.9rem', backgroundColor: COLORS.white },
        notchedOutline: { borderColor: COLORS.control },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: COLORS.line, padding: '14px 16px' },
        head: { color: COLORS.textSecondary, fontWeight: 500, fontSize: '0.8rem', backgroundColor: COLORS.background, padding: '10px 16px' },
      },
    },
  },
});

export default theme;
