import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useState, useEffect } from 'react';
import { useThemeContext } from '../../context/ThemeContext';

const DRAWER_WIDTH = 260;
const COLLAPSED_WIDTH = 0;

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('cdc-sidebar-collapsed');
    return saved !== null ? JSON.parse(saved) : false;
  });

  // Persist sidebar collapsed state
  useEffect(() => {
    localStorage.setItem('cdc-sidebar-collapsed', JSON.stringify(sidebarCollapsed));
  }, [sidebarCollapsed]);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleToggleCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%', overflow: 'hidden' }}>
      {/* Sidebar */}
      <Sidebar 
        drawerWidth={DRAWER_WIDTH}
        mobileOpen={mobileOpen}
        onDrawerToggle={handleDrawerToggle}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          ml: { xs: 0, sm: sidebarCollapsed ? `${COLLAPSED_WIDTH}px` : `${DRAWER_WIDTH}px` },
          width: { xs: '100%', sm: `calc(100% - ${sidebarCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH}px)` },
          transition: 'margin 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        {/* Top Navbar - Fixed */}
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            right: 0,
            left: { 
              xs: 0, 
              sm: sidebarCollapsed ? `${COLLAPSED_WIDTH}px` : `${DRAWER_WIDTH}px` 
            },
            zIndex: 1100,
            transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          <Navbar onDrawerToggle={handleDrawerToggle} />
        </Box>

        {/* Page content */}
        <Box
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3, md: 4 },
            pt: { xs: '80px', sm: '80px', md: '80px' },
            pb: { xs: '80px', sm: '80px', md: '80px' },
            bgcolor: 'background.default',
            maxWidth: '100%',
            width: '100%',
            overflowX: 'hidden',
            overflowY: 'auto',
            transition: 'all 0.3s ease',
            minHeight: '100vh'
          }}
        >
          <Box sx={{ maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
            <Outlet />
          </Box>
        </Box>
      </Box>

      {/* Footer - Fixed */}
      <Box
        component="footer"
        sx={{
          position: 'fixed',
          bottom: 0,
          right: 0,
          left: { 
            xs: 0, 
            sm: `${COLLAPSED_WIDTH}px`
          },
          py: 2,
          px: 3,
          bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E' : 'primary.main',
          color: (theme) => theme.palette.mode === 'dark' ? 'text.primary' : 'primary.contrastText',
          borderTop: (theme) => theme.palette.mode === 'dark' 
            ? '1px solid rgba(96, 165, 250, 0.1)' 
            : '1px solid rgba(0, 0, 0, 0.12)',
          textAlign: 'center',
          typography: 'body2',
          zIndex: 900,
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 -2px 8px rgba(0,0,0,0.4)' 
            : '0 -2px 4px rgba(0,0,0,0.1)',
          transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        © 2026 CDC Management Dashboard - HireHub | VVIT
      </Box>
    </Box>
  );
};

export default MainLayout;
