import { Box } from '@mui/material';
import { Outlet, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar, { COLLAPSED_WIDTH } from './Sidebar';
import { useEffect, useState } from 'react';
import GlobalSearch from '../common/GlobalSearch';
import KeyboardShortcutsDialog from '../common/KeyboardShortcutsDialog';
import { useUIPreferences } from '../../context/UIPreferencesContext';
import { useThemeContext } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const DRAWER_WIDTH = 260;

const MainLayout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toggleDensity, animationsEnabled } = useUIPreferences();
  const { toggleTheme } = useThemeContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved !== null ? JSON.parse(saved) : false;
  });

  // Persist sidebar collapsed state
  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', JSON.stringify(sidebarCollapsed));
  }, [sidebarCollapsed]);

  // Calculate sidebar width dynamically for navbar and footer positioning
  const currentSidebarWidth = sidebarCollapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  // Comprehensive keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const target = e.target.tagName;
      const isTyping = target === 'INPUT' || target === 'TEXTAREA';

      // Ctrl+K: Global search
      if (isCtrlOrMeta && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      // Ctrl+D: Toggle density
      if (isCtrlOrMeta && e.key.toLowerCase() === 'd' && !isTyping) {
        e.preventDefault();
        toggleDensity();
        return;
      }

      // Ctrl+B: Toggle sidebar
      if (isCtrlOrMeta && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarCollapsed(prev => !prev);
        return;
      }

      // Ctrl+Shift+T: Toggle theme
      if (isCtrlOrMeta && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleTheme();
        return;
      }

      // ?: Show keyboard shortcuts
      if (e.key === '?' && !isTyping) {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      // R: Refresh
      if (e.key.toLowerCase() === 'r' && !isTyping && !isCtrlOrMeta) {
        e.preventDefault();
        window.location.reload();
        return;
      }

      // Navigation shortcuts (G + key) - ✅ Role-aware
      if (!isTyping && !isCtrlOrMeta) {
        // Implement two-key shortcuts (G then D, G then P, etc.)
        if (e.key.toLowerCase() === 'g') {
          const handleSecondKey = (ev) => {
            const secondKey = ev.key.toLowerCase();
            const isStudent = user?.role === 'student';
            const isCDC = user?.role === 'cdc_member';
            const isDirector = user?.role === 'cdc_director';
            const isHOD = user?.role === 'hod';
            const isCounselor = user?.role === 'counselor';
            const isParent = user?.role === 'parent';
            const isAlumni = user?.role === 'alumni';
            
            // Role-based navigation
            if (secondKey === 'd') {
              // if (isStudent) navigate('/student/dashboard');
              // else if (isCDC) navigate('/cdc/dashboard');
              if (isStudent) navigate('/student/drives');
              else if (isCDC) navigate('/cdc/jobs');
              else if (isDirector) navigate('/director/dashboard');
              else if (isHOD) navigate('/hod/dashboard');
              else if (isCounselor) navigate('/counselor/dashboard');
              else if (isParent) navigate('/parent/dashboard');
              else if (isAlumni) navigate('/alumni/dashboard');
            } else if (secondKey === 'p' && isStudent) {
              navigate('/student/drives');
            } else if (secondKey === 'a' && isStudent) {
              navigate('/student/applications');
            } else if (secondKey === 'c' && (isStudent || isParent || isAlumni)) {
              if (isStudent) navigate('/student/calendar');
              else if (isParent) navigate('/parent/child-profile');
              else if (isAlumni) navigate('/alumni/posts');
            } else if (secondKey === 'j' && isCDC) {
              navigate('/cdc/jobs');
            } else if (secondKey === 'n' && isCDC) {
              navigate('/cdc/create-job');
            } else if (secondKey === 's' && (isHOD || isCounselor)) {
              if (isHOD) navigate('/hod/students');
              else navigate('/counselor/students');
            } else if (secondKey === 'a' && (isHOD || isCounselor || isParent)) {
              if (isHOD) navigate('/hod/analytics');
              else if (isCounselor) navigate('/counselor/analytics');
              else if (isParent) navigate('/parent/applications');
            }
            window.removeEventListener('keydown', handleSecondKey);
          };
          window.addEventListener('keydown', handleSecondKey);
          setTimeout(() => window.removeEventListener('keydown', handleSecondKey), 2000);
        }
      }
    };
    
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, toggleDensity, toggleTheme, user]);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%', overflow: 'hidden' }}>
      {/* Sidebar */}
      <Sidebar 
        drawerWidth={DRAWER_WIDTH}
        mobileOpen={mobileOpen}
        onDrawerToggle={handleDrawerToggle}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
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
          ml: 0,
          width: '100%'
        }}
      >
        {/* Top Navbar - Fixed */}
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            right: 0,
            left: 0,
            zIndex: 1100
          }}
        >
          <Navbar onDrawerToggle={handleDrawerToggle} onSearchOpen={() => setSearchOpen(true)} />
        </Box>

        {/* Page content */}
        <Box
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3, md: 4 },
            pt: { xs: '80px', sm: '80px', md: '80px' }, // Extra top padding for fixed navbar
            pb: { xs: '80px', sm: '80px', md: '80px' }, // Extra bottom padding for fixed footer
            bgcolor: 'background.default',
            maxWidth: '100%',
            width: '100%',
            overflowX: 'hidden',
            overflowY: 'auto',
            transition: animationsEnabled ? 'all 0.3s ease' : 'none',
            minHeight: '100vh'
          }}
        >
          <Box sx={{ maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
            <Outlet />
          </Box>
        </Box>

        {/* Global Search Dialog */}
        <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

        {/* Keyboard Shortcuts Dialog */}
        <KeyboardShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      </Box>

      {/* Footer - Fixed - Full width */}
      <Box
        component="footer"
        sx={{
          position: 'fixed',
          bottom: 0,
          right: 0,
          left: 0,
          py: 2,
          px: 3,
          bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E' : 'primary.main',
          color: (theme) => theme.palette.mode === 'dark' ? 'text.primary' : 'primary.contrastText',
          borderTop: (theme) => theme.palette.mode === 'dark' 
            ? '1px solid rgba(96, 165, 250, 0.1)' 
            : '1px solid rgba(0, 0, 0, 0.12)',
          textAlign: 'center',
          typography: 'body2',
          zIndex: 1100,
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 -2px 8px rgba(0,0,0,0.4)' 
            : '0 -2px 4px rgba(0,0,0,0.1)'
        }}
      >
        © 2025 Hire Hub | VVIT. All rights reserved.
      </Box>
    </Box>
  );
};

export default MainLayout;
