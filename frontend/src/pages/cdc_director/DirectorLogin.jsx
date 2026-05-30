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
  Chip
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  AdminPanelSettings as AdminIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import { getRoleRedirectPath } from '../../utils/authRedirects';
import toast from 'react-hot-toast';

const DirectorLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleAutofillDemo = () => {
    setEmail('director@vvit.net');
    setPassword('director123');
    toast.success('Demo credentials filled!', { duration: 2000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password, 'cdc_director');

      if (res.success) {
        const onboardingStatus = String(res.user?.onboardingStatus || '').toLowerCase();
        if (onboardingStatus === 'pending_passkey_confirmation' || !res.user?.isOnboardingComplete || !res.user?.isActive) {
          toast.success('Please confirm your CDC account first.');
          navigate('/cdc/onboarding', { replace: true });
          return;
        }

        toast.success(`Welcome back, Director ${res.user?.name || ''}!`);
        navigate(getRoleRedirectPath(res.user?.role || 'cdc_director'), { replace: true });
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
        {/* Back Button */}
        <Box sx={{ mb: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/select-role')}
            size="small"
            sx={{ color: 'text.secondary' }}
          >
            Back to Role Selection
          </Button>
        </Box>

        {/* Logo and Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            component="img"
            src="/logo.png"
            alt="Hire Hub"
            loading="lazy"
            sx={{ height: 70, mb: 2 }}
          />
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            CDS Director Login
          </Typography>
          <Chip
            icon={<AdminIcon />}
            label="Director Portal"
            color="error"
            size="small"
          />
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="director@vvit.net"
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
            color="error"
            sx={{ mb: 2 }}
          >
            {loading ? 'Logging in...' : 'Login as Director'}
          </Button>

          <OAuthProviderButtons role="cdc_director" mode="login" />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link
                component={RouterLink}
                to="/director/signup"
                sx={{ fontWeight: 600, textDecoration: 'none' }}
              >
                Sign up here
              </Link>
            </Typography>
          </Box>
        </form>

        {/* Demo Credentials Info */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'error.light', borderRadius: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'error.dark' }}>
              💡 Demo Credentials
            </Typography>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={handleAutofillDemo}
              sx={{ 
                fontSize: '0.7rem', 
                py: 0.5, 
                px: 1.5,
                borderRadius: 1,
                textTransform: 'none'
              }}
            >
              Autofill
            </Button>
          </Box>
          <Typography variant="caption" display="block" sx={{ color: 'error.dark' }}>
            Email: director@vvit.net
          </Typography>
          <Typography variant="caption" display="block" sx={{ color: 'error.dark' }}>
            Password: director123
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};

export default DirectorLogin;
