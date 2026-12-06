import { Psychology as PsychologyIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

const CounselorLogin = () => (
  <RoleAuthShell
    accent="#e07a5f"
    badge="Counselor"
    BadgeIcon={PsychologyIcon}
    title="Counselor sign in"
    subtitle="Use Google. Password login and demo autofill are disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      After Google sign-in you will enter your branch passkey to activate.
    </p>
    <OAuthProviderButtons role="counselor" mode="login" soleCta />
  </RoleAuthShell>
);

export default CounselorLogin;
