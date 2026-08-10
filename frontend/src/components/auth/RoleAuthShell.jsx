import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconButton, Tooltip } from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
} from '@mui/icons-material';
import { useThemeContext } from '../../context/ThemeContext';
import styles from './RoleAuthShell.module.css';

/**
 * Focused auth stage for role login/signup — intentionally different from
 * the MetaQL split homepage (centered panel + role accent rail, no convergence art).
 */
const RoleAuthShell = ({
  accent = '#0d7377',
  badge,
  BadgeIcon,
  title,
  subtitle,
  backTo = '/',
  backLabel = 'Back to Home',
  children,
}) => {
  const navigate = useNavigate();
  const { mode, toggleTheme } = useThemeContext();

  useEffect(() => {
    document.body.classList.add('auth-page');
    return () => document.body.classList.remove('auth-page');
  }, []);

  return (
    <div className={styles.shell} style={{ '--auth-accent': accent }}>
      <div className={styles.mesh} aria-hidden="true" />

      <div className={styles.stage}>
        <div className={styles.topBar}>
          <button type="button" className={styles.backBtn} onClick={() => navigate(backTo)}>
            <ArrowBackIcon sx={{ fontSize: 18 }} />
            {backLabel}
          </button>
          <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
            <IconButton onClick={toggleTheme} size="small" aria-label="Toggle theme">
              {mode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </div>

        <div className={styles.panel}>
          <div className={styles.brandRow}>
            <img src="/hirehub-logo.png" alt="VVIT HireHub" className={styles.logo} />
            {(badge || BadgeIcon) && (
              <span className={styles.roleBadge}>
                {BadgeIcon ? <BadgeIcon sx={{ fontSize: 15 }} /> : null}
                {badge}
              </span>
            )}
            <h1 className={styles.title}>{title}</h1>
            {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
          </div>

          {children}
        </div>

        <p className={styles.foot}>© {new Date().getFullYear()} HireHub · VVIT</p>
      </div>
    </div>
  );
};

export default RoleAuthShell;
export { styles as roleAuthStyles };
