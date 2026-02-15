import { createTheme, responsiveFontSizes } from '@mui/material/styles';

const baseTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#60A5FA', // Blue for actions - students know what to do
      light: '#93C5FD',
      dark: '#3B82F6',
      contrastText: '#000000',
    },
    secondary: {
      main: '#34D399', // Green for success - students see achievements
      light: '#6EE7B7',
      dark: '#10B981',
      contrastText: '#000000',
    },
    success: {
      main: '#34D399', // Bright green for completed/successful states
      light: '#6EE7B7',
      dark: '#10B981',
    },
    error: {
      main: '#EF4444',
      light: '#F87171',
      dark: '#DC2626',
    },
    warning: {
      main: '#F59E0B',
      light: '#FBBF24',
      dark: '#D97706',
    },
    info: {
      main: '#A78BFA', // Purple for secondary info - less critical
      light: '#C4B5FD',
      dark: '#8B5CF6',
    },
    background: {
      default: '#0A0E1A', // Darker base for better contrast
      paper: '#1A1F2E', // Elevated surface
    },
    text: {
      primary: 'rgba(255, 255, 255, 0.95)', // Higher contrast for readability
      secondary: 'rgba(255, 255, 255, 0.70)', // Medium emphasis
      disabled: 'rgba(255, 255, 255, 0.40)', // Disabled
    },
    divider: 'rgba(167, 139, 250, 0.12)', // Purple dividers for subtle elegance
    action: {
      active: 'rgba(255, 255, 255, 0.87)',
      hover: 'rgba(96, 165, 250, 0.08)', // Blue hover for consistency
      selected: 'rgba(52, 211, 153, 0.16)', // Green selected states
      disabled: 'rgba(255, 255, 255, 0.38)',
      disabledBackground: 'rgba(255, 255, 255, 0.12)',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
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
          backgroundImage: 'none',
          backgroundColor: '#1A1F2E',
          boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
          border: '1px solid rgba(167, 139, 250, 0.1)', // Purple borders
          transition: 'box-shadow 0.3s ease, background-color 0.3s ease, border-color 0.3s ease',
          '&:hover': {
            boxShadow: '0 8px 24px rgba(96, 165, 250, 0.15)',
            backgroundColor: '#212837',
            borderColor: 'rgba(167, 139, 250, 0.2)', // Purple highlight on hover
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
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
          '&:hover': {
            boxShadow: '0 4px 8px rgba(0,0,0,0.4)',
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
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
          backgroundImage: 'none',
          backgroundColor: '#1A1F2E',
          borderBottom: '1px solid rgba(167, 139, 250, 0.1)', // Purple border
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#1A1F2E',
        },
        elevation1: {
          backgroundColor: '#1A1F2E',
          boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
        },
        elevation2: {
          backgroundColor: '#212837',
          boxShadow: '0 4px 8px rgba(0,0,0,0.35)',
        },
        elevation3: {
          backgroundColor: '#293145',
          boxShadow: '0 6px 12px rgba(0,0,0,0.4)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1A1F2E',
          backgroundImage: 'none',
          borderRight: '1px solid rgba(167, 139, 250, 0.08)', // Purple drawer border
        },
      },
    },
    MuiIconButton: {
      defaultProps: {
        size: 'large',
      },
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: 'rgba(167, 139, 250, 0.08)', // Purple hover
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: 'rgba(167, 139, 250, 0.08)', // Purple table borders
        },
      },
    },
  },
});

export const darkTheme = responsiveFontSizes(baseTheme);
