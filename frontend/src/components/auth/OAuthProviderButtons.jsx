import { Button, Stack, Typography } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import WindowIcon from '@mui/icons-material/Window';
import { authService } from '../../services/authService';
import { getRoleRedirectPath } from '../../utils/authRedirects';

/**
 * OAuth CTAs for role auth.
 * Active-role policy: Student = Microsoft only; staff = Google only.
 * When soleCta is true, hide the "or continue with" divider (password form removed).
 */
const OAuthProviderButtons = ({ role, mode = 'login', returnTo, soleCta = false }) => {
  const targetPath = returnTo || getRoleRedirectPath(role);
  const showGoogleOption = role !== 'student';
  const showMicrosoftOption = !['cdc_member', 'cdc_director', 'counselor'].includes(role);

  const handleStart = (provider) => {
    authService.startOAuthFlow(provider, role, mode, targetPath);
  };

  const providerLabel =
    role === 'student' ? 'Continue with Microsoft' : 'Continue with Google';

  return (
    <Stack spacing={1.5} sx={{ mt: soleCta ? 0.5 : 2 }}>
      {!soleCta && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontWeight: 600, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.06 }}
        >
          or continue with
        </Typography>
      )}

      <Stack direction="column" spacing={1.5}>
        {showGoogleOption && (
          <Button
            fullWidth
            variant={soleCta ? 'contained' : 'outlined'}
            size="large"
            startIcon={<GoogleIcon />}
            onClick={() => handleStart('google')}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              py: 1.15,
              ...(soleCta
                ? {
                    bgcolor: '#0d7377',
                    '&:hover': { bgcolor: '#08565a' },
                  }
                : {
                    borderColor: '#d1d5db',
                    color: 'text.primary',
                    bgcolor: '#fff',
                    '&:hover': { borderColor: '#b6bcc6', bgcolor: '#f8fafc' },
                  }),
            }}
          >
            {soleCta ? providerLabel : 'Google'}
          </Button>
        )}

        {showMicrosoftOption && (
          <Button
            fullWidth
            variant={soleCta ? 'contained' : 'outlined'}
            size="large"
            startIcon={<WindowIcon />}
            onClick={() => handleStart('microsoft')}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              py: 1.15,
              ...(soleCta
                ? {
                    bgcolor: '#2563eb',
                    '&:hover': { bgcolor: '#1d4ed8' },
                  }
                : {
                    borderColor: '#2563eb',
                    color: '#2563eb',
                    '&:hover': { borderColor: '#1d4ed8', bgcolor: 'rgba(37, 99, 235, 0.06)' },
                  }),
            }}
          >
            {soleCta ? providerLabel : 'Microsoft'}
          </Button>
        )}
      </Stack>
    </Stack>
  );
};

export default OAuthProviderButtons;
