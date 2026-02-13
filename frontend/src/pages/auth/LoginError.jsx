import { useSearchParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Alert, Button, useTheme } from '@mui/material';
import { ErrorOutline, ArrowBack } from '@mui/icons-material';

/**
 * Shown when OAuth login fails (domain mismatch, token error, etc.)
 */
const LoginError = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const theme = useTheme();

    const error = searchParams.get('error') || 'unknown';
    const domain = searchParams.get('domain') || '';

    const errorMessages = {
        invalid_domain: `Only @vvit.net college emails are allowed. Your email domain "${domain}" is not authorized.`,
        no_code: 'No authorization code received from Microsoft.',
        token_exchange_failed: 'Failed to exchange authorization code. Please try again.',
        no_access_token: 'Microsoft did not provide an access token.',
        graph_api_failed: 'Could not retrieve your profile from Microsoft.',
        no_email: 'Could not determine your email address.',
        unknown: 'An unexpected error occurred during login.',
    };

    const message = errorMessages[error] || errorMessages.unknown;

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'background.default',
                p: 3,
            }}
        >
            <Box sx={{ textAlign: 'center', maxWidth: 480 }}>
                <ErrorOutline sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />

                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                    Login Failed
                </Typography>

                <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
                    {message}
                </Alert>

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                    <Button
                        variant="contained"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate('/auth/role-select')}
                    >
                        Try Again
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default LoginError;
