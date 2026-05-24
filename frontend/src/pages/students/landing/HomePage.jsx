import React, { useMemo, useState } from 'react';
import { Box, Container, Typography, Button, Grid, Paper, Stack, Chip, Divider, Tabs, Tab, ToggleButton, ToggleButtonGroup, useTheme, alpha } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import {
  ArrowForward as ArrowForwardIcon,
  PlayArrow as PlayArrowIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  School as SchoolIcon,
  Groups as GroupsIcon,
  Verified as VerifiedIcon,
  SwapHoriz as SwapHorizIcon,
  Dashboard as DashboardIcon,
  ErrorOutline as ErrorOutlineIcon,
  Bolt as BoltIcon,
  Visibility as VisibilityIcon,
  FilterCenterFocus as FilterCenterFocusIcon,
  AdminPanelSettings as AdminIcon
} from '@mui/icons-material';
import Navbar from '../../../components/layout/Navbar';
import Footer from '../../../components/common/Footer';

const floatGlow = keyframes`
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.45; }
  50% { transform: translate3d(0, -10px, 0) scale(1.04); opacity: 0.85; }
`;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
`;

const heroMetrics = [
  { label: 'Roles connected', value: '3' },
  { label: 'Approval layers', value: '1 workflow' },
  { label: 'Focus', value: 'Placement trust' }
];

const problemPoints = [
  {
    title: 'Scattered Discovery',
    text: 'Students should not need to hunt across multiple links just to know which drives are active, verified, or relevant.'
  },
  {
    title: 'Manual Coordination',
    text: 'CDC members need a cleaner way to create, update, and submit information without repeating work across different channels.'
  },
  {
    title: 'Invisible Approvals',
    text: 'Directors need a traceable review path with clear before-and-after context and visible rejection reasoning.'
  }
];

const roleCards = [
  {
    title: 'Students',
    icon: <SchoolIcon />,
    accent: '#4F8DF7',
    summary: 'Students land on HireHub to discover opportunities and understand what is active right now.',
    items: [
      'Discover active drives quickly.',
      'Track live application status.',
      'Read verified meeting information.'
    ]
  },
  {
    title: 'CDC Members',
    icon: <GroupsIcon />,
    accent: '#28A745',
    summary: 'CDC members use HireHub to manage the operational side of drives and meeting information.',
    items: [
      'Use streamlined CRUD controls.',
      'Submit updates instantly for approval.',
      'See rejection feedback transparently.'
    ]
  },
  {
    title: 'CDC Directors',
    icon: <AdminIcon />,
    accent: '#D97706',
    summary: 'CDC directors use HireHub to oversee approvals, compare changes, and preserve accountability.',
    items: [
      'Review pending requests in one workspace.',
      'Compare old vs new values in dialogs.',
      'Approve or reject with reason.'
    ]
  }
];

const featureCards = [
  {
    title: 'Delta Comparison Engine',
    text: 'Side-by-side dialogs expose the exact change before a director approves it.',
    icon: <SwapHorizIcon />
  },
  {
    title: 'Accountability Trails',
    text: 'Rejection reasons stay visible to CDC members so decisions are not hidden.',
    icon: <VisibilityIcon />
  },
  {
    title: 'Compact Workspace',
    text: 'Dense, fast-scanning UI keeps high-volume placement work readable and efficient.',
    icon: <FilterCenterFocusIcon />
  },
  {
    title: 'Targeted Navigation',
    text: 'The director sidebar is intentionally stripped back to primary actions only.',
    icon: <DashboardIcon />
  }
];

const beforeAfterModes = {
  before: {
    label: 'Before HireHub',
    title: 'The fragmented campus-placement workflow',
    points: [
      'Scattered information across pages and people.',
      'Manual check-ins and delayed updates.',
      'Messy approval trails with limited visibility.'
    ]
  },
  after: {
    label: 'After HireHub',
    title: 'The unified placement workflow',
    points: [
      'Single source of truth for every role.',
      'Structured workflow with instant delta comparisons.',
      'Clear rejection reasons and visible responsibility.'
    ]
  }
};

const HomePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [storyMode, setStoryMode] = useState('after');
  const [roleTab, setRoleTab] = useState(0);

  const handleGetStarted = () => {
    navigate('/select-role');
  };

  const currentStory = beforeAfterModes[storyMode];
  const currentRole = useMemo(() => roleCards[roleTab] || roleCards[0], [roleTab]);

  const surfaceBorder = theme.palette.mode === 'dark'
    ? `1px solid ${alpha(theme.palette.common.white, 0.1)}`
    : `1px solid ${alpha(theme.palette.divider, 0.9)}`;

  const heroBackground = theme.palette.mode === 'dark'
    ? `radial-gradient(circle at top left, ${alpha(theme.palette.primary.light, 0.18)} 0%, transparent 28%), linear-gradient(135deg, #07111F 0%, #0B2447 48%, #123B5D 100%)`
    : `radial-gradient(circle at top left, ${alpha(theme.palette.primary.main, 0.16)} 0%, transparent 28%), linear-gradient(135deg, #08111D 0%, #10375A 48%, #1D5B8C 100%)`;

  const previewCardBg = theme.palette.mode === 'dark' ? alpha('#0B1220', 0.92) : alpha('#FFFFFF', 0.92);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />

      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          pt: { xs: 11, md: 14 },
          pb: { xs: 8, md: 10 },
          color: 'common.white',
          background: heroBackground
        }}
      >
        <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.35, backgroundImage: `linear-gradient(${alpha('#fff', 0.07)} 1px, transparent 1px), linear-gradient(90deg, ${alpha('#fff', 0.07)} 1px, transparent 1px)`, backgroundSize: '72px 72px' }} />
        <Box sx={{ position: 'absolute', inset: 'auto auto 6% 4%', width: { xs: 180, md: 260 }, height: { xs: 180, md: 260 }, borderRadius: '50%', background: `radial-gradient(circle, ${alpha('#fff', 0.16)} 0%, transparent 70%)`, filter: 'blur(8px)', animation: `${floatGlow} 9s ease-in-out infinite` }} />
        <Box sx={{ position: 'absolute', inset: '12% 6% auto auto', width: { xs: 120, md: 180 }, height: { xs: 120, md: 180 }, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(theme.palette.warning.light, 0.26)} 0%, transparent 72%)`, filter: 'blur(6px)', animation: `${floatGlow} 11s ease-in-out infinite reverse` }} />

        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Grid container spacing={3.5} alignItems="stretch">
            <Grid item xs={12} lg={7}>
              <Stack spacing={2.6} sx={{ animation: `${fadeUp} 700ms ease both` }}>
                <Chip
                  icon={<VerifiedIcon />}
                  label="The Story Center for HireHub"
                  sx={{
                    width: 'fit-content',
                    bgcolor: alpha('#fff', 0.14),
                    color: 'common.white',
                    fontWeight: 700,
                    letterSpacing: 0.35,
                    backdropFilter: 'blur(12px)',
                    border: `1px solid ${alpha('#fff', 0.16)}`
                  }}
                />
                <Typography variant="h2" component="h1" fontWeight={900} sx={{ maxWidth: 760, lineHeight: 1.02, textShadow: '0 14px 36px rgba(0,0,0,0.2)' }}>
                  Campus Placements, Unified.
                </Typography>
                <Typography variant="h6" sx={{ maxWidth: 780, color: alpha('#fff', 0.92), lineHeight: 1.7 }}>
                  One platform for placement discovery, coordination, approval, and trust. HireHub explains the value of the entire placement journey before anyone logs in, so students, CDC members, and directors understand exactly where the system fits.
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
                      '&:hover': { bgcolor: 'secondary.dark' }
                    }}
                  >
                    Launch Portal
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => document.getElementById('problem-statement')?.scrollIntoView({ behavior: 'smooth' })}
                    startIcon={<PlayArrowIcon />}
                    sx={{
                      borderColor: alpha('#fff', 0.55),
                      color: 'common.white',
                      px: 3.25,
                      py: 1.35,
                      fontWeight: 800,
                      '&:hover': { borderColor: '#fff', bgcolor: alpha('#fff', 0.08) }
                    }}
                  >
                    Read the Problem Statement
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
                        fontWeight: 700
                      }}
                    />
                  ))}
                </Stack>

                <Grid container spacing={1.5} sx={{ pt: 1 }}>
                  {heroMetrics.map((metric) => (
                    <Grid item xs={12} sm={4} key={metric.label}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1.8,
                          borderRadius: 3,
                          bgcolor: alpha('#fff', 0.1),
                          border: `1px solid ${alpha('#fff', 0.14)}`,
                          color: 'common.white',
                          backdropFilter: 'blur(12px)'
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
                  p: { xs: 2.4, md: 3 },
                  borderRadius: 5,
                  bgcolor: previewCardBg,
                  color: theme.palette.text.primary,
                  border: surfaceBorder,
                  backdropFilter: 'blur(16px)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 24px 60px rgba(0,0,0,0.35)'
                    : '0 24px 50px rgba(15, 23, 42, 0.12)'
                }}
              >
                <Stack spacing={2} sx={{ height: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="overline" sx={{ fontWeight: 900, letterSpacing: 2, color: 'text.secondary' }}>
                      Role-based preview
                    </Typography>
                    <Chip label="Dense UI" size="small" sx={{ fontWeight: 700 }} />
                  </Box>
                  <Box sx={{ p: 2, borderRadius: 3, bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.18 : 0.08), border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}` }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main', mb: 1 }}>
                      What the platform feels like
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.12 }}>
                      A clear, compact workspace built for action.
                    </Typography>
                  </Box>

                  {[
                    { title: 'Student view', text: 'Discover drives, read meetings, and stay aligned with updates.', color: '#4F8DF7' },
                    { title: 'CDC member view', text: 'Create, edit, submit, and respond through a focused workflow.', color: '#22C55E' },
                    { title: 'Director view', text: 'Review delta changes, approve fast, and keep accountability visible.', color: '#F59E0B' }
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

      <Box id="problem-statement" sx={{ py: { xs: 6.5, md: 8.5 } }}>
        <Container maxWidth="lg">
          <Stack spacing={1.6} sx={{ mb: 4.2, maxWidth: 860 }}>
            <Chip
              label="Problem Statement"
              sx={{ width: 'fit-content', fontWeight: 800, letterSpacing: 0.3 }}
            />
            <Typography variant="h3" component="h2" fontWeight={900}>
              The campus-placement process was fragmented before HireHub.
            </Typography>
            <Typography color="text.secondary" sx={{ fontSize: '1.04rem', lineHeight: 1.8 }}>
              The platform was built to solve a very specific problem: placement work was happening, but the discovery, coordination, and approval pieces were not connected in one visible flow.
            </Typography>
          </Stack>

          <Grid container spacing={2.5}>
            {problemPoints.map((item) => (
              <Grid item xs={12} md={4} key={item.title}>
                <Paper
                  elevation={0}
                  sx={{
                    height: '100%',
                    p: 2.6,
                    borderRadius: 4,
                    border: surfaceBorder,
                    bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.82 : 0.95),
                    boxShadow: theme.palette.mode === 'dark' ? 'none' : '0 16px 30px rgba(15, 23, 42, 0.06)'
                  }}
                >
                  <Box sx={{ display: 'inline-flex', p: 1.1, borderRadius: 3, bgcolor: alpha(theme.palette.error.main, 0.08), color: 'error.main', mb: 1.6 }}>
                    <ErrorOutlineIcon />
                  </Box>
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

      <Box sx={{ py: { xs: 6.5, md: 8.5 }, bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.12 : 0.04) }}>
        <Container maxWidth="lg">
          <Grid container spacing={3} alignItems="stretch">
            <Grid item xs={12} md={5}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  height: '100%',
                  borderRadius: 4,
                  color: 'common.white',
                  background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                  boxShadow: '0 24px 60px rgba(2, 6, 23, 0.25)'
                }}
              >
                <Typography variant="overline" sx={{ fontWeight: 900, letterSpacing: 2, opacity: 0.88 }}>
                  Before vs After
                </Typography>
                <Typography variant="h4" component="h3" fontWeight={900} sx={{ mt: 1, lineHeight: 1.1 }}>
                  See the workflow change, not just read about it.
                </Typography>
                <Typography sx={{ mt: 1.5, color: alpha('#fff', 0.92), lineHeight: 1.75 }}>
                  Use the toggle to move from the scattered manual process to the unified HireHub chain of responsibility.
                </Typography>

                <ToggleButtonGroup
                  exclusive
                  value={storyMode}
                  onChange={(_, value) => value && setStoryMode(value)}
                  sx={{ mt: 2.5, '& .MuiToggleButton-root': { color: 'common.white', borderColor: alpha('#fff', 0.25), px: 2 } }}
                >
                  <ToggleButton value="before">Before</ToggleButton>
                  <ToggleButton value="after">After</ToggleButton>
                </ToggleButtonGroup>

                <Box sx={{ mt: 3 }}>
                  <Typography sx={{ fontWeight: 900, mb: 1 }}>{currentStory.label}</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                    {currentStory.title}
                  </Typography>
                  <Stack spacing={1.2} sx={{ mt: 2 }}>
                    {currentStory.points.map((point) => (
                      <Box key={point} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                        <CheckCircleOutlineIcon sx={{ mt: 0.3, fontSize: 18 }} />
                        <Typography sx={{ color: alpha('#fff', 0.92), lineHeight: 1.7 }}>{point}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={7}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  height: '100%',
                  borderRadius: 4,
                  border: surfaceBorder,
                  bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.86 : 0.96)
                }}
              >
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Box>
                      <Typography variant="overline" sx={{ fontWeight: 900, letterSpacing: 2, color: 'text.secondary' }}>
                        Chain of responsibility
                      </Typography>
                      <Typography variant="h5" fontWeight={900}>
                        {storyMode === 'before' ? 'What the viewer used to experience' : 'What the viewer experiences now'}
                      </Typography>
                    </Box>
                    <Chip label={storyMode === 'before' ? 'Chaos' : 'Clarity'} sx={{ fontWeight: 800 }} />
                  </Box>

                  <Grid container spacing={2}>
                    {[
                      {
                        step: '1',
                        title: 'Discovery',
                        text: storyMode === 'before' ? 'Scattered links and missed updates.' : 'One trusted place to find live placement information.',
                        color: theme.palette.mode === 'dark' ? '#60A5FA' : '#2563EB'
                      },
                      {
                        step: '2',
                        title: 'Coordination',
                        text: storyMode === 'before' ? 'Manual check-ins and duplicated work.' : 'CDC updates are created and submitted cleanly.',
                        color: theme.palette.mode === 'dark' ? '#34D399' : '#16A34A'
                      },
                      {
                        step: '3',
                        title: 'Approval',
                        text: storyMode === 'before' ? 'No clear audit trail or reason tracking.' : 'Directors see delta comparisons and rejection reasons.',
                        color: theme.palette.mode === 'dark' ? '#FBBF24' : '#D97706'
                      }
                    ].map((step) => (
                      <Grid item xs={12} md={4} key={step.title}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2,
                            height: '100%',
                            borderRadius: 3,
                            border: `1px solid ${alpha(step.color, 0.26)}`,
                            bgcolor: alpha(step.color, theme.palette.mode === 'dark' ? 0.09 : 0.06)
                          }}
                        >
                          <Chip label={`0${step.step}`} size="small" sx={{ fontWeight: 900, mb: 1.4, bgcolor: alpha(step.color, 0.16), color: step.color }} />
                          <Typography variant="subtitle1" fontWeight={900} gutterBottom>
                            {step.title}
                          </Typography>
                          <Typography color="text.secondary" sx={{ lineHeight: 1.65 }}>
                            {step.text}
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>

                  <Box sx={{ p: 2.2, borderRadius: 3, bgcolor: alpha(theme.palette.success.main, theme.palette.mode === 'dark' ? 0.12 : 0.08), border: `1px solid ${alpha(theme.palette.success.main, 0.18)}` }}>
                    <Typography fontWeight={900} gutterBottom>
                      Scenario example
                    </Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                      Before HireHub, a student could not quickly see what was happening, a CDC member had to coordinate manually, and the director had little review context. After HireHub, the same chain becomes visible, structured, and accountable.
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box sx={{ py: { xs: 6.5, md: 8.5 } }}>
        <Container maxWidth="lg">
          <Stack spacing={1.6} sx={{ mb: 4 }}>
            <Chip label="Role-Based Ecosystem" sx={{ width: 'fit-content', fontWeight: 800 }} />
            <Typography variant="h3" component="h2" fontWeight={900}>
              How HireHub adapts to each role.
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 840, lineHeight: 1.8 }}>
              The homepage should show that the same system behaves differently depending on who opens it: students, CDC members, and directors each get a different depth of information and action.
            </Typography>
          </Stack>

          <Paper elevation={0} sx={{ p: { xs: 1.5, md: 2 }, borderRadius: 4, border: surfaceBorder, bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.82 : 0.95) }}>
            <Tabs
              value={roleTab}
              onChange={(_, value) => setRoleTab(value)}
              variant="scrollable"
              allowScrollButtonsMobile
              sx={{ px: 1, '& .MuiTab-root': { minHeight: 54, fontWeight: 800 } }}
            >
              {roleCards.map((role) => (
                <Tab key={role.title} label={role.title} />
              ))}
            </Tabs>

            <Divider sx={{ mt: 0.5 }} />

            <Grid container spacing={2.2} sx={{ mt: 0.5 }}>
              <Grid item xs={12} md={4}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    height: '100%',
                    borderRadius: 4,
                    border: `1px solid ${alpha(currentRole.accent, 0.24)}`,
                    bgcolor: alpha(currentRole.accent, theme.palette.mode === 'dark' ? 0.1 : 0.06)
                  }}
                >
                  <Box sx={{ display: 'inline-flex', p: 1.1, borderRadius: 3, bgcolor: alpha(currentRole.accent, 0.16), color: currentRole.accent, mb: 1.5 }}>
                    {currentRole.icon}
                  </Box>
                  <Typography variant="h5" fontWeight={900} gutterBottom>
                    {currentRole.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.75 }}>
                    {currentRole.summary}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} md={8}>
                <Paper elevation={0} sx={{ p: 2.5, height: '100%', borderRadius: 4, border: surfaceBorder, bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.84 : 0.97) }}>
                  <Stack spacing={1.5}>
                    {currentRole.items.map((item) => (
                      <Box key={item} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.4, p: 1.4, borderRadius: 3, bgcolor: alpha(currentRole.accent, theme.palette.mode === 'dark' ? 0.08 : 0.05), border: `1px solid ${alpha(currentRole.accent, 0.14)}` }}>
                        <CheckCircleOutlineIcon sx={{ color: currentRole.accent, mt: 0.2 }} />
                        <Typography sx={{ lineHeight: 1.7 }}>{item}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        </Container>
      </Box>

      <Box sx={{ py: { xs: 6.5, md: 8.5 }, bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.1 : 0.03) }}>
        <Container maxWidth="lg">
          <Stack spacing={1.6} sx={{ mb: 4 }}>
            <Chip label="Feature Highlights" sx={{ width: 'fit-content', fontWeight: 800 }} />
            <Typography variant="h3" component="h2" fontWeight={900}>
              The current build capability.
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 840, lineHeight: 1.8 }}>
              These are the concrete product strengths visible in the current version of HireHub.
            </Typography>
          </Stack>

          <Grid container spacing={2.5}>
            {featureCards.map((item) => (
              <Grid item xs={12} sm={6} lg={3} key={item.title}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.4,
                    height: '100%',
                    borderRadius: 4,
                    border: surfaceBorder,
                    bgcolor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.85 : 0.96),
                    transition: 'transform 180ms ease, box-shadow 180ms ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      boxShadow: theme.palette.mode === 'dark' ? '0 18px 40px rgba(0,0,0,0.28)' : '0 18px 36px rgba(15, 23, 42, 0.08)'
                    }
                  }}
                >
                  <Box sx={{ display: 'inline-flex', p: 1.1, borderRadius: 3, bgcolor: alpha(theme.palette.primary.main, 0.08), color: 'primary.main', mb: 1.5 }}>
                    {item.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={900} gutterBottom>
                    {item.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {item.text}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box sx={{ py: { xs: 6.5, md: 9 } }}>
        <Container maxWidth="md">
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3.5, md: 4.5 },
              textAlign: 'center',
              borderRadius: 5,
              color: 'common.white',
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, #07111F 0%, #123B5D 100%)'
                : 'linear-gradient(135deg, #0B1E33 0%, #163F64 100%)',
              boxShadow: '0 24px 60px rgba(2, 6, 23, 0.22)'
            }}
          >
            <Typography variant="overline" sx={{ letterSpacing: 2, fontWeight: 900, opacity: 0.88 }}>
              Closing Impact
            </Typography>
            <Typography variant="h4" component="blockquote" fontWeight={900} sx={{ my: 2.2, lineHeight: 1.25 }}>
              HireHub is not just a placement portal. It is a structured system that connects discovery, management, and approval into a single, cohesive flow.
            </Typography>
            <Typography sx={{ maxWidth: 720, mx: 'auto', lineHeight: 1.85, color: alpha('#fff', 0.92) }}>
              The viewer should leave this page understanding one thing: HireHub is the operational center that makes campus placement activity visible, trustworthy, and easy to act on.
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
                '&:hover': { bgcolor: alpha('#fff', 0.92) }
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
