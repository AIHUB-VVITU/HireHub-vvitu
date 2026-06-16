import React from 'react';
import { Box, Container, Typography, Button, Grid, Paper, Stack, Chip, useTheme, alpha } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import {
  ArrowForward as ArrowForwardIcon,
  ArrowRightAlt as ArrowRightAltIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  School as SchoolIcon,
  Groups as GroupsIcon,
  Verified as VerifiedIcon,
  Search as SearchIcon,
  TaskAlt as TaskAltIcon,
  Shield as ShieldIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import Navbar from '../../../components/layout/Navbar';
import Footer from '../../../components/common/Footer';

const floatGlow = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.45; }
  50% { transform: translate3d(0, -10px, 0) scale(1.04); opacity: 0.85; }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
`;

const floatUp = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
`;

const heroMetrics = [
  { label: 'Roles covered', value: '3' },
  { label: 'Single workflow', value: 'Yes' },
  { label: 'Focus', value: 'Placement clarity' },
];

const landingSteps = [
  {
    step: '01',
    title: 'Discover',
    text: 'Students quickly see drives, meetings, and updates in one place.',
    icon: <SearchIcon />,
  },
  {
    step: '02',
    title: 'Manage',
    text: 'CDC members create and submit content with less repetition and less clutter.',
    icon: <TaskAltIcon />,
  },
  {
    step: '03',
    title: 'Approve',
    text: 'Directors review changes with a clear trail and visible responsibility.',
    icon: <ShieldIcon />,
  },
];

