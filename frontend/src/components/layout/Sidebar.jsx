import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Toolbar,
  Divider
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
  LibraryBooks as LibraryBooksIcon,
  SupportAgent as SupportAgentIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const NAVIGATION_ITEMS = [
  {
    title: 'Dashboard',
    path: '/',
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
    title: 'Calendar',
    path: '/calendar',
    icon: <CalendarIcon />,
    section: 'updates'
  },
  {
    title: 'Announcements',
    path: '/announcements',
    icon: <CampaignIcon />,
    section: 'updates'
  },
  {
    title: 'Notifications',
    path: '/notifications',
    icon: <NotificationsIcon />,
    section: 'updates'
  },
  {
    title: 'Documents',
    path: '/documents',
    icon: <DescriptionIcon />,
    section: 'resources'
  },
  {
    title: 'Resources',
    path: '/resources',
    icon: <LibraryBooksIcon />,
    section: 'resources'
  },
  {
    title: 'Support',
    path: '/support',
    icon: <SupportAgentIcon />,
    section: 'resources'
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
    <Box>
      <Toolbar />
      <Divider />
      <List sx={{ px: 1, py: 2 }}>
        {NAVIGATION_ITEMS.map((item, index) => {
          const isActive = location.pathname === item.path;
          const prevItem = NAVIGATION_ITEMS[index - 1];
          const showDivider = prevItem && prevItem.section !== item.section;
          
          return (
            <React.Fragment key={item.path}>
              {showDivider && (
                <Divider sx={{ my: 1.5, mx: 1 }} />
              )}
              <ListItem disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  '&.Mui-selected': {
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    '&:hover': {
                      bgcolor: 'primary.dark'
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.contrastText'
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
            </React.Fragment>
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
            overflowX: 'hidden'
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
            overflowX: 'hidden'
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
