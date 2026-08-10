import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  BusinessCenter as BusinessCenterIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';
import { getRoleRedirectPath } from '../../utils/authRedirects';
import toast from 'react-hot-toast';

const CDCLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleAutofillDemo = () => {
    setEmail('cdc@vvit.net');
    setPassword('password123');
    toast.success('Demo credentials filled!', { duration: 2000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password, 'cdc_member');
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

        toast.success(`Welcome back, ${res.user?.firstName || 'CDS Member'}!`);
        navigate(getRoleRedirectPath(res.user?.role || 'cdc_member'), { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleAuthShell
      accent="#2e86ab"
      badge="CDS Member"
      BadgeIcon={BusinessCenterIcon}
      title="CDS Member sign in"
      subtitle="Manage drives, meetings, and training for campus placements."
      backTo="/"
      backLabel="Back to Home"
    >
      {error ? <p className={styles.error} role="alert">{error}</p> : null}

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="cdc-email">Email address</label>
          <input
            id="cdc-email"
            className={styles.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="cdc@vvit.net"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="cdc-password">Password</label>
          <div className={styles.inputWrap}>
            <input
              id="cdc-password"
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
          {loading ? 'Signing in…' : 'Sign in as CDS Member'}
        </button>

        <div className={styles.divider}>or</div>
        <OAuthProviderButtons role="cdc_member" mode="login" />

        <p className={styles.switchLine}>
          Don&apos;t have an account?{' '}
          <RouterLink to="/cdc/signup">Create CDS account</RouterLink>
        </p>
      </form>

      <div className={styles.demo}>
        <div className={styles.demoTop}>
          <span className={styles.demoLabel}>Demo credentials</span>
          <button type="button" className={styles.demoFill} onClick={handleAutofillDemo}>
            Autofill
          </button>
        </div>
        <p className={styles.demoCreds}>cdc@vvit.net · password123</p>
      </div>
    </RoleAuthShell>
  );
};

export default CDCLogin;
