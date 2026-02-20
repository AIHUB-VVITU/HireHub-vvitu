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
  Badge,
  IconButton,
  Tooltip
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
  Assessment as AssessmentIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Menu as MenuIcon,
  AddCircle as AddCircleIcon,
  ViewList as ViewListIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Student Navigation Items
const STUDENT_NAVIGATION_ITEMS = [
  // Main Section
  {
    title: 'Dashboard',
    path: '/student/dashboard',
    icon: <DashboardIcon />,
    section: 'main'
  },
  {
    title: 'Placement Drives',
    path: '/student/drives',
    icon: <BusinessIcon />,
    section: 'main'
  },
  {
    title: 'My Applications',
    path: '/student/applications',
    icon: <AssignmentIcon />,
    section: 'main'
  },
  {
    title: 'Profile',
    path: '/student/profile',
    icon: <PersonIcon />,
    section: 'main'
  },
  {
    title: 'Notifications',
    path: '/student/notifications',
    icon: <NotificationsIcon />,
    section: 'main',
    badge: true
  },
  // Additional Section
  {
    title: 'Analytics',
    path: '/student/analytics',
    icon: <AssessmentIcon />,
    section: 'additional'
  },
  {
    title: 'Calendar',
    path: '/student/calendar',
    icon: <CalendarIcon />,
    section: 'additional'
  },
  {
    title: 'Documents',
    path: '/student/documents',
    icon: <DescriptionIcon />,
    section: 'additional'
  },
  {
    title: 'Support',
    path: '/student/support',
    icon: <SupportAgentIcon />,
    section: 'additional'
  }
];

// CDC Member Navigation Items
const CDC_NAVIGATION_ITEMS = [
  // Main Section
  {
    title: 'Dashboard',
    path: '/cdc/dashboard',
    icon: <DashboardIcon />,
    section: 'main'
  },
  {
    title: 'Create Job Notification',
    path: '/cdc/create-job',
    icon: <AddCircleIcon />,
    section: 'main'
  },
  {
    title: 'View Job Notifications',
    path: '/cdc/jobs',
    icon: <ViewListIcon />,
    section: 'main'
  }
];

const COLLAPSED_WIDTH = 72;

