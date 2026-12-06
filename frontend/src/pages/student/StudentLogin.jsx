import { School as SchoolIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

const StudentLogin = () => (
  <RoleAuthShell
    accent="#0d7377"
    badge="Student Portal"
    BadgeIcon={SchoolIcon}
    title="Student sign in"
    subtitle="Use your VVIT Microsoft account. Password login is disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      New here? The same Microsoft button creates your HireHub account and starts onboarding.
    </p>
    <OAuthProviderButtons role="student" mode="login" soleCta />
  </RoleAuthShell>
);

export default StudentLogin;
