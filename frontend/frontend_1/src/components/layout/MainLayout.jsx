import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useEffect, useState } from 'react';
import GlobalSearch from '../common/GlobalSearch';

const DRAWER_WIDTH = 260;

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Keyboard shortcut: Ctrl+K to open global search
  useEffect(() => {
    const onKeyDown = (e) => {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      if (isCtrlOrMeta && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%', overflow: 'hidden' }}>
      {/* Sidebar */}
      <Sidebar 
        drawerWidth={DRAWER_WIDTH}
        mobileOpen={mobileOpen}
        onDrawerToggle={handleDrawerToggle}
      />

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` },
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Top Navbar */}
        <Navbar onDrawerToggle={handleDrawerToggle} onSearchOpen={() => setSearchOpen(true)} />

        {/* Page content */}
        <Box
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3, md: 4 },
            bgcolor: 'background.default',
            mt: '64px', // Height of navbar
            maxWidth: '100%',
            width: '100%',
            overflowX: 'hidden'
          }}
        >
          <Box sx={{ maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
            <Outlet />
          </Box>
        </Box>

        {/* Global Search Dialog */}
        <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

        {/* Footer */}
        <Box
          component="footer"
          sx={{
            py: 2,
            px: 3,
            mt: 'auto',
            bgcolor: 'background.paper',
            borderTop: 1,
            borderColor: 'divider',
            textAlign: 'center',
            typography: 'body2',
            color: 'text.secondary'
          }}
        >
          © 2025 Hire Hub | VVIT. All rights reserved.
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
