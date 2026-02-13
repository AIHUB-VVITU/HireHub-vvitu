import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, CircularProgress, Typography, Alert, Button } from '@mui/material';
import { useAuth } from '../../context/AuthContext';

/**
 * OAuth Success callback page.
 * Microsoft OAuth redirects here with token, email, name, role in query params.
 * We store the token and redirect to the student dashboard.
 */
const OAuthSuccess = () => {
    const [searchParams] = useSearchParams();
    const { handleOAuthSuccess } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    useEffect(() => {
        const token = searchParams.get('token');
        const email = searchParams.get('email');
        const name = searchParams.get('name');
        const role = searchParams.get('role') || 'student';

        if (!token) {
            setError('No token received from authentication.');
            return;
        }

        try {
            handleOAuthSuccess(token, { email, name, role });

            // Redirect to student dashboard
            navigate('/student/dashboard', { replace: true });
        } catch (err) {
            setError('Failed to complete authentication.');
        }
    }, [searchParams, handleOAuthSuccess, navigate]);

    if (error) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
                <Box sx={{ textAlign: 'center' }}>
                    <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
                    <Button variant="contained" onClick={() => navigate('/auth/role-select')}>
                        Try Again
                    </Button>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 2 }}>
            <CircularProgress size={48} />
            <Typography variant="h6" color="text.secondary">
                Completing sign-in...
            </Typography>
        </Box>
    );
};

export default OAuthSuccess;
