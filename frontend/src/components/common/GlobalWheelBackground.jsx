import { useEffect, useState } from 'react';
import { Box } from '@mui/material';

const GlobalWheelBackground = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        right: { xs: -28, sm: -4, md: 14 },
        bottom: { xs: -26, sm: -14, md: -8 },
        width: { xs: 220, sm: 320, md: 430 },
        height: { xs: 220, sm: 320, md: 430 },
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 1,
        opacity: visible ? 0.26 : 0,
        transform: visible ? 'scale(1)' : 'scale(0.94)',
        transition: 'opacity 420ms ease, transform 420ms ease'
      }}
    >
      <Box
        component="img"
        src="/wheel/VVIT.png"
        alt=""
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          animation: 'hirehubWheelSpin 12s linear infinite',
          filter: 'drop-shadow(0 10px 20px rgba(13, 36, 82, 0.16))',
          '@media (prefers-reduced-motion: reduce)': {
            animation: 'none'
          }
        }}
      />
      <Box
        component="img"
        src="/wheel/wheel_center.png"
        alt=""
        sx={{
          position: 'absolute',
          inset: 0,
          margin: 'auto',
          width: '40%',
          height: '40%',
          objectFit: 'contain',
          filter: 'drop-shadow(0 2px 6px rgba(13, 36, 82, 0.14))'
        }}
      />
    </Box>
  );
};

export default GlobalWheelBackground;
