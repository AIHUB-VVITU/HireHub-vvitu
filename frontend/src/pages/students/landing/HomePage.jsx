import React from 'react';
import { Box, Container, Typography, Button, Grid, Paper, useTheme, alpha } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowForward as ArrowForwardIcon, CheckCircleOutline as CheckCircleOutlineIcon } from '@mui/icons-material';
import Navbar from '../../../components/layout/Navbar';
import Footer from '../../../components/common/Footer';

const HomePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const handleGetStarted = () => {
    navigate('/select-role');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />

      {/* Hero Section */}
      <Box
        sx={{
          pt: { xs: 12, md: 16 },
          pb: { xs: 8, md: 12 },
          textAlign: 'center',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.9)} 0%, ${alpha(theme.palette.primary.dark, 0.9)} 100%)`,
          color: 'common.white',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h2" component="h1" fontWeight="bold" gutterBottom>
            Streamline Your Campus Placements
          </Typography>
          <Typography variant="h5" color="inherit" paragraph sx={{ mb: 4 }}>
            A unified platform connecting students, placement officers (CDC), and administration for a transparent and efficient recruitment process.
          </Typography>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            onClick={handleGetStarted}
            sx={{
              bgcolor: 'secondary.main',
              color: 'common.white',
              '&:hover': { bgcolor: 'secondary.dark' },
            }}
          >
            Get Started
          </Button>
        </Container>
      </Box>

      {/* Problems and Solutions Section */}
      <Container sx={{ py: 8 }} maxWidth="lg">
        <Grid container spacing={6} alignItems="center">
          {/* Key Problems */}
          <Grid item xs={12} md={6}>
            <Typography variant="h4" component="h2" fontWeight="bold" gutterBottom>
              The Challenge of Campus Recruitment
            </Typography>
            <Box component="ul" sx={{ pl: 2, listStyle: 'none' }}>
              {([
                'Scattered information about placement drives.',
                'Difficulty in tracking application status.',
                'Lack of a centralized communication channel.',
                'Manual and time-consuming administrative work for CDC.',
              ]).map((text, index) => (
                <Box component="li" key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <CheckCircleOutlineIcon color="error" sx={{ mr: 1.5 }} />
                  <Typography>{text}</Typography>
                </Box>
              ))}
            </Box>
          </Grid>

          {/* Our Solution */}
          <Grid item xs={12} md={6}>
            <Paper elevation={3} sx={{ p: 4, bgcolor: 'primary.light', borderRadius: 2 }}>
              <Typography variant="h4" component="h2" fontWeight="bold" gutterBottom color="primary.contrastText">
                The HireHub Solution
              </Typography>
              <Typography color="primary.contrastText" paragraph>
                HireHub provides a single source of truth for all placement-related activities. We empower students to find opportunities and help the CDC manage the entire process seamlessly.
              </Typography>
              <Button variant="outlined" color="inherit" onClick={handleGetStarted}>
                Explore Features
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Features Section */}
      <Box sx={{ py: 8, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
        <Container maxWidth="lg">
          <Typography variant="h4" component="h2" fontWeight="bold" textAlign="center" gutterBottom sx={{ mb: 6 }}>
            A Platform Built for Success
          </Typography>
          <Grid container spacing={4}>
            {/* For Students */}
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 3, height: '100%', borderRadius: 2 }}>
                <Typography variant="h5" fontWeight="600" gutterBottom>For Students</Typography>
                <Box component="ul" sx={{ pl: 2, listStyle: 'none' }}>
                  {([
                    'View all active placement drives in one place.',
                    'Apply to jobs with a single click.',
                    'Track your application status in real-time.',
                    'Build and maintain your professional profile.',
                  ]).map((text, index) => (
                    <Box component="li" key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <CheckCircleOutlineIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="body1">{text}</Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>
            {/* For CDC */}
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 3, height: '100%', borderRadius: 2 }}>
                <Typography variant="h5" fontWeight="600" gutterBottom>For the Placement Cell (CDC)</Typography>
                <Box component="ul" sx={{ pl: 2, listStyle: 'none' }}>
                  {([
                    'Create and manage placement drives effortlessly.',
                    'Review and shortlist candidates efficiently.',
                    'Communicate updates to all students instantly.',
                    'Generate insightful analytics and reports.',
                  ]).map((text, index) => (
                    <Box component="li" key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <CheckCircleOutlineIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="body1">{text}</Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
};

export default HomePage;