const roleCards = [
  {
    title: 'Students',
    icon: <SchoolIcon />,
    accent: '#2F6FED',
    summary: 'See active drives, meetings, and key updates without digging through menus.',
    items: ['Active drives at a glance.', 'Meeting updates in one view.', 'Clear, readable status chips.'],
  },
  {
    title: 'CDC Members',
    icon: <GroupsIcon />,
    accent: '#16A34A',
    summary: 'Prepare, edit, and submit placement updates through a compact workflow.',
    items: ['Fast create/edit actions.', 'Eligibility rules stay visible.', 'Approval-ready submissions.'],
  },
  {
    title: 'CDC Directors',
    icon: <AdminIcon />,
    accent: '#D97706',
    summary: 'Review submissions, compare changes, and keep every decision traceable.',
    items: ['Pending work in one place.', 'Before/after comparison ready.', 'Approve or reject with reason.'],
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const handleGetStarted = () => {
    navigate('/select-role');
  };

  const surfaceBorder = theme.palette.mode === 'dark'
    ? `1px solid ${alpha(theme.palette.common.white, 0.1)}`
    : `1px solid ${alpha(theme.palette.divider, 0.9)}`;

  const heroBackground = theme.palette.mode === 'dark'
    ? `radial-gradient(circle at top left, ${alpha('#60A5FA', 0.18)} 0%, transparent 30%), radial-gradient(circle at bottom right, ${alpha('#34D399', 0.12)} 0%, transparent 24%), linear-gradient(135deg, #07111F 0%, #0B223D 52%, #123B5D 100%)`
    : `radial-gradient(circle at top left, ${alpha('#60A5FA', 0.14)} 0%, transparent 30%), radial-gradient(circle at bottom right, ${alpha('#14B8A6', 0.12)} 0%, transparent 24%), linear-gradient(135deg, #08111D 0%, #10375A 52%, #1D5B8C 100%)`;

  const previewCardBg = theme.palette.mode === 'dark' ? alpha('#0B1220', 0.92) : alpha('#FFFFFF', 0.92);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />

      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          pt: { xs: 9, md: 10 },
          pb: { xs: 5, md: 6 },
          color: 'common.white',
          background: heroBackground,
        }}
      >
        <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.28, backgroundImage: `linear-gradient(${alpha('#fff', 0.06)} 1px, transparent 1px), linear-gradient(90deg, ${alpha('#fff', 0.06)} 1px, transparent 1px)`, backgroundSize: '72px 72px' }} />
        <Box sx={{ position: 'absolute', inset: '10% auto auto 4%', width: { xs: 140, md: 220 }, height: { xs: 140, md: 220 }, borderRadius: '50%', background: `radial-gradient(circle, ${alpha('#fff', 0.14)} 0%, transparent 72%)`, filter: 'blur(8px)', animation: `${floatGlow} 10s ease-in-out infinite` }} />
        <Box sx={{ position: 'absolute', inset: 'auto 6% 8% auto', width: { xs: 110, md: 180 }, height: { xs: 110, md: 180 }, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(theme.palette.warning.light, 0.22)} 0%, transparent 72%)`, filter: 'blur(8px)', animation: `${floatGlow} 12s ease-in-out infinite reverse` }} />

        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Grid container spacing={2.5} alignItems="stretch">
            <Grid item xs={12} lg={7}>
              <Stack spacing={1.8} sx={{ animation: `${fadeUp} 700ms ease both` }}>
                <Chip
                  icon={<VerifiedIcon />}
                  label="HireHub | VVIT"
                  sx={{
                    width: 'fit-content',
                    bgcolor: alpha('#fff', 0.14),
                    color: 'common.white',
                    fontWeight: 700,
                    letterSpacing: 0.35,
                    backdropFilter: 'blur(12px)',
                    border: `1px solid ${alpha('#fff', 0.16)}`,
                  }}
                />

                <Typography variant="h2" component="h1" fontWeight={900} sx={{ maxWidth: 760, lineHeight: 1.02, textShadow: '0 14px 36px rgba(0,0,0,0.2)' }}>
                  Simple. Clear. Built for campus placements.
                </Typography>

                <Typography variant="h6" sx={{ maxWidth: 760, color: alpha('#fff', 0.92), lineHeight: 1.55 }}>
                  One clean portal for students, CDC members, and directors. Find active drives, manage meetings, and approve updates without extra clutter.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <Button
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForwardIcon />}
                    onClick={handleGetStarted}
                    sx={{
                      bgcolor: 'secondary.main',
                      color: 'common.white',
                      px: 3.25,
                      py: 1.35,
                      fontWeight: 800,
                      '&:hover': { bgcolor: 'secondary.dark' },
                    }}
                  >
                    Get Started
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => document.getElementById('role-ecosystem')?.scrollIntoView({ behavior: 'smooth' })}
                    endIcon={<ArrowRightAltIcon />}
                    sx={{
                      borderColor: alpha('#fff', 0.55),
                      color: 'common.white',
                      px: 3.25,
                      py: 1.35,
                      fontWeight: 800,
                      '&:hover': { borderColor: '#fff', bgcolor: alpha('#fff', 0.08) },
                    }}
                  >
                    View Roles
                  </Button>
                </Stack>

                <Stack direction="row" spacing={1.1} useFlexGap flexWrap="wrap">
                  {['Students', 'CDC Members', 'CDC Directors'].map((label) => (
                    <Chip
                      key={label}
                      label={label}
                      sx={{
                        bgcolor: alpha('#fff', 0.12),
                        color: 'common.white',
                        border: `1px solid ${alpha('#fff', 0.16)}`,
                        fontWeight: 700,
                      }}
                    />
                  ))}
                </Stack>

                <Grid container spacing={1.2} sx={{ pt: 0.5 }}>
                  {heroMetrics.map((metric) => (
                    <Grid item xs={12} sm={4} key={metric.label}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.35,
                          borderRadius: 3,
                          bgcolor: alpha('#fff', 0.1),
                          border: `1px solid ${alpha('#fff', 0.14)}`,
                          color: 'common.white',
                          backdropFilter: 'blur(12px)',
                          animation: `${floatUp} 7s ease-in-out infinite`,
                        }}
                      >
                        <Typography variant="caption" sx={{ display: 'block', opacity: 0.82, fontWeight: 700, letterSpacing: 0.4 }}>
                          {metric.label}
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 900 }}>
                          {metric.value}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </Grid>

            <Grid item xs={12} lg={5}>
              <Paper
                elevation={0}
                sx={{
                  height: '100%',
                  p: { xs: 2, md: 2.4 },
                  borderRadius: 5,
                  bgcolor: previewCardBg,
                  color: theme.palette.text.primary,
                  border: surfaceBorder,
                  backdropFilter: 'blur(16px)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 24px 60px rgba(0,0,0,0.35)'
                    : '0 24px 50px rgba(15, 23, 42, 0.12)',
                }}
              >
                <Stack spacing={2} sx={{ height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="overline" sx={{ fontWeight: 900, letterSpacing: 2, color: 'text.secondary' }}>
                      Quick overview
                    </Typography>
                    <Chip label="Simple UI" size="small" sx={{ fontWeight: 700 }} />
                  </Box>

                  <Box sx={{ p: 2, borderRadius: 3, bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.18 : 0.08), border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}` }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main', mb: 1 }}>
                      What the platform gives you
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.12 }}>
                      A clean entry point for every role.
                    </Typography>
                  </Box>

                  {[
                    { title: 'Students', text: 'Open the portal and see what matters right away.', color: '#2F6FED' },
                    { title: 'CDC Members', text: 'Manage meeting and drive content without friction.', color: '#16A34A' },
                    { title: 'CDC Directors', text: 'Review changes with control and clear context.', color: '#D97706' },
                  ].map((row) => (
                    <Box key={row.title} sx={{ display: 'flex', gap: 1.5, p: 1.6, borderRadius: 3, border: surfaceBorder, bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.12 : 0.8) }}>
                      <Box sx={{ width: 10, borderRadius: 999, bgcolor: row.color, flexShrink: 0 }} />
                      <Box>
                        <Typography sx={{ fontWeight: 900 }}>{row.title}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                          {row.text}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box id="role-ecosystem" sx={{ py: { xs: 6.5, md: 8.5 } }}>
        <Container maxWidth="lg">
          <Stack spacing={1.2} sx={{ mb: 2.8, maxWidth: 860 }}>
            <Chip label="Role Flow" sx={{ width: 'fit-content', fontWeight: 800, letterSpacing: 0.3 }} />
            <Typography variant="h3" component="h2" fontWeight={900}>
              One homepage, three different journeys.
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: '1.04rem', lineHeight: 1.8 }}>
              The landing page should explain the product quickly: students find information, CDC members manage work, and directors keep approvals visible.
            </Typography>
          </Stack>

          <Grid container spacing={2}>
            {landingSteps.map((item) => (
              <Grid item xs={12} md={4} key={item.title}>
                <Paper
                  elevation={0}
                  sx={{
                    height: '100%',
                    p: 2.1,
                    borderRadius: 4,
                    border: surfaceBorder,
                    bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.82 : 0.95),
                    boxShadow: theme.palette.mode === 'dark' ? 'none' : '0 16px 30px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  <Box sx={{ display: 'inline-flex', p: 1.1, borderRadius: 3, bgcolor: alpha(theme.palette.primary.main, 0.08), color: 'primary.main', mb: 1.6 }}>
                    {item.icon}
                  </Box>
                  <Typography variant="caption" sx={{ display: 'block', fontWeight: 900, letterSpacing: 1.4, color: 'text.secondary', mb: 1 }}>
                    {item.step}
                  </Typography>
                  <Typography variant="h6" fontWeight={900} gutterBottom>
                    {item.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>
                    {item.text}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box sx={{ py: { xs: 4.5, md: 5.5 }, bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.08 : 0.02) }}>
        <Container maxWidth="lg">
          <Grid container spacing={2} alignItems="stretch">
            {roleCards.map((role) => (
              <Grid item xs={12} md={4} key={role.title}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.15,
                    height: '100%',
                    borderRadius: 4,
                    border: `1px solid ${alpha(role.accent, 0.22)}`,
                    bgcolor: alpha(role.accent, theme.palette.mode === 'dark' ? 0.08 : 0.05),
                    boxShadow: theme.palette.mode === 'dark' ? 'none' : '0 16px 30px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  <Box sx={{ display: 'inline-flex', p: 1.1, borderRadius: 3, bgcolor: alpha(role.accent, 0.16), color: role.accent, mb: 1.6 }}>
                    {role.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={900} gutterBottom>
                    {role.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.65, mb: 1.5 }}>
                    {role.summary}
                  </Typography>
                  <Stack spacing={1.2}>
                    {role.items.map((item) => (
                      <Box key={item} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.2 }}>
                        <CheckCircleOutlineIcon sx={{ color: role.accent, mt: 0.2, fontSize: 18 }} />
                        <Typography sx={{ lineHeight: 1.7 }}>{item}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box sx={{ py: { xs: 4.5, md: 5.5 } }}>
        <Container maxWidth="md">
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 3.2 },
              textAlign: 'center',
              borderRadius: 5,
              color: 'common.white',
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, #07111F 0%, #123B5D 100%)'
                : 'linear-gradient(135deg, #0B1E33 0%, #163F64 100%)',
              boxShadow: '0 24px 60px rgba(2, 6, 23, 0.22)',
            }}
          >
            <Typography variant="overline" sx={{ letterSpacing: 2, fontWeight: 900, opacity: 0.88 }}>
              Ready to enter?
            </Typography>
            <Typography variant="h4" component="blockquote" fontWeight={900} sx={{ my: 2.2, lineHeight: 1.25 }}>
              HireHub keeps placement work visible, trustworthy, and easy to act on.
            </Typography>
            <Typography sx={{ maxWidth: 720, mx: 'auto', lineHeight: 1.85, color: alpha('#fff', 0.92) }}>
              Choose your role and move straight into the right dashboard.
            </Typography>
            <Button
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              onClick={handleGetStarted}
              sx={{
                mt: 3,
                bgcolor: 'common.white',
                color: 'primary.dark',
                fontWeight: 900,
                px: 3.5,
                '&:hover': { bgcolor: alpha('#fff', 0.92) },
              }}
            >
              Enter Portal
            </Button>
          </Paper>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
};

export default HomePage;