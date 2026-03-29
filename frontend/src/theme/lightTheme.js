import { createTheme, responsiveFontSizes } from '@mui/material/styles';

const baseTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1B365D', // Oxford Blue
      light: '#2C4A7C',
      dark: '#0F1E3A',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0056B3', // Professional Blue
      light: '#0070C0',
      dark: '#003D82',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#28A745', // Forest Green
      light: '#48BB62',
      dark: '#1E7E34',
    },
    error: {
      main: '#DC3545',
      light: '#E15B64',
      dark: '#BD2130',
    },
    warning: {
      main: '#FFC107',
      light: '#FFD54F',
      dark: '#FFA000',
    },
    info: {
      main: '#17A2B8',
      light: '#4DB8CA',
      dark: '#117A8B',
    },
    background: {
      default: '#F8F9FA', // Soft Off-White
      paper: '#FFFFFF',
    },
    text: {
      primary: '#212529', // Deep Charcoal
      secondary: '#6C757D', // Gray
    },
    divider: '#E9ECEF',
  },
  typography: {
    fontFamily: '"Sora", "Inter", "Segoe UI", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
      lineHeight: 1.2,
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
      lineHeight: 1.3,
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem',
      lineHeight: 1.3,
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
      lineHeight: 1.4,
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          transition: 'box-shadow 0.3s ease',
          '&:hover': {
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 24px',
          fontWeight: 600,
        },
        contained: {
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          '&:hover': {
            boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiIconButton: {
      defaultProps: {
        size: 'large', // 48x48px for better touch targets (WCAG compliance)
      },
    },
  },
});

export const lightTheme = responsiveFontSizes(baseTheme);
