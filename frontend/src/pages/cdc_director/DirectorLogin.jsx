import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  AdminPanelSettings as AdminIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';
import { getRoleRedirectPath } from '../../utils/authRedirects';
import toast from 'react-hot-toast';

const DirectorLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleAutofillDemo = () => {
    setEmail('director@vvit.net');
    setPassword('director123');
    toast.success('Demo credentials filled!', { duration: 2000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password, 'cdc_director');
      if (res.success) {
        const onboardingStatus = String(res.user?.onboardingStatus || '').toLowerCase();
        if (
          onboardingStatus === 'pending_passkey_confirmation' ||
          !res.user?.isOnboardingComplete ||
          !res.user?.isActive
        ) {
          toast.success('Please confirm your CDS account first.');
          navigate('/cdc/onboarding', { replace: true });
          return;
        }

        toast.success(`Welcome back, Director ${res.user?.name || ''}!`);
        navigate(getRoleRedirectPath(res.user?.role || 'cdc_director'), { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleAuthShell
      accent="#c4a35a"
      badge="CDS Director"
      BadgeIcon={AdminIcon}
      title="Director sign in"
      subtitle="Approve drives and meetings across the placement pipeline."
      backTo="/"
      backLabel="Back to Home"
    >
      {error ? <p className={styles.error} role="alert">{error}</p> : null}

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="director-email">Email address</label>
          <input
            id="director-email"
            className={styles.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="director@vvit.net"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="director-password">Password</label>
          <div className={styles.inputWrap}>
            <input
              id="director-password"
              className={`${styles.input} ${styles.inputWithToggle}`}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className={styles.eyeBtn}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
            </button>
          </div>
        </div>

        <button type="submit" className={styles.submit} disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in as Director'}
        </button>

        <div className={styles.divider}>or</div>
        <OAuthProviderButtons role="cdc_director" mode="login" />

        <p className={styles.switchLine}>
          Don&apos;t have an account?{' '}
          <RouterLink to="/director/signup">Create director account</RouterLink>
        </p>
      </form>

      <div className={styles.demo}>
        <div className={styles.demoTop}>
          <span className={styles.demoLabel}>Demo credentials</span>
          <button type="button" className={styles.demoFill} onClick={handleAutofillDemo}>
            Autofill
          </button>
        </div>
        <p className={styles.demoCreds}>director@vvit.net · director123</p>
      </div>
    </RoleAuthShell>
  );
};

export default DirectorLogin;
