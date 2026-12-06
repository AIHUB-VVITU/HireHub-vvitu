import { AdminPanelSettings as AdminIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

const DirectorSignup = () => (
  <RoleAuthShell
    accent="#c4a35a"
    badge="CDS Director"
    BadgeIcon={AdminIcon}
    title="Join as Director"
    subtitle="Continue with Google. Manual password signup is disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      Same Google button creates your account and opens passkey onboarding.
    </p>
    <OAuthProviderButtons role="cdc_director" mode="signup" soleCta />
  </RoleAuthShell>
);

export default DirectorSignup;
