import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import OAuthProviderButtons from '../../components/auth/OAuthProviderButtons';
import RoleAuthShell, { roleAuthStyles as styles } from '../../components/auth/RoleAuthShell';
import { getRoleRedirectPath } from '../../utils/authRedirects';
import toast from 'react-hot-toast';

const StudentLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleAutofillDemo = () => {
    setEmail('student@vvit.net');
    setPassword('password123');
    toast.success('Demo credentials filled!', { duration: 2000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await login(email, password, 'student');
      if (res.success) {
        toast.success(`Welcome back, ${res.user?.firstName || 'Student'}!`);
        navigate(getRoleRedirectPath(res.user?.role || 'student'), { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleAuthShell
      accent="#0d7377"
      badge="Student Portal"
      BadgeIcon={SchoolIcon}
      title="Student sign in"
      subtitle="Browse drives, track applications, meetings, and training."
      backTo="/"
      backLabel="Back to Home"
    >
      {error ? <p className={styles.error} role="alert">{error}</p> : null}

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="student-email">Email address</label>
          <input
            id="student-email"
            className={styles.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="student@vvit.net"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="student-password">Password</label>
          <div className={styles.inputWrap}>
            <input
              id="student-password"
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
          {loading ? 'Signing in…' : 'Sign in as Student'}
        </button>

        <div className={styles.divider}>or</div>
        <OAuthProviderButtons role="student" mode="login" />

        <p className={styles.switchLine}>
          Don&apos;t have an account?{' '}
          <RouterLink to="/student/signup">Create student account</RouterLink>
        </p>
      </form>

      <div className={styles.demo}>
        <div className={styles.demoTop}>
          <span className={styles.demoLabel}>Demo credentials</span>
          <button type="button" className={styles.demoFill} onClick={handleAutofillDemo}>
            Autofill
          </button>
        </div>
        <p className={styles.demoCreds}>
          student@vvit.net · password123
        </p>
      </div>
    </RoleAuthShell>
  );
};

export default StudentLogin;
