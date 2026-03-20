import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

const Footer = () => {
  const theme = useTheme();

  return (
    <Box
      component="footer"
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        minHeight: { xs: 56, md: 64 },
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        backgroundColor: theme.palette.mode === 'dark'
          ? '#1A1F2E'
          : '#1B365D',
        color: 'white',
        borderTop: theme.palette.mode === 'dark'
          ? '1px solid rgba(167, 139, 250, 0.1)'
          : 'none',
        boxShadow: theme.palette.mode === 'dark'
          ? '0 -2px 8px rgba(0,0,0,0.4)'
          : '0 -2px 4px rgba(0,0,0,0.08)',
        transition: 'all 0.3s ease'
      }}
    >
      <Typography
        variant="body2"
        sx={{
          color: 'rgba(255, 255, 255, 0.95)',
          fontWeight: 500,
          textAlign: 'center',
          transition: 'color 0.3s ease'
        }}
      >
        © {new Date().getFullYear()} Hire Hub | VVIT. All rights reserved.
      </Typography>
    </Box>
  );
};

export default Footer;
