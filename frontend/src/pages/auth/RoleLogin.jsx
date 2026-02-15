import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Card,
    TextField,
    Button,
    Typography,
    Alert,
    InputAdornment,
    IconButton,
    Chip,
    useTheme,
    alpha,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    ArrowBack,
    BugReport,
} from '@mui/icons-material';
import { useAuth, ROLE_DASHBOARD_PATHS } from '../../context/AuthContext';
import { DEV_MODE, DEV_PASSWORD } from '../../config/devConfig';

/* ══════════════════════════════════════════════════
   SLUG → ROLE MAPPING
   ══════════════════════════════════════════════════ */

const SLUG_MAP = {
    student: { roleKey: 'student', label: 'Student', email: 'student@vvitu.edu' },
    'cdc-admin': { roleKey: 'cdc_admin', label: 'CDC Admin', email: 'admin@vvitu.edu' },
    'cdc-director': { roleKey: 'cdc_director', label: 'CDC Director', email: 'director@vvitu.edu' },
    'cdc-member': { roleKey: 'cdc_member', label: 'CDC Member', email: 'cdc@vvitu.edu' },
    hod: { roleKey: 'hod', label: 'HOD', email: 'hod@vvitu.edu' },
    counsellor: { roleKey: 'counsellor', label: 'Counsellor', email: 'counsellor@vvitu.edu' },
    parent: { roleKey: 'parents', label: 'Parent', email: 'parent@vvitu.edu' },
    outreach: { roleKey: 'outreach', label: 'Outreach / Stakeholder', email: 'outreach@vvitu.edu' },
    'cdc-incharge': { roleKey: 'cdc_incharge', label: 'CDC Incharge', email: 'incharge@vvitu.edu' },
};

/* ══════════════════════════════════════════════════
   ROLE LOGIN COMPONENT
   ══════════════════════════════════════════════════ */

const RoleLogin = () => {
    const { roleSlug } = useParams();
    const navigate = useNavigate();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const { staffLogin, logout, isAuthenticated } = useAuth();

    // Auto-logout if user arrives at login page while already authenticated
    useEffect(() => {
        // Clear any existing session so user can log in fresh
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_data');
        if (isAuthenticated) {
            logout();
        }
    }, [roleSlug]); // eslint-disable-line react-hooks/exhaustive-deps

    const config = SLUG_MAP[roleSlug];

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Invalid slug → redirect
    if (!config) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography variant="h5">Invalid role. <Button onClick={() => navigate('/auth/signin-role-select')}>Go back</Button></Typography>
            </Box>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await staffLogin(email, password, config.roleKey);

            if (res.success) {
                const dashboardPath = ROLE_DASHBOARD_PATHS[config.roleKey] || '/student/dashboard';
                navigate(dashboardPath, { replace: true });
            }
        } catch (err) {
            setError(err.message || 'Invalid credentials for this role');
        } finally {
            setLoading(false);
        }
    };

    const handleQuickFill = () => {
        setEmail(config.email);
        setPassword(DEV_PASSWORD);
        setError('');
    };

    const accentColor = isDark ? '#60A5FA' : '#1E3A5F';

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: isDark ? '#0A0E1A' : '#F1F5F9',
                p: 2,
            }}
        >
            <Card
                sx={{
                    p: 4,
                    maxWidth: 460,
                    width: '100%',
                    borderRadius: 3,
                    boxShadow: isDark
                        ? '0 8px 32px rgba(0,0,0,0.4)'
                        : '0 8px 32px rgba(0,0,0,0.08)',
                }}
            >
                {/* Back Button */}
                <Box sx={{ mb: 2 }}>
                    <IconButton
                        onClick={() => navigate('/auth/signin-role-select')}
                        size="small"
                        sx={{ color: 'text.secondary' }}
                    >
                        <ArrowBack fontSize="small" />
                    </IconButton>
                </Box>

                {/* Header */}
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Box
                        component="img"
                        src="/logo.png"
                        alt="HireHub"
                        loading="lazy"
                        sx={{ height: 60, mb: 2 }}
                    />
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 800,
                            mb: 0.5,
                            background: isDark
                                ? 'linear-gradient(135deg, #60A5FA, #34D399)'
                                : 'linear-gradient(135deg, #1E3A5F, #0056B3)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        {config.label} Login
                    </Typography>
                    <Chip
                        label={config.label}
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 600, mt: 1 }}
                    />
                </Box>

                {/* Dev Mode Credentials Note */}
                {DEV_MODE && (
                    <Alert
                        severity="info"
                        icon={<BugReport />}
                        action={
                            <Button
                                size="small"
                                color="inherit"
                                onClick={handleQuickFill}
                                sx={{ fontWeight: 600, textTransform: 'none' }}
                            >
                                Auto-fill
                            </Button>
                        }
                        sx={{
                            mb: 3,
                            borderRadius: 2,
                            '& .MuiAlert-message': { width: '100%' },
                        }}
                    >
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                            Test Credentials
                        </Typography>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace', display: 'block' }}>
                            Email: {config.email}
                        </Typography>
                        <Typography variant="caption" sx={{ fontFamily: 'monospace', display: 'block' }}>
                            Password: {DEV_PASSWORD}
                        </Typography>
                    </Alert>
                )}

                {/* Error */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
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
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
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
                        sx={{
                            py: 1.5,
                            borderRadius: 2,
                            fontWeight: 700,
                            textTransform: 'none',
                            fontSize: '1rem',
                        }}
                    >
                        {loading ? 'Signing in…' : `Sign In as ${config.label}`}
                    </Button>
                </form>

                {/* Footer */}
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', textAlign: 'center', mt: 3 }}
                >
                    Only {config.label} credentials are accepted on this page.
                </Typography>
            </Card>
        </Box>
    );
};

export default RoleLogin;
