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
import { ArrowBack, PersonAdd } from '@mui/icons-material';
import RoleCard from './RoleCard';
import { ROLES_CONFIG, SIGNUP_KEYS } from './roles';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const SignupRoleSelect = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const handleRoleClick = (roleKey) => {
        const role = ROLES_CONFIG[roleKey];

        if (role.action === 'oauth') {
            // Student OAuth
            window.location.href = `${API_URL}/api/auth/student/oauth/login`;
        } else {
            // Navigate to role-specific login/signup page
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
                maxWidth="md"
                sx={{ flex: 1, py: 4, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
            >
                {/* Title */}
                <Box sx={{ textAlign: 'center', mb: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
                        <PersonAdd fontSize="large" color="primary" />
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
                            Create Your Account
                        </Typography>
                    </Box>
                    <Typography variant="body1" color="text.secondary">
                        Choose your role to get started
                    </Typography>
                </Box>

                {/* Role Cards Grid */}
                <Grid container spacing={4} justifyContent="center">
                    {SIGNUP_KEYS.map((key) => {
                        const role = ROLES_CONFIG[key];
                        // Override description with signupDescription if available
                        const displayRole = {
                            ...role,
                            description: role.signupDescription || role.description
                        };

                        return (
                            <Grid item xs={12} sm={6} md={4} key={key}>
                                <RoleCard
                                    role={displayRole}
                                    isDark={isDark}
                                    onClick={() => handleRoleClick(key)}
                                    compact={false}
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
                    Already have an account? Use the Sign In page.
                    Staff accounts are pre-created by the admin.
                </Typography>
            </Container>
        </Box>
    );
};

export default SignupRoleSelect;