const Sidebar = ({ drawerWidth, mobileOpen, onDrawerToggle, collapsed, onToggleCollapse }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Determine which navigation items to use based on user role
  const NAVIGATION_ITEMS = user?.role === 'cdc_member' ? CDC_NAVIGATION_ITEMS : STUDENT_NAVIGATION_ITEMS;

  const handleNavigation = (path) => {
    navigate(path);
    if (mobileOpen) {
      onDrawerToggle();
    }
  };

  const drawer = (
    <Box 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column', 
        overflow: 'hidden',
        bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E' : '#FFFFFF',
        opacity: 1
      }}
    >
      {/* Toggle button - only on desktop */}
      <Box 
        sx={{ 
          display: { xs: 'none', sm: 'flex' },
          justifyContent: collapsed ? 'center' : 'flex-end',
          alignItems: 'center',
          p: 1,
          borderBottom: (theme) => theme.palette.mode === 'dark' 
            // ? '1px solid rgba(255, 255, 255, 0.1)' 
            // : '1px solid rgba(0, 0, 0, 0.08)'
            ? '1px solid #2D3748'  // Solid dark gray
            : '1px solid #E2E8F0'  // Solid light gray
        }}
      >
        <Tooltip title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
          <IconButton 
            onClick={onToggleCollapse}
            size="small"
            sx={{ 
              color: 'text.secondary',
              '&:hover': {
                bgcolor: (theme) => theme.palette.mode === 'dark' 
                  // ? 'rgba(255, 255, 255, 0.08)' 
                  // : 'rgba(0, 0, 0, 0.04)'
                  ? '#2D3748'  // Solid dark gray
                  : '#F7FAFC'  // Solid light gray
              }
            }}
          >
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      <List sx={{ px: 1, py: 2, flexGrow: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        {NAVIGATION_ITEMS.filter(item => item.section === 'main').map((item) => {
          const isActive = location.pathname === item.path || 
                           (item.path !== '/' && location.pathname.startsWith(item.path));
          
          const navItem = (
            <ListItemButton
              onClick={() => handleNavigation(item.path)}
              selected={isActive}
              sx={{
                borderRadius: 2,
                position: 'relative',
                justifyContent: collapsed ? 'center' : 'flex-start',
                px: collapsed ? 1 : 2,
                minHeight: 48,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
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
                  minWidth: collapsed ? 0 : 40,
                  mr: collapsed ? 0 : 2,
                  justifyContent: 'center',
                  color: isActive ? 'inherit' : 'text.secondary',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {item.badge ? (
                  <Badge badgeContent={0} color="error" max={9}>
                    {item.icon}
                  </Badge>
                ) : item.icon}
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 600 : 400
                  }}
                  // sx={{
                  //   opacity: collapsed ? 0 : 1,
                  //   transition: 'opacity 0.2s ease'
                  // }}
                />
              )}
            </ListItemButton>
          );

          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              {collapsed ? (
                <Tooltip title={item.title} placement="right" arrow>
                  {navItem}
                </Tooltip>
              ) : (
                navItem
              )}
            </ListItem>
          );
        })}
        
        {/* Additional Items - only show if additional items exist */}
        {NAVIGATION_ITEMS.some(item => item.section === 'additional') && (
          <>
            <Divider sx={{ my: 1.5, mx: collapsed ? 2 : 1 }} />
            {NAVIGATION_ITEMS.filter(item => item.section === 'additional').map((item) => {
          const isActive = location.pathname === item.path;
          
          const navItem = (
            <ListItemButton
              onClick={() => handleNavigation(item.path)}
              selected={isActive}
              sx={{
                borderRadius: 2,
                position: 'relative',
                justifyContent: collapsed ? 'center' : 'flex-start',
                px: collapsed ? 1 : 2,
                minHeight: 48,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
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
                  minWidth: collapsed ? 0 : 40,
                  mr: collapsed ? 0 : 2,
                  justifyContent: 'center',
                  color: isActive ? 'inherit' : 'text.secondary',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {item.icon}
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={item.title}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 600 : 400
                  }}
                  sx={{
                    opacity: collapsed ? 0 : 1,
                    transition: 'opacity 0.2s ease'
                  }}
                />
              )}
            </ListItemButton>
          );

          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              {collapsed ? (
                <Tooltip title={item.title} placement="right" arrow>
                  {navItem}
                </Tooltip>
              ) : (
                navItem
              )}
            </ListItem>
          );
        })}
          </>
        )}
      </List>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ 
        width: { sm: collapsed ? COLLAPSED_WIDTH : drawerWidth }, 
        flexShrink: { sm: 0 },
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      }}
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
            top: 64,
            height: 'calc(100vh - 64px - 56px)',
            // bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E' : '#FFFFFF',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E !important' : '#FFFFFF !important',
            opacity: 1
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
            width: collapsed ? COLLAPSED_WIDTH : drawerWidth,
            overflowY: 'auto',
            overflowX: 'hidden',
            position: 'fixed',
            top: 64,
            height: 'calc(100vh - 64px - 56px)', 
            bgcolor: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E !important' : '#FFFFFF !important',
            borderRight: (theme) => theme.palette.mode === 'dark' 
              ? '1px solid rgba(96, 165, 250, 0.1)' 
              : '1px solid rgba(0, 0, 0, 0.12)',
            transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            zIndex: 999,
            opacity: '1 !important',
            backdropFilter: 'none',
            WebkitBackdropFilter: 'none',
            background: (theme) => theme.palette.mode === 'dark' ? '#1A1F2E' : '#FFFFFF'
          }
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export { COLLAPSED_WIDTH };
export default Sidebar;
