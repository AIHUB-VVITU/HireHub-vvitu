import { BusinessCenter as BusinessCenterIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

const CDCLogin = () => (
  <RoleAuthShell
    accent="#2e86ab"
    badge="CDS Member"
    BadgeIcon={BusinessCenterIcon}
    title="CDS Member sign in"
    subtitle="Use Google. Password login and demo autofill are disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      After Google sign-in you will confirm the placement team passkey if needed.
    </p>
    <OAuthProviderButtons role="cdc_member" mode="login" soleCta />
  </RoleAuthShell>
);

export default CDCLogin;
