import { Psychology as PsychologyIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

const CounselorSignup = () => (
  <RoleAuthShell
    accent="#e07a5f"
    badge="Counselor"
    BadgeIcon={PsychologyIcon}
    title="Join as Counselor"
    subtitle="Continue with Google. Manual password signup is disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      Same Google button creates your account and opens branch passkey onboarding.
    </p>
    <OAuthProviderButtons role="counselor" mode="signup" soleCta />
  </RoleAuthShell>
);

export default CounselorSignup;
