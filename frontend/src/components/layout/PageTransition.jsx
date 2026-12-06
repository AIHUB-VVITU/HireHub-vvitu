import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { useUIPreferences } from '../../context/UIPreferencesContext';
import styles from './PageTransition.module.css';

/**
 * Soft enter animation when navigating between role pages.
 * Does not remount the page tree (avoids refetch flashes).
 * Honors UI preference + prefers-reduced-motion.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const { animationsEnabled } = useUIPreferences();
  const [enterClass, setEnterClass] = useState('');

  useEffect(() => {
    if (!animationsEnabled) {
      setEnterClass('');
      return undefined;
    }
    // Retrigger CSS animation on every path change
    setEnterClass('');
    const frame = window.requestAnimationFrame(() => {
      setEnterClass(styles.pageEnter);
    });
    const clearTimer = window.setTimeout(() => setEnterClass(''), 420);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(clearTimer);
    };
  }, [location.pathname, animationsEnabled]);

  return (
    <Box
      className={enterClass || undefined}
      sx={{
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      {children}
    </Box>
  );
}
