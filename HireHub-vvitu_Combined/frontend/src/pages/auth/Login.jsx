import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  MenuItem
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password, role);

      if (res.success) {
        // ✅ Smart redirect based on user role
        const redirectPaths = {
          student: '/student/dashboard',
          cdc_member: '/cdc/dashboard'
        };
        
        const redirectPath = redirectPaths[res.user?.role || role] || '/student/dashboard';
        toast.success(`Welcome back, ${res.user?.firstName || 'User'}!`);
        navigate(redirectPath, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };




  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2
      }}
    >
      <Card
        sx={{
          p: 4,
          maxWidth: 440,
          width: '100%',
          boxShadow: 3
        }}
      >
        {/* Logo and Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            component="img"
            src="/logo.png"
            alt="Hire Hub"
            loading="lazy"
            sx={{ height: 70, mb: 2 }}
          />
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
            Hire Hub | VVIT
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Login Portal
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Role Selector */}
          <TextField
            fullWidth
            select
            label="I am a"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            sx={{ mb: 2 }}
          >
            <MenuItem value="student">🎓 Student</MenuItem>
            <MenuItem value="cdc_member">👔 CDC Member</MenuItem>
          </TextField>

          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            sx={{ mb: 3 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mb: 2 }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link
                component={RouterLink}
                to="/signup"
                sx={{ fontWeight: 600, textDecoration: 'none' }}
              >
                Sign up here
              </Link>
            </Typography>
          </Box>
        </form>

        {/* Demo Credentials Info */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'info.light', borderRadius: 2 }}>
          <Typography variant="caption" color="info.dark" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
            💡 Demo Credentials
          </Typography>
          <Typography variant="caption" display="block" color="info.dark">
            <strong>Student:</strong> student@vvit.net / password123
          </Typography>
          <Typography variant="caption" display="block" color="info.dark">
            <strong>CDC Member:</strong> cdc@vvit.net / password123
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};

export default Login;
