import { School as SchoolIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

/** OAuth-only — same entry as login (Microsoft). */
const StudentSignup = () => (
  <RoleAuthShell
    accent="#0d7377"
    badge="Student Portal"
    BadgeIcon={SchoolIcon}
    title="Join as Student"
    subtitle="Continue with Microsoft. Manual email and password signup is disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      Your roll number, branch, and year are mapped from your @vvit.net email after sign-in.
    </p>
    <OAuthProviderButtons role="student" mode="signup" soleCta />
  </RoleAuthShell>
);

export default StudentSignup;
