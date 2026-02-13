import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, useTheme } from '@mui/material';
import { Construction, ArrowBack, Home } from '@mui/icons-material';

const UnderConstruction = ({ roleName = 'Dashboard' }) => {
    const navigate = useNavigate();
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: isDark ? '#0A0E1A' : '#F8FAFC',
                p: 3,
            }}
        >
            <Box sx={{ textAlign: 'center', maxWidth: 480 }}>
                {/* Animated Icon */}
                <Box
                    sx={{
                        width: 120,
                        height: 120,
                        borderRadius: '50%',
                        bgcolor: isDark ? 'rgba(251, 191, 36, 0.1)' : '#FEF3C7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 4,
                        animation: 'pulse 2s infinite',
                        '@keyframes pulse': {
                            '0%, 100%': { transform: 'scale(1)' },
                            '50%': { transform: 'scale(1.05)' },
                        },
                    }}
                >
                    <Construction sx={{ fontSize: 56, color: '#F59E0B' }} />
                </Box>

                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 800,
                        mb: 1.5,
                        background: isDark
                            ? 'linear-gradient(135deg, #FCD34D, #F59E0B)'
                            : 'linear-gradient(135deg, #D97706, #92400E)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}
                >
                    Under Construction
                </Typography>

                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
                    {roleName}
                </Typography>

                <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.7 }}>
                    We're working hard to build this section. It will be available soon.
                    Thank you for your patience!
                </Typography>

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button
                        variant="contained"
                        startIcon={<Home />}
                        onClick={() => navigate('/')}
                        sx={{
                            px: 3,
                            py: 1,
                            borderRadius: 2,
                            fontWeight: 600,
                            bgcolor: '#F59E0B',
                            '&:hover': { bgcolor: '#D97706' },
                        }}
                    >
                        Go Home
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate(-1)}
                        sx={{ px: 3, py: 1, borderRadius: 2, fontWeight: 600 }}
                    >
                        Go Back
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default UnderConstruction;
