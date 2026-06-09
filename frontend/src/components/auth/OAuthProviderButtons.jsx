import { Button, Divider, Stack, Typography } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import WindowIcon from '@mui/icons-material/Window';
import { authService } from '../../services/authService';
import { getRoleRedirectPath } from '../../utils/authRedirects';

const OAuthProviderButtons = ({ role, mode = 'login', returnTo }) => {
  const targetPath = returnTo || getRoleRedirectPath(role);
  const showGoogleOption = role !== 'student';
  // Backend policy: counselors and CDC roles must use Google OAuth only.
  // Hide Microsoft option for counselor, cdc_member, and cdc_director.
  const showMicrosoftOption = !['cdc_member', 'cdc_director', 'counselor'].includes(role);

  const handleStart = (provider) => {
    authService.startOAuthFlow(provider, role, mode, targetPath);
  };

  return (
    <Stack spacing={1.5} sx={{ mt: 2 }}>
      <Divider>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
          or continue with
        </Typography>
      </Divider>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        {showGoogleOption && (
          <Button
            fullWidth
            variant="outlined"
            startIcon={<GoogleIcon />}
            onClick={() => handleStart('google')}
            sx={{
              borderColor: '#d1d5db',
              color: 'text.primary',
              bgcolor: '#fff',
              textTransform: 'none',
              '&:hover': {
                borderColor: '#b6bcc6',
                bgcolor: '#f8fafc'
              }
            }}
          >
            Google
          </Button>
        )}

        {showMicrosoftOption && <Button
          fullWidth
          variant="outlined"
          startIcon={<WindowIcon />}
          onClick={() => handleStart('microsoft')}
          sx={{
            borderColor: '#2563eb',
            color: '#2563eb',
            textTransform: 'none',
            '&:hover': {
              borderColor: '#1d4ed8',
              bgcolor: 'rgba(37, 99, 235, 0.06)'
            }
          }}
        >
          Microsoft
        </Button>}
      </Stack>
    </Stack>
  );
};

export default OAuthProviderButtons;