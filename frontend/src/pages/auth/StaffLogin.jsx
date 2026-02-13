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
    Chip,
} from '@mui/material';
import {
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
    ArrowBack,
    BadgeOutlined,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const StaffLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { staffLogin } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await staffLogin(email, password);

            if (res.success) {
                // Redirect based on role from DB
                const dashboardPath = res.dashboardPath || '/cdc/dashboard';
                navigate(dashboardPath, { replace: true });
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
                p: 2,
            }}
        >
            <Card sx={{ p: 4, maxWidth: 440, width: '100%', boxShadow: 3 }}>
                {/* Back Button */}
                <Box sx={{ mb: 2 }}>
                    <IconButton
                        onClick={() => navigate('/auth/role-select')}
                        size="small"
                        sx={{ color: 'text.secondary' }}
                    >
                        <ArrowBack fontSize="small" />
                    </IconButton>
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
                    <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                        Hire Hub | VVIT
                    </Typography>
                    <Chip
                        icon={<BadgeOutlined sx={{ fontSize: 16 }} />}
                        label="Staff Login"
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 600, mt: 1 }}
                    />
                    <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                        Use your assigned credentials. No signup available.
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
                            ),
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
                </form>

                {/* Help text */}
                <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        Need access?
                    </Typography>
                    <Typography variant="caption" display="block" color="text.secondary">
                        Contact the CDC office to get your account created. Staff accounts are
                        pre-created by the Super Admin.
                    </Typography>
                </Box>
            </Card>
        </Box>
    );
};

export default StaffLogin;
