import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton,
  Tooltip,
  Typography,
  Divider,
  Avatar
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  Assignment as AssignmentIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Visibility as VisibilityIcon,
  BarChart as BarChartIcon,
  EventNote as EventNoteIcon,
  Chat as ChatIcon,
  Handshake as HandshakeIcon,
  Schedule as ScheduleIcon,
  Timeline as TimelineIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as SupervisorIcon,
  Analytics as AnalyticsIcon,
  FamilyRestroom as FamilyRestroomIcon,
  Campaign as CampaignIcon,
  Work as WorkIcon,
  Description as DescriptionIcon,
  Notifications as NotificationsIcon,
  CalendarMonth as CalendarIcon,
  SupportAgent as SupportIcon,
  Verified as VerifiedIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, ROLE_LABELS } from '../../context/AuthContext';

/* ═══════════════════════════════════════════════════════
   ROLE-SPECIFIC SIDEBAR NAVIGATION
   Each role gets its own nav items with relevant actions
   ═══════════════════════════════════════════════════════ */

const ROLE_NAV_ITEMS = {
  /* ── CDC Admin ── */
  cdc_admin: [
    { title: 'Dashboard', path: '/cdc/admin', icon: <DashboardIcon /> },
    { title: 'Create Job Notification', path: '/cdc/create-job-notification', icon: <BusinessIcon /> },
    { title: 'View Job Notifications', path: '/cdc/job-notifications', icon: <AssignmentIcon /> },
  ],
  /* legacy compat keys point to same items */
  cdc: 'cdc_admin',
  admin: 'cdc_admin',

  /* ── CDC Director ── */
  cdc_director: [
    { title: 'Dashboard', path: '/cdc/director', icon: <DashboardIcon /> },
    { title: 'Overview Reports', path: '/cdc/director', icon: <BarChartIcon />, disabled: true },
    { title: 'Approve Drives', path: '/cdc/director', icon: <AssignmentIcon />, disabled: true },
    { title: 'Staff Management', path: '/cdc/director', icon: <PeopleIcon />, disabled: true },
  ],

  /* ── CDC Member ── */
  cdc_member: [
    { title: 'Dashboard', path: '/cdc/member', icon: <DashboardIcon /> },
    { title: 'Assigned Drives', path: '/cdc/member', icon: <VisibilityIcon />, disabled: true },
    { title: 'Student Support', path: '/cdc/member', icon: <PeopleIcon />, disabled: true },
    { title: 'Task Progress', path: '/cdc/member', icon: <AssignmentIcon />, disabled: true },
  ],

  /* ── CDC Incharge ── */
  cdc_incharge: [
    { title: 'Dashboard', path: '/cdc/incharge', icon: <DashboardIcon /> },
    { title: 'Manage Team', path: '/cdc/incharge', icon: <PeopleIcon />, disabled: true },
    { title: 'Review Progress', path: '/cdc/incharge', icon: <AnalyticsIcon />, disabled: true },
    { title: 'Approve Requests', path: '/cdc/incharge', icon: <AssignmentIcon />, disabled: true },
  ],

  /* ── HOD ── */
  hod: [
    { title: 'Dashboard', path: '/hod', icon: <DashboardIcon /> },
    { title: 'Student Placements', path: '/hod', icon: <BarChartIcon />, disabled: true },
    { title: 'Review Applications', path: '/hod', icon: <AssignmentIcon />, disabled: true },
    { title: 'Department Reports', path: '/hod', icon: <TimelineIcon />, disabled: true },
  ],

  /* ── Counsellor ── */
  counsellor: [
    { title: 'Dashboard', path: '/counsellor', icon: <DashboardIcon /> },
    { title: 'Schedule Session', path: '/counsellor', icon: <EventNoteIcon />, disabled: true },
    { title: 'View Counselees', path: '/counsellor', icon: <PeopleIcon />, disabled: true },
    { title: 'Placement Readiness', path: '/counsellor', icon: <TimelineIcon />, disabled: true },
  ],

  /* ── Parent ── */
  parents: [
    { title: 'Dashboard', path: '/parents', icon: <DashboardIcon /> },
    { title: 'Ward Progress', path: '/parents', icon: <VisibilityIcon />, disabled: true },
    { title: 'Upcoming Drives', path: '/parents', icon: <SchoolIcon />, disabled: true },
    { title: 'Application Status', path: '/parents', icon: <AssignmentIcon />, disabled: true },
  ],

  /* ── Outreach / Stakeholder ── */
  outreach: [
    { title: 'Dashboard', path: '/outreach', icon: <DashboardIcon /> },
    { title: 'New Company Contact', path: '/outreach', icon: <BusinessIcon />, disabled: true },
    { title: 'Schedule Visit', path: '/outreach', icon: <ScheduleIcon />, disabled: true },
    { title: 'View Partnerships', path: '/outreach', icon: <HandshakeIcon />, disabled: true },
  ],

  /* ── Student ── */
  student: [
    { title: 'Dashboard', path: '/student/dashboard', icon: <DashboardIcon /> },
    { title: 'Active Drives', path: '/student/drives', icon: <WorkIcon /> },
    { title: 'My Applications', path: '/student/applications', icon: <AssignmentIcon /> },
    { title: 'Profile', path: '/student/profile', icon: <PeopleIcon /> },
    { title: 'Documents', path: '/student/documents', icon: <DescriptionIcon /> },
    { title: 'Calendar', path: '/student/calendar', icon: <CalendarIcon /> },
    { title: 'Analytics', path: '/student/analytics', icon: <BarChartIcon /> },
    { title: 'Notifications', path: '/student/notifications', icon: <NotificationsIcon /> },
    { title: 'Support', path: '/student/support', icon: <SupportIcon /> },
  ],

  /* ── Recruiter ── */
  recruiter: [
    { title: 'Dashboard', path: '/recruiter/dashboard', icon: <DashboardIcon /> },
  ],
};

