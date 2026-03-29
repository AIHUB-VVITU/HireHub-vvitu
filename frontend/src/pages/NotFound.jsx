import { Box, Typography, Paper, Button, Container } from '@mui/material';
import { Home, Error as ErrorIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Map role to dashboard path
  const getDashboardPath = () => {
    if (!user) return '/student/dashboard'; // Default for unauthenticated
    
    const rolePathMap = {
      'student': '/student/dashboard',
      'cdc_member': '/cdc/dashboard',
      'cdc_director': '/director/dashboard',
      'hod': '/hod/dashboard',
      'counselor': '/counselor/dashboard',
      'parent': '/parent/dashboard',
      'alumni': '/alumni/dashboard'
    };
    
    return rolePathMap[user.role] || '/student/dashboard';
  };

  return (
    <Container>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh'
        }}
      >
        <Paper sx={{ p: 6, textAlign: 'center', maxWidth: 500 }}>
          <Typography variant="h1" sx={{ fontSize: 120, fontWeight: 700, color: 'primary.main' }}>
            404
          </Typography>
          <ErrorIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            Page Not Found
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            The page you're looking for doesn't exist or has been moved.
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<Home />}
            onClick={() => navigate(getDashboardPath())}
          >
            Back to Dashboard
          </Button>
        </Paper>
      </Box>
    </Container>
  );
};

export default NotFound;
