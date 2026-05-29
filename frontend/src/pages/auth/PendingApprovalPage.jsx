import { useEffect, useState } from 'react';
import { Box, Button, Typography, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

const PendingApprovalPage = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    const fetchStatus = async () => {
      try {
        const res = await authService.getOnboardingStatus();
        if (!mounted) return;
        setStatus(res);

        // Allow this page to show for either login approval or personal-data verification
        const statusKey = String(res?.onboardingStatus || '').toLowerCase();
        if (!['pending_login_approval', 'pending_profile_verification'].includes(statusKey)) {
          sessionStorage.removeItem('access_token');
          sessionStorage.removeItem('user_info');
          navigate('/select-role', { replace: true });
        }
      } catch (err) {
        if (!mounted) return;
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_info');
        navigate('/select-role', { replace: true });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // initial fetch
    fetchStatus();

    // Poll every 10s for status updates
    const interval = setInterval(fetchStatus, 10000);

    return () => { mounted = false; clearInterval(interval); };
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_info');
    navigate('/select-role');
  };

  if (loading) return (
    <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
      <Typography>Checking approval status...</Typography>
    </Box>
  );

  if (!status || !['pending_login_approval', 'pending_profile_verification'].includes(String(status.onboardingStatus || '').toLowerCase())) {
    return null;
  }

  const rejection = status?.lastLoginRejection || status?.lastPersonalDataRejection;

  const isLoginPending = String(status.onboardingStatus || '').toLowerCase() === 'pending_login_approval';
  const isProfilePending = String(status.onboardingStatus || '').toLowerCase() === 'pending_profile_verification';

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, px: 2 }}>
      <Paper sx={{ p: 4, maxWidth: 720 }} elevation={3}>
        <Typography variant="h5" gutterBottom>
          {isLoginPending ? 'Account Pending Approval' : 'Profile Pending Verification'}
        </Typography>

        <Typography sx={{ mb: 2 }}>
          {isLoginPending
            ? 'Your account sign-in is pending counselor approval. You cannot access the app until a counselor approves your login.'
            : 'Your personal data has been submitted to your counselor for verification. You cannot access the app until your counselor verifies your details.'
          }
        </Typography>

        {rejection && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Rejection reason</Typography>
            <Typography color="error">{rejection.rejectionReason || rejection.reason || 'No reason provided'}</Typography>
            <Typography variant="caption" color="text.secondary">Reviewed by: {rejection.rejectedBy || rejection.by} — {new Date(rejection.rejectedAt).toLocaleString()}</Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
          {rejection && (
            <Button
              variant="contained"
              color="secondary"
              onClick={() => {
                // Seed session user info with rejection so ProtectedRoute permits profile access
                try {
                  const stored = JSON.parse(sessionStorage.getItem('user_info') || '{}');
                  stored.lastPersonalDataRejection = rejection;
                  sessionStorage.setItem('user_info', JSON.stringify(stored));
                } catch (err) {
                  // ignore
                }
                navigate('/student/profile');
              }}
            >
              Edit details & Resubmit
            </Button>
          )}

          <Button variant="contained" color="primary" onClick={() => navigate('/select-role')}>Sign in as different user</Button>
          <Button variant="outlined" color="inherit" onClick={handleLogout}>Log out</Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default PendingApprovalPage;
