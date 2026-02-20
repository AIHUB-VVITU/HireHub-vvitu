import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  useTheme,
  alpha
} from '@mui/material';
import {
  School as SchoolIcon,
  BusinessCenter as BusinessCenterIcon,
  ArrowForward as ArrowForwardIcon,
  PersonAdd as PersonAddIcon
} from '@mui/icons-material';

const SelectRolePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();

  const roles = [
    {
      id: 'student',
      title: 'Student',
      icon: SchoolIcon,
      description: 'Access placement opportunities and manage your career journey',
      features: [
        'View eligible job drives',
        'Apply to companies',
        'Track application status',
        'Receive real-time notifications',
        'Access placement resources'
      ],
      loginPath: '/student/login',
      signupPath: '/student/signup',
      color: theme.palette.primary.main,
      gradient: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`
    },
    {
      id: 'cdc',
      title: 'CDC Member',
      icon: BusinessCenterIcon,
      description: 'Manage placement drives and coordinate campus recruitment',
      features: [
        'Create and manage job postings',
        'Review student applications',
        'Coordinate with companies',
        'Access analytics & reports',
        'Manage placement calendar'
      ],
      loginPath: '/cdc/login',
      signupPath: '/cdc/signup',
      color: theme.palette.primary.main,
      gradient: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 100%)`
    }
  ];

  const RoleCard = ({ role }) => {
    const Icon = role.icon;
    
    return (
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          border: `2px solid ${alpha(role.color, 0.1)}`,
          '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: `0 12px 40px ${alpha(role.color, 0.3)}`,
            borderColor: role.color
          }
        }}
      >
        {/* Icon Header */}
        <Box
          sx={{
            background: role.gradient,
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 180
          }}
        >
          <Icon
            sx={{
              fontSize: 80,
              color: 'white',
              mb: 2,
              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))'
            }}
          />
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: 'white',
              textAlign: 'center'
            }}
          >
            {role.title}
          </Typography>
        </Box>

        {/* Content */}
        <CardContent sx={{ flexGrow: 1, p: 3 }}>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 3, textAlign: 'center', lineHeight: 1.6 }}
          >
            {role.description}
          </Typography>

          <Typography
            variant="subtitle2"
            sx={{ mb: 1.5, fontWeight: 600, color: role.color }}
          >
            Key Features:
          </Typography>

          <Box component="ul" sx={{ pl: 2, m: 0 }}>
            {role.features.map((feature, index) => (
              <Typography
                key={index}
                component="li"
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1, lineHeight: 1.6 }}
              >
                {feature}
              </Typography>
            ))}
          </Box>
        </CardContent>

        {/* Actions */}
        <CardActions sx={{ p: 3, pt: 0, flexDirection: 'column', gap: 1.5 }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate(role.loginPath)}
            sx={{
              background: role.gradient,
              py: 1.5,
              fontWeight: 600,
              '&:hover': {
                background: role.gradient,
                transform: 'scale(1.02)',
                boxShadow: 3
              }
            }}
          >
            Login
          </Button>
          
          <Button
            fullWidth
            variant="outlined"
            size="large"
            endIcon={<PersonAddIcon />}
            onClick={() => navigate(role.signupPath)}
            sx={{
              borderColor: role.color,
              color: role.color,
              py: 1.5,
              fontWeight: 600,
              '&:hover': {
                borderColor: role.color,
                bgcolor: alpha(role.color, 0.08),
                transform: 'scale(1.02)'
              }
            }}
          >
            Sign Up
          </Button>
        </CardActions>
      </Card>
    );
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: theme.palette.mode === 'dark'
          ? 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)'
          : 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)',
        py: 8,
        px: 2
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Box
            component="img"
            src="/logo.png"
            alt="Hire Hub Logo"
            loading="lazy"
            sx={{
              height: 80,
              mb: 3,
              filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.15))'
            }}
          />
          
          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              mb: 2,
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)'
                : 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: theme.palette.mode === 'dark' 
                ? 'none'
                : '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            Welcome to Hire Hub
          </Typography>
          
          <Typography
            variant="h5"
            color="text.secondary"
            sx={{ fontWeight: 400, mb: 1 }}
          >
            VVIT Placement Portal
          </Typography>
          
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ fontWeight: 500, maxWidth: 600, mx: 'auto' }}
          >
            Choose your portal to continue
          </Typography>
        </Box>

        {/* Role Cards */}
        <Grid container spacing={4} sx={{ maxWidth: 1200, mx: 'auto' }}>
          {roles.map((role) => (
            <Grid item xs={12} md={6} key={role.id}>
              <RoleCard role={role} />
            </Grid>
          ))}
        </Grid>

        {/* Footer Text */}
        <Box sx={{ textAlign: 'center', mt: 6 }}>
          <Typography variant="body2" color="text.secondary">
            Need help? Contact your placement coordinator
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            © 2026 Hire Hub | VVIT. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default SelectRolePage;
