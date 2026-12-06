import { BusinessCenter as BusinessCenterIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

const CDCSignup = () => (
  <RoleAuthShell
    accent="#2e86ab"
    badge="CDS Member"
    BadgeIcon={BusinessCenterIcon}
    title="Join as CDS Member"
    subtitle="Continue with Google. Manual password signup is disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      Same Google button creates your account and opens passkey onboarding.
    </p>
    <OAuthProviderButtons role="cdc_member" mode="signup" soleCta />
  </RoleAuthShell>
);

export default CDCSignup;
