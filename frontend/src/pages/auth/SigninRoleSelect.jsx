import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Grid,
    IconButton,
    Tooltip,
    useTheme,
} from '@mui/material';
import { ArrowBack, Login } from '@mui/icons-material';
import RoleCard from './RoleCard';
import { ROLES_CONFIG, SIGNIN_KEYS } from './roles';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const SigninRoleSelect = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const handleRoleClick = (roleKey) => {
        const role = ROLES_CONFIG[roleKey];
        if (role.action === 'oauth') {
            // Student OAuth
            window.location.href = `${API_URL}/api/auth/student/oauth/login`;
        } else {
            // Navigate to role-specific login page
            navigate(`/auth/${role.slug}`);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                bgcolor: isDark ? '#0A0E1A' : '#F1F5F9',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            {/* Header */}
            <Box sx={{ py: 2, px: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Tooltip title="Back to Home">
                    <IconButton onClick={() => navigate('/')} sx={{ color: 'text.primary' }}>
                        <ArrowBack />
                    </IconButton>
                </Tooltip>
                <Box component="img" src="/logo.png" alt="HireHub" sx={{ height: 40 }} />
            </Box>

            {/* Main Content */}
            <Container
                maxWidth="lg"
                sx={{ flex: 1, py: 4, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
            >
                {/* Title */}
                <Box sx={{ textAlign: 'center', mb: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                        <Login fontSize="large" color="primary" />
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 800,
                                background: isDark
                                    ? 'linear-gradient(135deg, #60A5FA, #34D399)'
                                    : 'linear-gradient(135deg, #1E3A5F, #0056B3)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            Sign In to HireHub
                        </Typography>
                    </Box>
                    <Typography variant="body1" color="text.secondary">
                        Select your role to access your dashboard
                    </Typography>
                </Box>

                {/* Role Cards Grid */}
                <Grid container spacing={3} justifyContent="center">
                    {SIGNIN_KEYS.map((key) => {
                        const role = ROLES_CONFIG[key];
                        return (
                            <Grid item xs={12} sm={6} md={3} key={key}>
                                <RoleCard
                                    role={role}
                                    isDark={isDark}
                                    onClick={() => handleRoleClick(key)}
                                    // Use compact mode for 4-column layout
                                    compact={true}
                                />
                            </Grid>
                        );
                    })}
                </Grid>

                {/* Footer note */}
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 5, textAlign: 'center', display: 'block' }}
                >
                    Staff accounts are created by the admin. Contact your CDC office if you need access.
                </Typography>
            </Container>
        </Box>
    );
};

export default SigninRoleSelect;
