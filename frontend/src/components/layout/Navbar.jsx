import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Badge,
  Box,
  Button,
  Tooltip,
  Avatar
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Logout as LogoutIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { useThemeContext } from '../../context/ThemeContext';
import { studentService } from '../../services/studentService';
import NotificationDropdown from '../notifications/NotificationDropdown';

const Navbar = ({ onDrawerToggle, onSearchOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useThemeContext();

  // ✅ Dynamic paths based on role
  const getDashboardPath = () => {
    return user?.role === 'cdc_member' ? '/cdc/dashboard' : '/student/dashboard';
  };

  const getProfilePath = () => {
    return user?.role === 'cdc_member' ? '/cdc/dashboard' : '/student/profile';
  };

  // Fetch student profile for profile picture (only for students)
  const { data: profile } = useQuery({
    queryKey: ['student-profile'],
    queryFn: studentService.getProfile,
    enabled: user?.role === 'student', // ✅ Only fetch for students
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const handleLogout = () => {
    logout();
    navigate('/');  // Redirect to homepage instead of role selection
  };

  const handleProfileClick = () => {
    navigate(getProfilePath());
  };

  const handleSignIn = () => {
    navigate('/select-role');
  };

  // Notifications are handled via NotificationDropdown

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: 1
      }}
    >
      <Toolbar>
        {/* Menu icon for mobile */}
        <IconButton
          color="inherit"
          edge="start"
          onClick={onDrawerToggle}
          aria-label="Open navigation menu"
          sx={{ mr: 2, display: { sm: 'none' } }}
        >
          <MenuIcon />
        </IconButton>

        {/* Logo and title */}
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <Box
            component="img"
            src="/logo.png"
            alt="Hire Hub"
            loading="lazy"
            onClick={() => navigate(getDashboardPath())}
            sx={{ height: 40, mr: 2, display: { xs: 'none', sm: 'block' }, cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
          />
          <Box>
            <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600, cursor: 'pointer', '&:hover': { opacity: 0.8 } }} onClick={() => navigate(getDashboardPath())}>
              Hire Hub | VVIT
            </Typography>
            <Typography variant="caption" sx={{ display: { xs: 'none', md: 'block' } }}>
              Precision in Placement. Excellence in Careers.
            </Typography>
          </Box>
        </Box>

        {/* Right side icons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Theme toggle */}
          <Tooltip title={mode === 'light' ? 'Dark mode' : 'Light mode'}>
            <IconButton color="inherit" onClick={toggleTheme} aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
          </Tooltip>

          {/* Global Search trigger - only for logged-in users */}
          {user && (
            <Tooltip title="Search (Ctrl+K)">
              <IconButton color="inherit" onClick={onSearchOpen} aria-label="Open global search">
                <SearchIcon />
              </IconButton>
            </Tooltip>
          )}

          {/* Notifications dropdown - only for logged-in users */}
          {user && <NotificationDropdown />}

          {/* User Actions */}
          {user ? (
            <>
              {/* Profile Picture */}
              <Tooltip title="View Profile">
                <IconButton
                  onClick={handleProfileClick}
                  sx={{
                    ml: 1,
                    p: 0.5,
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 0.1)'
                    }
                  }}
                >
                  <Avatar
                    src={profile?.profilePhoto}
                    alt={profile?.name || user?.name || 'Profile'}
                    sx={{
                      width: 36,
                      height: 36,
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        borderColor: 'rgba(255, 255, 255, 0.8)',
                        transform: 'scale(1.05)'
                      }
                    }}
                  >
                    {!profile?.profilePhoto && <PersonIcon />}
                  </Avatar>
                </IconButton>
              </Tooltip>

              {/* Logout button */}
              <Tooltip title="Logout">
                <Button
                  variant="outlined"
                  color="inherit"
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  sx={{
                    ml: 1,
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                      bgcolor: 'rgba(255, 255, 255, 0.1)'
                    }
                  }}
                >
                  Logout
                </Button>
              </Tooltip>
            </>
          ) : (
            <>
              {/* Sign In / Sign Up buttons for non-logged-in users - hidden on /select-role page */}
              {location.pathname !== '/select-role' && (
                <>
                  <Button
                    color="inherit"
                    variant="text"
                    onClick={handleSignIn}
                    sx={{ mr: 1, fontWeight: 600 }}
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="contained"
                    sx={{
                      bgcolor: 'white',
                      color: 'primary.main',
                      fontWeight: 600,
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.9)'
                      }
                    }}
                    onClick={handleSignIn}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
