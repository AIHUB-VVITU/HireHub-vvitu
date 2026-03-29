import React, { useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Stack,
  useTheme
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Navbar from '../../../components/layout/Navbar';
import Footer from '../../../components/common/Footer';
import styles from './HomePage.module.css';

const HomePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { user, loading } = useAuth();

  // Redirect logged-in users to dashboard
  useEffect(() => {
    if (!loading && user) {
      const dashboardPath = user.role === 'cdc_member' ? '/cdc/dashboard' : '/student/dashboard';
      navigate(dashboardPath, { replace: true });
    }
  }, [user, loading, navigate]);

  // Show loading state
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Navbar */}
      <Navbar onDrawerToggle={() => {}} onSearchOpen={() => {}} />

      {/* Main Content */}
      <Box sx={{ flex: 1, pt: 8, pb: 6 }}>

        {/* SECTION 1: HERO/INTRO */}
        <Box className={`${styles.heroSection} ${isDark ? styles.dark : styles.light}`}>
          <Container maxWidth="lg">
            <Stack spacing={3} sx={{ textAlign: 'center' }} className={styles.heroContent}>
              <Typography className={styles.heroBadge}>
                Built by AI-HUB @ VVIT
              </Typography>
              <Typography variant="h2" className={styles.heroTitle}>
                HireHub | VVIT
              </Typography>
              <Typography variant="h5" className={styles.heroSubtitle}>
                Precision in Placement. Excellence in Careers.
              </Typography>
              <Typography className={styles.heroLead}>
                One energetic platform for students, parents, counselors, HODs, and CDC teams to move from confusion to confident placements.
              </Typography>
              <Box className={styles.heroMetrics}>
                {[
                  { label: 'Unified Roles', value: '7' },
                  { label: 'Live Tracking', value: '24/7' },
                  { label: 'Placement Focus', value: '100%' }
                ].map((item) => (
                  <Box key={item.label} className={styles.heroMetricCard}>
                    <Typography className={styles.heroMetricValue}>{item.value}</Typography>
                    <Typography className={styles.heroMetricLabel}>{item.label}</Typography>
                  </Box>
                ))}
              </Box>
            </Stack>
          </Container>
        </Box>

        {/* SECTION 2: AI-HUB COMMUNITY */}
        <Box className={`${styles.aihubSection} ${isDark ? styles.dark : styles.light}`}>
          <Container maxWidth="md">
            <Stack spacing={3} sx={{ textAlign: 'center' }}>
              <Box>
                <Typography variant="overline" className={styles.aihubLabel}>
                  Our Community
                </Typography>
              </Box>
              <Typography variant="h4" className={styles.aihubTitle}>
                AI-HUB @ VVIT
              </Typography>
              <Typography className={styles.aihubText}>
                We are the student community of VVIT dedicated to leveraging Artificial Intelligence and technology to solve real-world problems. HireHub is one of our flagship initiatives designed to revolutionize campus placement.
              </Typography>
            </Stack>
          </Container>
        </Box>

        {/* SECTION 3: PLATFORM CONTEXT */}
        <Box className={`${styles.platformSection} ${isDark ? styles.dark : styles.light}`}>
          <Container maxWidth="md">
            <Stack spacing={4} sx={{ textAlign: 'center' }}>
              <Typography variant="h5" className={styles.platformTitle}>
                About This Platform
              </Typography>

              <Box className={`${styles.platformBox} ${isDark ? styles.dark : styles.light}`}>
                <Stack spacing={2}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    <strong>Website:</strong>
                  </Typography>
                  <Typography className={styles.platformURL}>
                    https://hirehub.aihub-vvitu.social/
                  </Typography>

                  <Box sx={{ my: 2, height: '1px', bgcolor: 'divider' }} />

                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 3 }}>
                    <strong>Developed by:</strong>
                  </Typography>
                  <Typography className={styles.platformDeveloper}>
                    AI-HUB @ VVIT
                  </Typography>
                  <Typography className={styles.platformCaption}>
                    A student-led initiative for innovation and excellence
                  </Typography>
                </Stack>
              </Box>
            </Stack>
          </Container>
        </Box>

        {/* SECTION 4: PROBLEM STATEMENT */}
        <Box className={`${styles.problemSection} ${isDark ? styles.dark : styles.light}`}>
          <Container maxWidth="lg">
            <Stack spacing={6}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" className={`${styles.sectionTitle} ${styles.problemTitle} ${isDark ? styles.dark : ''}`}>
                  The Problem
                </Typography>
                <Typography variant="body1" className={styles.sectionSubtitle}>
                  Current challenges in campus placement processes
                </Typography>
              </Box>

              <Grid container spacing={3}>
                {[
                  {
                    icon: '📧',
                    title: 'Scattered Information',
                    desc: 'Job updates scattered across WhatsApp groups and emails'
                  },
                  {
                    icon: '⏱️',
                    title: 'No Real-Time Tracking',
                    desc: 'Students cannot track application status in real-time'
                  },
                  {
                    icon: '👨‍👩‍👧',
                    title: 'Lack of Parent Visibility',
                    desc: 'Parents cannot monitor their child\'s placement progress'
                  },
                  {
                    icon: '📊',
                    title: 'No Data Analytics',
                    desc: 'No structured data available for placement analysis'
                  },
                  {
                    icon: '📄',
                    title: 'Manual Document Handling',
                    desc: 'Resumes and documents managed manually and inefficiently'
                  },
                  {
                    icon: '💬',
                    title: 'Poor Communication',
                    desc: 'Inefficient communication between all stakeholders'
                  }
                ].map((item, idx) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
                    <Box className={`${styles.problemCard} ${isDark ? styles.dark : styles.light}`}>
                      <Stack spacing={2}>
                        <Typography className={styles.problemIcon}>
                          {item.icon}
                        </Typography>
                        <Typography variant="h6" className={styles.problemCardTitle}>
                          {item.title}
                        </Typography>
                        <Typography variant="body2" className={styles.problemCardDesc}>
                          {item.desc}
                        </Typography>
                      </Stack>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </Container>
        </Box>

        {/* SECTION 5: SOLUTION */}
        <Box className={`${styles.solutionSection} ${isDark ? styles.dark : styles.light}`}>
          <Container maxWidth="lg">
            <Stack spacing={6}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" className={`${styles.sectionTitle} ${styles.solutionTitle} ${isDark ? styles.dark : ''}`}>
                  The Solution
                </Typography>
                <Typography variant="body1" className={styles.sectionSubtitle}>
                  HireHub creates a centralized placement ecosystem where all stakeholders can collaborate seamlessly
                </Typography>
              </Box>

              <Grid container spacing={3}>
                {[
                  {
                    icon: '✓',
                    title: 'Real-Time Application Tracking',
                    desc: 'Students apply and track applications instantly with live status updates',
                    role: 'Students'
                  },
                  {
                    icon: '✓',
                    title: 'Parent Monitoring',
                    desc: 'Parents can monitor their child\'s progress and receive notifications',
                    role: 'Parents'
                  },
                  {
                    icon: '✓',
                    title: 'Drive Coordination',
                    desc: 'CDC can effortlessly coordinate placement drives and manage companies',
                    role: 'CDC'
                  },
                  {
                    icon: '✓',
                    title: 'Department Analytics',
                    desc: 'HODs can view comprehensive department-wide placement statistics',
                    role: 'HOD'
                  },
                  {
                    icon: '✓',
                    title: 'Student Guidance',
                    desc: 'Counselors can guide assigned students effectively with structured tracking',
                    role: 'Counselors'
                  },
                  {
                    icon: '✓',
                    title: 'Data-Driven Insights',
                    desc: 'All data is structured, organized, and available for detailed analytics',
                    role: 'Management'
                  }
                ].map((item, idx) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
                    <Box className={`${styles.solutionCard} ${isDark ? styles.dark : styles.light}`}>
                      <Stack spacing={2}>
                        <Box className={styles.solutionIcon}>
                          {item.icon}
                        </Box>
                        <Box>
                          <Typography className={`${styles.solutionRole} ${isDark ? styles.dark : ''}`}>
                            {item.role}
                          </Typography>
                          <Typography variant="h6" className={styles.solutionCardTitle}>
                            {item.title}
                          </Typography>
                        </Box>
                        <Typography variant="body2" className={styles.solutionCardDesc}>
                          {item.desc}
                        </Typography>
                      </Stack>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {/* Key Features Summary */}
              <Box className={`${styles.featuresBox} ${isDark ? styles.dark : styles.light}`}>
                <Typography variant="h6" className={styles.featuresTitle}>
                  Why Choose HireHub?
                </Typography>
                <Grid container spacing={2}>
                  {[
                    '✨ Digital & Organized - Everything in one place',
                    '⚡ Real-Time Updates - Instant notifications for all',
                    '📊 Transparent Process - Full visibility into placements',
                    '🔒 Secure & Reliable - Your data is protected',
                    '📱 Accessible - Use on any device, anytime',
                    '🎯 Comprehensive - For all 7 user roles'
                  ].map((feature, idx) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={idx}>
                      <Typography className={styles.featureItem}>
                        <span>{feature}</span>
                      </Typography>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Stack>
          </Container>
        </Box>

        {/* SECTION 6: CALL TO ACTION */}
        <Box className={`${styles.ctaSection} ${isDark ? styles.dark : styles.light}`}>
          <Container maxWidth="md">
            <Stack spacing={4} sx={{ textAlign: 'center' }}>
              <Typography variant="h4" className={styles.ctaTitle}>
                Ready to Get Started?
              </Typography>
              <Typography variant="body1" className={styles.ctaText}>
                Choose your role and join thousands of students, parents, and educators already using HireHub to streamline their placement journey.
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/select-role')}
                className={styles.ctaButton}
              >
                Get Started Now
              </Button>
            </Stack>
          </Container>
        </Box>

      </Box>

      {/* Footer - Fixed at bottom */}
      <Footer />
    </Box>
  );
};

export default HomePage;