/* Resolve alias references (e.g. cdc → cdc_admin items) */
function getNavItems(role) {
  let items = ROLE_NAV_ITEMS[role];
  if (typeof items === 'string') items = ROLE_NAV_ITEMS[items];
  return items || [{ title: 'Dashboard', path: '/', icon: <DashboardIcon /> }];
}

/* ═══════════ Sidebar colours per role ═══════════ */
const ROLE_ACCENT_COLORS = {
  student: '#059669',
  cdc_admin: '#2563EB',
  cdc: '#2563EB',
  admin: '#2563EB',
  cdc_director: '#1E3A5F',
  cdc_member: '#4F46E5',
  cdc_incharge: '#C2410C',
  hod: '#6D28D9',
  counsellor: '#047857',
  parents: '#B45309',
  outreach: '#BE185D',
  recruiter: '#0891B2',
};

const COLLAPSED_WIDTH = 72;

const Sidebar = ({ drawerWidth, mobileOpen, onDrawerToggle, collapsed, onToggleCollapse }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role } = useAuth();

  const navItems = getNavItems(role);
  const roleLabel = ROLE_LABELS[role] || 'User';
  const accentColor = ROLE_ACCENT_COLORS[role] || '#2563EB';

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
      {/* Role badge */}
      {!collapsed && (
        <Box sx={{
          px: 2, py: 1.5,
          display: { xs: 'none', sm: 'flex' },
          alignItems: 'center', gap: 1.5,
          borderBottom: (theme) => theme.palette.mode === 'dark'
            ? '1px solid #2D3748'
            : '1px solid #E2E8F0'
        }}>
          <Avatar sx={{
            width: 32, height: 32,
            bgcolor: accentColor,
            fontSize: '0.75rem', fontWeight: 700
          }}>
            {roleLabel.charAt(0)}
          </Avatar>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }} noWrap>
            {roleLabel}
          </Typography>
        </Box>
      )}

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
        {navItems.map((item) => {
          const isActive = !item.disabled && (
            location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path) && item.path !== navItems[0]?.path)
          );
          // For Dashboard, only exact match
          const isDashboardActive = item.title === 'Dashboard' && location.pathname === item.path;
          const activeState = item.title === 'Dashboard' ? isDashboardActive : isActive;

          const navItem = (
            <ListItemButton
              key={item.path + item.title}
              onClick={() => !item.disabled && handleNavigation(item.path)}
              selected={activeState}
              disabled={item.disabled}
              sx={{
                borderRadius: 2,
                position: 'relative',
                justifyContent: collapsed ? 'center' : 'flex-start',
                px: collapsed ? 1 : 2,
                minHeight: 48,
                mb: 0.5,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: (theme) => theme.palette.mode === 'dark'
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'rgba(0, 0, 0, 0.04)'
                },
                '&.Mui-selected': {
                  bgcolor: (theme) => theme.palette.mode === 'dark'
                    ? `${accentColor}29`
                    : accentColor,
                  color: (theme) => theme.palette.mode === 'dark'
                    ? accentColor
                    : '#fff',
                  borderLeft: (theme) => theme.palette.mode === 'dark'
                    ? `3px solid ${accentColor}`
                    : 'none',
                  '&:hover': {
                    bgcolor: (theme) => theme.palette.mode === 'dark'
                      ? `${accentColor}38`
                      : accentColor
                  },
                  '& .MuiListItemIcon-root': {
                    color: (theme) => theme.palette.mode === 'dark'
                      ? accentColor
                      : '#fff'
                  }
                }
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 0 : 40,
                  mr: collapsed ? 0 : 2,
                  justifyContent: 'center',
                  color: activeState ? 'inherit' : 'text.secondary',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {item.icon}
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={item.title}
                  secondary={item.disabled ? 'Coming Soon' : undefined}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: 500
                  }}
                  secondaryTypographyProps={{
                    fontSize: '0.65rem',
                    sx: { opacity: 0.6 }
                  }}
                />
              )}
            </ListItemButton>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.path + item.title} title={item.disabled ? `${item.title} (Coming Soon)` : item.title} placement="right" arrow>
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
