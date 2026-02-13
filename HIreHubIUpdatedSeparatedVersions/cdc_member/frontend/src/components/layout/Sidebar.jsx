import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Assignment as AssignmentIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const NAVIGATION_ITEMS = [
  {
    title: 'Dashboard',
    path: '/cdc/dashboard',
    icon: <DashboardIcon />,
    section: 'main'
  },
  {
    title: 'Create Job Notification',
    path: '/cdc/create-job-notification',
    icon: <BusinessIcon />,
    section: 'main'
  },
  {
    title: 'View Job Notifications',
    path: '/cdc/job-notifications',
    icon: <AssignmentIcon />,
    section: 'main'
  }
];

const COLLAPSED_WIDTH = 72;

const Sidebar = ({ drawerWidth, mobileOpen, onDrawerToggle, collapsed, onToggleCollapse }) => {
  const navigate = useNavigate();
  const location = useLocation();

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
            ? '1px solid #2D3748'
            : '1px solid #E2E8F0'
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
                  ? '#2D3748'
                  : '#F7FAFC'
              }
            }}
          >
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </Tooltip>
      </Box>

      <List sx={{ px: 1, py: 2, flexGrow: 1, overflowY: 'auto', overflowX: 'hidden', pb: '80px' }}>
        {NAVIGATION_ITEMS.map((item) => {
          const isActive = location.pathname === item.path || 
                           (item.path !== '/' && location.pathname.startsWith(item.path));
          
          const navItem = (
            <ListItemButton
              key={item.path}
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
                    fontWeight: 500
                  }}
                />
              )}
            </ListItemButton>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.path} title={item.title} placement="right" arrow>
                {navItem}
              </Tooltip>
            );
          }
          return navItem;
        })}
      </List>
    </Box>
  );

  return (
    <>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: drawerWidth,
            borderRight: (theme) => theme.palette.mode === 'dark' 
              ? '1px solid rgba(255, 255, 255, 0.08)' 
              : '1px solid rgba(0, 0, 0, 0.08)'
          },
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
            top: '64px',
            height: 'calc(100vh - 64px - 54px)',
            width: collapsed ? COLLAPSED_WIDTH : drawerWidth,
            transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflowX: 'hidden',
            borderRight: (theme) => theme.palette.mode === 'dark' 
              ? '1px solid rgba(255, 255, 255, 0.08)' 
              : '1px solid rgba(0, 0, 0, 0.08)'
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Sidebar;
