import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Card,
    CardActionArea,
    Button,
    Divider,
    IconButton,
    Tooltip,
    useTheme,
    Chip
} from '@mui/material';
import {
    ArrowBack,
    School,
    BadgeOutlined,
} from '@mui/icons-material';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const RoleSelect = () => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    const handleStudentLogin = () => {
        // Redirect to backend OAuth endpoint — Microsoft will handle it
        window.location.href = `${API_URL}/api/auth/student/oauth/login`;
    };

    const handleStaffLogin = () => {
        navigate('/auth/staff-login');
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
            <Container maxWidth="sm" sx={{ flex: 1, py: 6, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Box sx={{ textAlign: 'center', mb: 5 }}>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 800,
                            mb: 1,
                            background: isDark
                                ? 'linear-gradient(135deg, #60A5FA, #34D399)'
                                : 'linear-gradient(135deg, #1E3A5F, #0056B3)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Welcome to HireHub
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Choose how you'd like to sign in
                    </Typography>
                </Box>

                {/* ═══════ Student Card ═══════ */}
                <Card
                    sx={{
                        mb: 3,
                        borderRadius: 3,
                        border: '2px solid',
                        borderColor: isDark ? 'rgba(52, 211, 153, 0.3)' : '#059669',
                        bgcolor: isDark ? 'rgba(52, 211, 153, 0.06)' : '#F0FDF4',
                        overflow: 'hidden',
                        transition: 'all 0.3s',
                        '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: isDark
                                ? '0 12px 40px rgba(52, 211, 153, 0.2)'
                                : '0 12px 40px rgba(5, 150, 105, 0.15)',
                        },
                    }}
                >
                    <CardActionArea onClick={handleStudentLogin} sx={{ p: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            {/* Icon */}
                            <Box
                                sx={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 4px 20px rgba(5, 150, 105, 0.3)',
                                    flexShrink: 0,
                                }}
                            >
                                <School sx={{ fontSize: 36, color: '#fff' }} />
                            </Box>

                            {/* Content */}
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                                    Student Login
                                </Typography>

                                <Chip
                                    label="Microsoft 365"
                                    size="small"
                                    sx={{
                                        bgcolor: isDark ? 'rgba(52, 211, 153, 0.15)' : '#D1FAE5',
                                        color: isDark ? '#34D399' : '#047857',
                                        fontWeight: 600,
                                        fontSize: '0.7rem',
                                        mb: 1,
                                    }}
                                />

                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                                    Use your <strong>@vvit.net</strong> college email to sign in instantly.
                                    No password needed.
                                </Typography>
                            </Box>
                        </Box>
                    </CardActionArea>
                </Card>

                {/* Divider */}
                <Divider sx={{ my: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ px: 2, fontWeight: 600 }}>
                        OR
                    </Typography>
                </Divider>

                {/* ═══════ Staff Card ═══════ */}
                <Card
                    sx={{
                        mt: 1,
                        borderRadius: 3,
                        border: '2px solid',
                        borderColor: isDark ? 'rgba(96, 165, 250, 0.3)' : '#2563EB',
                        bgcolor: isDark ? 'rgba(96, 165, 250, 0.06)' : '#EFF6FF',
                        overflow: 'hidden',
                        transition: 'all 0.3s',
                        '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: isDark
                                ? '0 12px 40px rgba(96, 165, 250, 0.2)'
                                : '0 12px 40px rgba(37, 99, 235, 0.15)',
                        },
                    }}
                >
                    <CardActionArea onClick={handleStaffLogin} sx={{ p: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            {/* Icon */}
                            <Box
                                sx={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 4px 20px rgba(37, 99, 235, 0.3)',
                                    flexShrink: 0,
                                }}
                            >
                                <BadgeOutlined sx={{ fontSize: 36, color: '#fff' }} />
                            </Box>

                            {/* Content */}
                            <Box sx={{ flex: 1 }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                                    Staff Login
                                </Typography>

                                <Chip
                                    label="Pre-created Account"
                                    size="small"
                                    sx={{
                                        bgcolor: isDark ? 'rgba(96, 165, 250, 0.15)' : '#DBEAFE',
                                        color: isDark ? '#60A5FA' : '#1D4ED8',
                                        fontWeight: 600,
                                        fontSize: '0.7rem',
                                        mb: 1,
                                    }}
                                />

                                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                                    CDC Admin, Director, HOD, Counsellor, and other staff.
                                    Login with your assigned credentials.
                                </Typography>
                            </Box>
                        </Box>
                    </CardActionArea>
                </Card>

                {/* Footer note */}
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 4, textAlign: 'center', display: 'block' }}
                >
                    Staff accounts are created by the admin. Contact your CDC office if you need access.
                </Typography>
            </Container>
        </Box>
    );
};

export default RoleSelect;
