import { AdminPanelSettings as AdminIcon } from '@mui/icons-material';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';

const DirectorLogin = () => (
  <RoleAuthShell
    accent="#c4a35a"
    badge="CDS Director"
    BadgeIcon={AdminIcon}
    title="Director sign in"
    subtitle="Use Google. Password login and demo autofill are disabled."
    backTo="/"
    backLabel="Back to Home"
  >
    <p className={styles.switchLine} style={{ marginBottom: '1rem' }}>
      After Google sign-in you will confirm the placement team passkey if needed.
    </p>
    <OAuthProviderButtons role="cdc_director" mode="login" soleCta />
  </RoleAuthShell>
);

export default DirectorLogin;
