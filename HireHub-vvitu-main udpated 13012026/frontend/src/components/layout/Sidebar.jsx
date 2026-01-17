import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  Badge
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Assignment as AssignmentIcon,
  Person as PersonIcon,
  Description as DescriptionIcon,
  CalendarToday as CalendarIcon,
  Campaign as CampaignIcon,
  Notifications as NotificationsIcon,
  SupportAgent as SupportAgentIcon,
  Assessment as AssessmentIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const NAVIGATION_ITEMS = [
  // Main Section
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: <DashboardIcon />,
    section: 'main'
  },
  {
    title: 'Placement Drives',
    path: '/drives',
    icon: <BusinessIcon />,
    section: 'main'
  },
  {
    title: 'My Applications',
    path: '/applications',
    icon: <AssignmentIcon />,
    section: 'main'
  },
  {
    title: 'Profile',
    path: '/profile',
    icon: <PersonIcon />,
    section: 'main'
  },
  {
    title: 'Notifications',
    path: '/notifications',
    icon: <NotificationsIcon />,
    section: 'main',
    badge: true
  },
  // Additional Section
  {
    title: 'Analytics',
    path: '/analytics',
    icon: <AssessmentIcon />,
    section: 'additional'
  },
  {
    title: 'Calendar',
    path: '/calendar',
    icon: <CalendarIcon />,
    section: 'additional'
  },
  {
    title: 'Documents',
    path: '/documents',
    icon: <DescriptionIcon />,
    section: 'additional'
  },
  {
    title: 'Support',
    path: '/support',
    icon: <SupportAgentIcon />,
    section: 'additional'
  }
];

const Sidebar = ({ drawerWidth, mobileOpen, onDrawerToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path) => {
    navigate(path);
    if (mobileOpen) {
      onDrawerToggle();
    }
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <List sx={{ px: 1, py: 2, flexGrow: 1, overflowY: 'auto', pb: '80px' }}>
        {NAVIGATION_ITEMS.filter(item => item.section === 'main').map((item) => {
          const isActive = location.pathname === item.path || 
                           (item.path !== '/' && location.pathname.startsWith(item.path));
          
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  position: 'relative',
                  '&:hover': {
                    bgcolor: (theme) => theme.palette.mode === 'dark' 
                      ? 'rgba(255, 255, 255, 0.05)' 
                      : 'rgba(0, 0, 0, 0.04)'
                  },
                  '&.Mui-selected': {
                    bgcolor: (theme) => theme.palette.mode === 'dark'
                      ? 'rgba(59, 130, 246, 0.16)'
                      : 'primary.main',
                    color: (theme) => theme.palette.mode === 'dark'
                      ? '#93C5FD'
                      : 'primary.contrastText',
                    borderLeft: (theme) => theme.palette.mode === 'dark'
                      ? '3px solid #60A5FA'
                      : 'none',
                    '&:hover': {
                      bgcolor: (theme) => theme.palette.mode === 'dark'
                        ? 'rgba(59, 130, 246, 0.22)'
                        : 'primary.dark'
                    },
                    '& .MuiListItemIcon-root': {
                      color: (theme) => theme.palette.mode === 'dark'
                        ? '#93C5FD'
                        : 'primary.contrastText'
                    }
                  }
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive ? 'inherit' : 'text.secondary'
                  }}
                >
                  {item.badge ? (
                    <Badge badgeContent={0} color="error" max={9}>
                      {item.icon}
                    </Badge>
                  ) : item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 600 : 400
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
        
        {/* Additional Items */}
        <Divider sx={{ my: 1.5, mx: 1, borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.20)' : 'divider' }} />
        {NAVIGATION_ITEMS.filter(item => item.section === 'additional').map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  position: 'relative',
                  '&:hover': {
                    bgcolor: (theme) => theme.palette.mode === 'dark' 
                      ? 'rgba(255, 255, 255, 0.05)' 
                      : 'rgba(0, 0, 0, 0.04)'
                  },
                  '&.Mui-selected': {
                    bgcolor: (theme) => theme.palette.mode === 'dark'
                      ? 'rgba(59, 130, 246, 0.16)'
                      : 'primary.main',
                    color: (theme) => theme.palette.mode === 'dark'
                      ? '#93C5FD'
                      : 'primary.contrastText',
                    borderLeft: (theme) => theme.palette.mode === 'dark'
                      ? '3px solid #60A5FA'
                      : 'none',
                    '&:hover': {
                      bgcolor: (theme) => theme.palette.mode === 'dark'
                        ? 'rgba(59, 130, 246, 0.22)'
                        : 'primary.dark'
                    },
                    '& .MuiListItemIcon-root': {
                      color: (theme) => theme.palette.mode === 'dark'
                        ? '#93C5FD'
                        : 'primary.contrastText'
                    }
                  }
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 40,
                    color: isActive ? 'inherit' : 'text.secondary'
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 600 : 400
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true // Better mobile performance
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            overflowY: 'auto',
            overflowX: 'hidden',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E' : 'background.paper'
          }
        }}
      >
        {drawer}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            overflowY: 'auto',
            overflowX: 'hidden',
            top: '64px',
            height: 'calc(100vh - 64px - 54px)',
            // height: 'calc(100vh - 64px)',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E' : 'background.paper',
            borderRight: (theme) => theme.palette.mode === 'dark' 
              ? '1px solid rgba(96, 165, 250, 0.1)' 
              : '1px solid rgba(0, 0, 0, 0.12)'
          }
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
