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
        right: 0,
        bottom: 0,
        width: '70vh',
        height: '70vh',
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 1,
        opacity: visible ? 0.26 : 0,
        transform: visible ? 'scale(1) translate(20%, 18.95%)' : 'scale(0.94) translate(20%, 18.95%)',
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
          animation: 'hirehubWheelSpin 82s linear infinite',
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
          width: '50%',
          height: '50%',
          objectFit: 'contain',
          filter: 'drop-shadow(0 2px 6px rgba(13, 36, 82, 0.14))'
        }}
      />
    </Box>
  );
};

export default GlobalWheelBackground;
