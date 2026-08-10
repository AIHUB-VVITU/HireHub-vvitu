import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Psychology as PsychologyIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';
import { getRoleRedirectPath } from '../../utils/authRedirects';
import toast from 'react-hot-toast';

const CounselorLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleAutofillDemo = () => {
    setEmail('counselor@vvit.net');
    setPassword('password123');
    toast.success('Demo credentials filled!', { duration: 2000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password, 'counselor');
      if (res.success) {
        toast.success(`Welcome back, ${res.user?.name || 'Counselor'}!`);
        navigate(getRoleRedirectPath(res.user?.role || 'counselor'), { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleAuthShell
      accent="#e07a5f"
      badge="Counselor"
      BadgeIcon={PsychologyIcon}
      title="Counselor sign in"
      subtitle="Guide counselees, meetings, training, and application reviews."
      backTo="/"
      backLabel="Back to Home"
    >
      {error ? <p className={styles.error} role="alert">{error}</p> : null}

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="counselor-email">Email address</label>
          <input
            id="counselor-email"
            className={styles.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="counselor@vvit.net"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="counselor-password">Password</label>
          <div className={styles.inputWrap}>
            <input
              id="counselor-password"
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
          {loading ? 'Signing in…' : 'Sign in as Counselor'}
        </button>

        <div className={styles.divider}>or</div>
        <OAuthProviderButtons role="counselor" mode="login" />

        <p className={styles.switchLine}>
          Don&apos;t have an account?{' '}
          <RouterLink to="/counselor/signup">Create counselor account</RouterLink>
        </p>
      </form>

      <div className={styles.demo}>
        <div className={styles.demoTop}>
          <span className={styles.demoLabel}>Demo credentials</span>
          <button type="button" className={styles.demoFill} onClick={handleAutofillDemo}>
            Autofill
          </button>
        </div>
        <p className={styles.demoCreds}>counselor@vvit.net · password123</p>
      </div>
    </RoleAuthShell>
  );
};

export default CounselorLogin;
