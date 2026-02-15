import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Tooltip,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Menu as MenuIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  ExitToApp as LogoutIcon,
  AccountCircle as AccountCircleIcon
} from '@mui/icons-material';
import { useThemeContext } from '../../context/ThemeContext';
import { useAuth, ROLE_LABELS, ROLE_DASHBOARD_PATHS } from '../../context/AuthContext';

/* ═══════════ Role-specific navbar config ═══════════ */
const ROLE_NAVBAR_CONFIG = {
  student: { title: 'Student Placement Portal', initials: 'ST' },
  cdc_admin: { title: 'Career Development Cell Management Dashboard', initials: 'CA' },
  cdc: { title: 'Career Development Cell Management Dashboard', initials: 'CD' },
  admin: { title: 'Career Development Cell Management Dashboard', initials: 'AD' },
  cdc_director: { title: 'CDC Director Dashboard', initials: 'DR' },
  cdc_member: { title: 'CDC Member Dashboard', initials: 'CM' },
  cdc_incharge: { title: 'CDC Incharge Dashboard', initials: 'CI' },
  hod: { title: 'Head of Department Dashboard', initials: 'HD' },
  counsellor: { title: 'Counsellor Placement Dashboard', initials: 'CL' },
  parents: { title: 'Parent Placement Tracker', initials: 'PT' },
  outreach: { title: 'Outreach & Stakeholder Dashboard', initials: 'OR' },
  recruiter: { title: 'Recruiter Dashboard', initials: 'RC' },
};

const Navbar = ({ onDrawerToggle }) => {
  const { mode, toggleTheme } = useThemeContext();
  const { user, role, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const profileMenuOpen = Boolean(anchorEl);

  // Derive display values from role
  const config = ROLE_NAVBAR_CONFIG[role] || { title: 'HireHub Dashboard', initials: '?' };
  const roleLabel = ROLE_LABELS[role] || 'User';
  const userName = user?.name || 'User';
  const userEmail = user?.email || '';

  const handleProfileClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleProfileClose();
    logout();
    // replace: true removes dashboard from browser history
    navigate('/', { replace: true });
  };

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
            alt="HireHub CDC"
            loading="lazy"
            onError={(e) => { e.target.style.display = 'none'; }}
            sx={{
              height: 40,
              mr: 2,
              display: { xs: 'none', sm: 'block' },
              cursor: 'pointer',
              '&:hover': { opacity: 0.8 }
            }}
          />
          <Box>
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{ fontWeight: 600, cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
            >
              HireHub CDC | VVIT
            </Typography>
            <Typography variant="caption" sx={{ display: { xs: 'none', md: 'block' } }}>
              {config.title}
            </Typography>
          </Box>
        </Box>

        {/* Right side icons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Theme toggle */}
          <Tooltip title={mode === 'light' ? 'Dark mode' : 'Light mode'}>
            <IconButton
              color="inherit"
              onClick={toggleTheme}
              aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
          </Tooltip>

          {/* Profile Avatar */}
          <Tooltip title={isAuthenticated ? `${userName} (${roleLabel})` : 'Not signed in'}>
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
                alt={userName}
                sx={{
                  width: 36,
                  height: 36,
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: 'rgba(255, 255, 255, 0.8)',
                    transform: 'scale(1.05)'
                  }
                }}
              >
                {config.initials}
              </Avatar>
            </IconButton>
          </Tooltip>

          {/* Profile Menu */}
          <Menu
            anchorEl={anchorEl}
            open={profileMenuOpen}
            onClose={handleProfileClose}
            onClick={handleProfileClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              elevation: 3,
              sx: {
                mt: 1.5,
                minWidth: 200,
                '& .MuiMenuItem-root': {
                  px: 2,
                  py: 1.5
                }
              }
            }}
          >
            <MenuItem disabled>
              <ListItemIcon>
                <AccountCircleIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {userName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {roleLabel}
                </Typography>
              </ListItemText>
            </MenuItem>
            <Divider />
            <MenuItem>
              <ListItemIcon>
                <SettingsIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Settings</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Logout</ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
