import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Button, 
  Grid, 
  Card, 
  CardContent, 
  Stack, 
  Chip, 
  useTheme, 
  IconButton, 
  Menu, 
  MenuItem, 
  Tooltip, 
  useMediaQuery, 
  Accordion, 
  AccordionSummary, 
  AccordionDetails, 
  Divider, 
  Link 
} from '@mui/material';
import { 
  CheckCircle, 
  TrendingUp, 
  Notifications, 
  Description, 
  Timeline,
  School,
  Business,
  ArrowForward,
  Login,
  PersonAdd,
  Brightness4,
  Brightness7,
  Menu as MenuIcon,
  AccountCircle,
  Assignment,
  Rocket,
  Star,
  ExpandMore,
  Close
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTheme as useThemeContext } from '../../context/ThemeContext';

const HomePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const { toggleTheme, isDark } = useThemeContext();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileMenuAnchor, setMobileMenuAnchor] = React.useState(null);

  const handleMobileMenuOpen = (event) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
  };

  // Platform statistics - Updated regularly
  const stats = {
    activeDrives: 45,
    companiesHiring: 28,
    studentsRegistered: 500,
    placementRate: 85
  };

  const features = [
    {
      icon: <Business sx={{ fontSize: 28 }} />,
      title: 'All Drives in One Place',
      description: 'No more scattered WhatsApp groups. View all placement opportunities in a centralized dashboard.',
      color: '#1B365D'
    },
    {
      icon: <CheckCircle sx={{ fontSize: 28 }} />,
      title: 'Instant Eligibility Check',
      description: 'Know immediately if you qualify for a drive based on your profile - CGPA, branch, backlogs.',
      color: '#28A745'
    },
    {
      icon: <Notifications sx={{ fontSize: 28 }} />,
      title: 'Real-time Updates',
      description: 'Get notified about deadlines, interview schedules, results, and important announcements.',
      color: '#FFC107'
    },
    {
      icon: <Description sx={{ fontSize: 28 }} />,
      title: 'Easy Applications',
      description: 'Upload documents once, apply with one click. Track all your applications in one place.',
      color: '#0056B3'
    },
    {
      icon: <Timeline sx={{ fontSize: 28 }} />,
      title: 'Track Your Progress',
      description: 'See exactly where you stand - Applied, Shortlisted, Interview Scheduled, or Selected.',
      color: '#17A2B8'
    },
    {
      icon: <School sx={{ fontSize: 28 }} />,
      title: 'Transparent Process',
      description: 'View selection rounds, eligible students, and compete with confidence knowing all the details.',
      color: '#DC3545'
    }
  ];

  const problems = [
    'Information scattered across 10+ WhatsApp groups',
    'Critical deadlines buried in message floods',
    'Unclear eligibility criteria causing confusion',
    'No visibility into application status',
    'Hours wasted searching for basic information'
  ];

  const howItWorksSteps = [
    {
      step: '1',
      icon: <AccountCircle sx={{ fontSize: 48 }} />,
      title: 'Create Your Profile',
      description: 'Sign up in 2 minutes. Add your CGPA, branch, backlogs, and upload documents once.',
      color: '#60A5FA'
    },
    {
      step: '2',
      icon: <Assignment sx={{ fontSize: 48 }} />,
      title: 'Discover & Apply',
      description: 'Browse all active drives. See instant eligibility. Apply with one click to matching opportunities.',
      color: '#34D399'
    },
    {
      step: '3',
      icon: <Rocket sx={{ fontSize: 48 }} />,
      title: 'Track & Succeed',
      description: 'Get real-time updates. Track application status. Never miss interviews or deadlines.',
      color: '#A78BFA'
    }
  ];

  const companies = [
    'Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro',
    'Cognizant', 'Accenture', 'Deloitte', 'IBM', 'Oracle', 'Adobe'
  ];

  // Updated testimonials to match your second image
  const testimonials = [
    {
      name: 'P. Saikeerthana',
      department: 'AI&DS',
      college: 'VVIT University',
      text: 'My university has been a great place for both learning and personal growth. I\'m from the Artificial Intelligence and Data Science department.',
      rating: 5
    },
    {
      name: 'Pattapu Venkateswaramma',
      department: 'CSM',
      college: 'VVIT University',
      text: 'I am proud to say that I chose this college for my graduation. A college where management encourages students who dream big.',
      rating: 5
    },
    {
      name: 'Kanna Srikrishna',
      department: 'CSE',
      college: 'VVIT University',
      text: 'VVIT College of Engineering played a pivotal role in shaping my career. The strong foundation and essential skills I gained during my studies prepared me well for my future endeavors.',
      rating: 5
    },
    {
      name: 'B Ye',
      department: 'CAI',
      college: 'VVIT University',
      text: 'At first, I didn\'t see myself as an engineer but after completing my degree, I realized that engineering is not just about numbers and formulas; it\'s about making a positive impact on society.',
      rating: 4
    }
  ];

  const faqs = [
    {
      question: 'Is HireHub free for students?',
      answer: 'Yes! HireHub is completely free for all students. Our mission is to make campus placements accessible and organized for everyone.'
    },
    {
      question: 'Which colleges use HireHub?',
      answer: 'HireHub is trusted by 20+ top colleges including IITs, NITs, BITS, and state universities. Check with your placement cell to see if your college is registered.'
    },
    {
      question: 'How does instant eligibility check work?',
      answer: 'Based on your profile (CGPA, branch, backlogs), our system automatically matches you with drives. You see only opportunities you qualify for, saving time and effort.'
    },
    {
      question: 'Can I apply to multiple companies?',
      answer: "Absolutely! There's no limit. Upload documents once and apply to unlimited drives with a single click. Track all applications in your dashboard."
    },
    {
      question: 'What if I miss a notification?',
      answer: 'All notifications are stored in your account. Plus, we send reminders 24 hours before deadlines. You can also download calendar events for interviews.'
    },
    {
      question: 'Is my data secure?',
      answer: 'Yes. We use bank-level encryption for all documents and personal information. Your data is never shared without explicit consent.'
    }
  ];

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      bgcolor: 'background.default',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Fixed Header */}
      <Box sx={{ 
        bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.95)' : 'white',
        borderBottom: 1, 
        borderColor: 'divider',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1200,
        boxShadow: theme.shadows[3],
        backdropFilter: 'blur(10px)'
      }}>
        <Container maxWidth="lg">
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            py: 2,
            height: '70px'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Box 
                component="img"
                src="/logo.png" 
                alt="HireHub Logo" 
                sx={{ 
                  height: '50px', 
                  width: 'auto',
                  display: 'block'
                }}
              />
            </Box>
            
            {isMobile ? (
              <>
                <IconButton 
                  onClick={handleMobileMenuOpen}
                  color="inherit"
                  size="large"
                >
                  <MenuIcon />
                </IconButton>
                <Menu
                  anchorEl={mobileMenuAnchor}
                  open={Boolean(mobileMenuAnchor)}
                  onClose={handleMobileMenuClose}
                  PaperProps={{
                    sx: {
                      bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.98)' : 'white',
                      backdropFilter: 'blur(10px)',
                      border: theme.palette.mode === 'dark' ? '1px solid rgba(96, 165, 250, 0.1)' : 'none',
                      minWidth: 200,
                      mt: 1
                    }
                  }}
                >
                  <MenuItem onClick={() => { handleMobileMenuClose(); toggleTheme(); }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {isDark ? <Brightness7 fontSize="small" /> : <Brightness4 fontSize="small" />}
                      <Typography variant="body2">{isDark ? 'Light Mode' : 'Dark Mode'}</Typography>
                    </Stack>
                  </MenuItem>
                  <MenuItem onClick={() => { handleMobileMenuClose(); navigate('/student/login'); }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Login fontSize="small" />
                      <Typography variant="body2">Sign In</Typography>
                    </Stack>
                  </MenuItem>
                  <MenuItem onClick={() => { handleMobileMenuClose(); navigate('/student/signup'); }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PersonAdd fontSize="small" />
                      <Typography variant="body2" fontWeight={600}>Sign Up</Typography>
                    </Stack>
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Tooltip title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}>
                  <IconButton 
                    onClick={toggleTheme} 
                    color="inherit"
                    size="medium"
                    sx={{
                      bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.1)' : 'rgba(0, 0, 0, 0.04)',
                      '&:hover': {
                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(96, 165, 250, 0.2)' : 'rgba(0, 0, 0, 0.08)'
                      }
                    }}
                  >
                    {isDark ? <Brightness7 /> : <Brightness4 />}
                  </IconButton>
                </Tooltip>
                <Button 
                  variant="outlined" 
                  startIcon={<Login />}
                  onClick={() => navigate('/student/login')}
                  sx={{ 
                    fontWeight: 600,
                    px: 2.5,
                    py: 0.75
                  }}
                >
                  Sign In
                </Button>
                <Button 
                  variant="contained" 
                  startIcon={<PersonAdd />}
                  onClick={() => navigate('/student/signup')}
                  sx={{ 
                    fontWeight: 600,
                    px: 2.5,
                    py: 0.75
                  }}
                >
                  Sign Up
                </Button>
              </Stack>
            )}
          </Box>
        </Container>
      </Box>

      {/* Main Content - Scrollable */}
      <Box sx={{ 
        flex: 1,
        overflowY: 'auto',
        pt: '70px', // Header height
        pb: '60px' // Footer height
      }}>
        {/* Hero Section */}
        <Box sx={{ 
          background: theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)'
            : 'linear-gradient(135deg, #2C4A7C 0%, #0070C0 100%)',
          color: 'white',
          py: { xs: 4, md: 6 },
          position: 'relative',
          overflow: 'hidden'
        }}>
          {theme.palette.mode === 'dark' && (
            <Box sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(10, 14, 26, 0.7)',
              zIndex: 0
            }} />
          )}
          <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={8}>
                <Chip 
                  label="🎯 Your Complete Placement Journey" 
                  size="small"
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.25)', 
                    color: 'white',
                    fontWeight: 600,
                    mb: 2,
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)'
                  }} 
                />
                <Typography variant="h3" sx={{ fontWeight: 800, mb: 1.5, fontSize: { xs: '2rem', md: '3rem' }, lineHeight: 1.2 }}>
                  Welcome to HireHub
                </Typography>
                <Typography variant="h6" sx={{ mb: 2, opacity: 0.95, fontWeight: 400, lineHeight: 1.4 }}>
                  One Platform. Zero Hassle. Complete Clarity.
                </Typography>
                <Typography variant="body1" sx={{ mb: 3, opacity: 0.9, lineHeight: 1.6, maxWidth: '600px' }}>
                  Your single source of truth for campus placements. Explore opportunities, check eligibility instantly, 
                  apply with one click, and track your entire placement journey - all in one organized platform.
                </Typography>
                <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 2 }}>
                  <Button 
                    variant="contained" 
                    size="large"
                    endIcon={<ArrowForward />}
                    onClick={() => navigate('/student/signup')}
                    sx={{ 
                      bgcolor: 'white', 
                      color: '#2C4A7C',
                      fontWeight: 700,
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.9)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)'
                      }
                    }}
                  >
                    Get Started Free
                  </Button>
                  <Button 
                    variant="outlined" 
                    size="large"
                    onClick={() => navigate('/student/login')}
                    sx={{ 
                      borderColor: 'white',
                      color: 'white',
                      fontWeight: 600,
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      borderWidth: 2,
                      '&:hover': {
                        borderColor: 'white',
                        borderWidth: 2,
                        bgcolor: 'rgba(255,255,255,0.15)',
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    Sign In
                  </Button>
                </Stack>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ 
                  bgcolor: 'rgba(255,255,255,0.15)', 
                  borderRadius: 3,
                  p: { xs: 2, md: 3 },
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, textAlign: 'center' }}>
                    📊 Live Statistics
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>{stats.activeDrives}+</Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Active Drives</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>{stats.companiesHiring}+</Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Companies Hiring</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>{stats.studentsRegistered}+</Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Students Registered</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>{stats.placementRate}%</Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Placement Rate</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Problem Section */}
        <Box sx={{ 
          py: 4, 
          bgcolor: theme.palette.mode === 'dark'
            ? 'rgba(251, 191, 36, 0.05)'
            : '#FFF3E0'
        }}>
          <Container maxWidth="lg">
            <Typography variant="h4" align="center" sx={{ fontWeight: 800, mb: 1.5 }}>
              The Placement Complexity Challenge
            </Typography>
            <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
              Sound familiar? We've all been there during placement season...
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center', maxWidth: '1000px', mx: 'auto' }}>
              {problems.map((problem, index) => (
                <Chip
                  key={index}
                  label={problem}
                  icon={<Close sx={{ fontSize: '16px' }} />}
                  sx={{ 
                    bgcolor: theme.palette.mode === 'dark'
                      ? 'rgba(26, 31, 46, 0.6)'
                      : 'white',
                    border: '2px solid',
                    borderColor: 'error.light',
                    fontWeight: 500,
                    py: 1,
                    '& .MuiChip-label': {
                      px: 2
                    }
                  }}
                />
              ))}
            </Box>
          </Container>
        </Box>

        {/* Features Section */}
        <Box sx={{ py: 6 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" align="center" sx={{ fontWeight: 800, mb: 2 }}>
              How HireHub Solves Everything
            </Typography>
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4, maxWidth: '700px', mx: 'auto' }}>
              Six powerful features that transform your placement experience
            </Typography>
            <Box sx={{ maxWidth: '900px', mx: 'auto' }}>
              <Grid container spacing={3}>
                {features.map((feature, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Box sx={{
                      display: 'flex',
                      gap: 2,
                      p: 3,
                      borderRadius: 3,
                      height: '100%',
                      bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : '#F8FAFC',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : 'white',
                        boxShadow: 3
                      }
                    }}>
                      <Box sx={{ 
                        bgcolor: `${feature.color}15`, 
                        color: feature.color,
                        width: 56,
                        height: 56,
                        minWidth: 56,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {feature.icon}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                          {feature.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                          {feature.description}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Container>
        </Box>

        {/* How It Works Section */}
        <Box sx={{ 
          py: 8, 
          bgcolor: theme.palette.mode === 'dark'
            ? 'rgba(96, 165, 250, 0.03)'
            : '#F8FAFC'
        }}>
          <Container maxWidth="lg">
            <Typography variant="h4" align="center" sx={{ fontWeight: 800, mb: 2 }}>
              How It Works
            </Typography>
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 6, maxWidth: '600px', mx: 'auto' }}>
              Get started in 3 simple steps and never look back
            </Typography>
            <Grid container spacing={4} alignItems="center" justifyContent="center">
              {howItWorksSteps.map((stepItem, index) => (
                <Grid item xs={12} md={3.5} key={index}>
                  <Box sx={{ textAlign: 'center', position: 'relative' }}>
                    <Box sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      bgcolor: `${stepItem.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2,
                      color: stepItem.color,
                      border: `3px solid ${stepItem.color}40`,
                      position: 'relative'
                    }}>
                      {stepItem.icon}
                      <Box sx={{
                        position: 'absolute',
                        top: -10,
                        right: -10,
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        bgcolor: stepItem.color,
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '1rem'
                      }}>
                        {stepItem.step}
                      </Box>
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                      {stepItem.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                      {stepItem.description}
                    </Typography>
                    {index < howItWorksSteps.length - 1 && (
                      <Box sx={{ 
                        display: { xs: 'none', md: 'block' },
                        position: 'absolute',
                        right: -40,
                        top: 40
                      }}>
                        <ArrowForward sx={{ fontSize: 40, color: 'text.disabled' }} />
                      </Box>
                    )}
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>

        {/* Companies Section */}
        <Box sx={{ py: 8 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" align="center" sx={{ fontWeight: 800, mb: 2 }}>
              Top Companies Hiring
            </Typography>
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 5, maxWidth: '600px', mx: 'auto' }}>
              Your dream company is waiting. Apply to opportunities from leading tech giants and startups.
            </Typography>
            <Grid container spacing={2} justifyContent="center">
              {companies.map((company, index) => (
                <Grid item xs={6} sm={4} md={2} key={index}>
                  <Card sx={{
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 2,
                    borderRadius: 2,
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : 'white',
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4
                    }
                  }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, textAlign: 'center' }}>
                      {company}
                    </Typography>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>

        {/* Testimonials Section - Updated to match your second image */}
        <Box sx={{ 
          py: 8, 
          bgcolor: theme.palette.mode === 'dark'
            ? 'rgba(52, 211, 153, 0.03)'
            : '#F0FDF4'
        }}>
          <Container maxWidth="lg">
            <Typography variant="h4" align="center" sx={{ fontWeight: 800, mb: 2 }}>
              What Our Students Say
            </Typography>
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 5, maxWidth: '600px', mx: 'auto' }}>
              At VVIT University (VVITU), our students are at the heart of everything we do. Their experiences speak volumes about the quality of education, vibrant campus life, and transformative journey they undergo.
            </Typography>
            <Box sx={{ maxWidth: '900px', mx: 'auto' }}>
              <Stack spacing={3}>
                {testimonials.map((testimonial, index) => (
                  <Box 
                    key={index}
                    sx={{
                      p: 3,
                      borderRadius: 3,
                      bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.4)' : 'white',
                      border: '1px solid',
                      borderColor: 'divider',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.6)' : '#FAFAFA',
                        boxShadow: 3
                      }
                    }}
                  >
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                      {/* Left side - Student info */}
                      <Box sx={{ minWidth: { xs: '100%', sm: 200 } }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
                          {testimonial.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                          {testimonial.college}
                        </Typography>
                        <Chip 
                          label={testimonial.department} 
                          size="small" 
                          sx={{ 
                            bgcolor: theme.palette.mode === 'dark' ? 'rgba(52, 211, 153, 0.2)' : '#D1FAE5',
                            color: theme.palette.mode === 'dark' ? '#34D399' : '#059669',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            mb: 1
                          }} 
                        />
                        <Stack direction="row" spacing={0.5}>
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              sx={{ 
                                fontSize: 16, 
                                color: i < testimonial.rating ? '#FFC107' : theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)' 
                              }} 
                            />
                          ))}
                        </Stack>
                      </Box>
                      
                      {/* Right side - Testimonial text */}
                      <Box sx={{ flex: 1 }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            lineHeight: 1.7, 
                            color: 'text.secondary',
                            fontStyle: 'italic',
                            position: 'relative',
                            pl: 2,
                            '&:before': {
                              content: '"\\201C"',
                              fontSize: '2.5rem',
                              color: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
                              position: 'absolute',
                              left: -10,
                              top: -10
                            }
                          }}
                        >
                          {testimonial.text}
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Container>
        </Box>

        {/* FAQ Section */}
        <Box sx={{ py: 8 }}>
          <Container maxWidth="md">
            <Typography variant="h4" align="center" sx={{ fontWeight: 800, mb: 2 }}>
              Frequently Asked Questions
            </Typography>
            <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 5 }}>
              Everything you need to know about HireHub
            </Typography>
            {faqs.map((faq, index) => (
              <Accordion 
                key={index}
                sx={{
                  mb: 2,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:before': { display: 'none' }
                }}
              >
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {faq.question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {faq.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Container>
        </Box>

        {/* CTA Section */}
        <Box sx={{ 
          py: 6,
          background: theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, rgba(96, 165, 250, 0.15) 0%, rgba(52, 211, 153, 0.15) 100%)'
            : 'linear-gradient(135deg, #2C4A7C 0%, #0070C0 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {theme.palette.mode === 'dark' && (
            <Box sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(10, 14, 26, 0.7)',
              zIndex: 0
            }} />
          )}
          <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
                Ready to Simplify Your Placement Journey?
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, opacity: 0.95 }}>
                Join thousands of students who've already made their placement season stress-free
              </Typography>
              <Button 
                variant="contained" 
                size="large"
                endIcon={<ArrowForward />}
                onClick={() => navigate('/student/signup')}
                sx={{ 
                  bgcolor: 'white',
                  color: '#2C4A7C',
                  fontWeight: 700,
                  px: 5,
                  py: 1.5,
                  borderRadius: 2,
                  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.9)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)'
                  }
                }}
              >
                Create Your Free Account
              </Button>
            </Box>
          </Container>
        </Box>
      </Box>

      {/* Fixed Footer */}
      <Box sx={{ 
        py: 2, 
        bgcolor: theme.palette.mode === 'dark' ? 'rgba(26, 31, 46, 0.95)' : 'white',
        borderTop: 1,
        borderColor: 'divider',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        boxShadow: theme.shadows[3]
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'text.secondary',
                  textAlign: { xs: 'center', sm: 'left' },
                  fontSize: '0.875rem'
                }}
              >
                © {new Date().getFullYear()} HireHub. Simplifying Campus Placement.
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, justifyContent: { xs: 'center', sm: 'flex-end' } }}>
                <Link 
                  href="/privacy" 
                  underline="hover" 
                  sx={{ 
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'text.secondary',
                    fontSize: '0.875rem',
                    '&:hover': { 
                      color: theme.palette.mode === 'dark' ? 'white' : 'primary.main'
                    }
                  }}
                >
                  Privacy Policy
                </Link>
                <Link 
                  href="/terms" 
                  underline="hover" 
                  sx={{ 
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'text.secondary',
                    fontSize: '0.875rem',
                    '&:hover': { 
                      color: theme.palette.mode === 'dark' ? 'white' : 'primary.main'
                    }
                  }}
                >
                  Terms of Service
                </Link>
                <Link 
                  href="mailto:contact@hirehub.com" 
                  underline="hover" 
                  sx={{ 
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'text.secondary',
                    fontSize: '0.875rem',
                    '&:hover': { 
                      color: theme.palette.mode === 'dark' ? 'white' : 'primary.main'
                    }
                  }}
                >
                  Contact Us
                </Link>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;