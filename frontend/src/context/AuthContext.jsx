import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { DEV_MODE, devAuthenticate } from '../config/devConfig';

const AuthContext = createContext();

/* ─────────── Role Constants ─────────── */
export const ROLES = {
  STUDENT: 'student',
  CDC_ADMIN: 'cdc_admin',
  CDC_DIRECTOR: 'cdc_director',
  CDC_MEMBER: 'cdc_member',
  CDC: 'cdc',               // legacy compat
  HOD: 'hod',
  CDC_INCHARGE: 'cdc_incharge',
  COUNSELLOR: 'counsellor',
  PARENTS: 'parents',
  OUTREACH: 'outreach',
  ADMIN: 'admin',           // legacy compat
  RECRUITER: 'recruiter',   // legacy compat
};

export const ROLE_LABELS = {
  student: 'Student',
  cdc: 'CDC',
  cdc_admin: 'CDC Admin',
  cdc_director: 'CDC Director',
  cdc_member: 'CDC Member',
  hod: 'HOD',
  cdc_incharge: 'CDC Incharge',
  counsellor: 'Counsellor',
  parents: 'Parents',
  outreach: 'Outreach / Stakeholder',
  admin: 'Admin',
  recruiter: 'Recruiter',
};

export const ROLE_DASHBOARD_PATHS = {
  student: '/student/dashboard',
  cdc: '/cdc/admin',
  cdc_admin: '/cdc/admin',
  cdc_director: '/cdc/director',
  cdc_member: '/cdc/member',
  hod: '/hod',
  cdc_incharge: '/cdc/incharge',
  counsellor: '/counsellor',
  parents: '/parents',
  outreach: '/outreach',
  admin: '/cdc/admin',
  recruiter: '/recruiter/dashboard',
};

/* Staff roles — no signup for these (login only, pre-created accounts) */
export const STAFF_ROLES = new Set([
  'cdc_admin', 'cdc_director', 'cdc_member', 'cdc',
  'hod', 'cdc_incharge', 'counsellor',
  'admin', 'recruiter',
]);

/* ─────────── Auth Provider ─────────── */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore login on refresh
  useEffect(() => {
    const token = sessionStorage.getItem('access_token');
    const userData = sessionStorage.getItem('user_data');

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser({ loggedIn: true, ...parsedUser });
      } catch (err) {
        setUser({ loggedIn: true });
      }
    }
    setLoading(false);
  }, []);

  // POPSTATE PROTECTION — redirect on back-button if session is gone
  useEffect(() => {
    const handlePopState = () => {
      const token = sessionStorage.getItem('access_token');
      if (!token) {
        // Session cleared → force to home page, replacing history entry
        window.history.replaceState(null, '', '/');
        window.location.replace('/');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  /**
   * Staff login — email + password
   * DEV_MODE → uses dummy credentials (no backend needed)
   * Production → calls /api/auth/staff/login as usual
   */
  const staffLogin = async (email, password, requiredRole) => {
    /* ── DEV-MODE: bypass real API ── */
    if (DEV_MODE) {
      const res = devAuthenticate(email, password, requiredRole);

      sessionStorage.setItem('access_token', res.access_token);

      const userData = {
        loggedIn: true,
        email: res.email,
        role: res.role,
        name: res.name,
      };

      sessionStorage.setItem('user_data', JSON.stringify(userData));
      setUser(userData);

      const dashboardPath = ROLE_DASHBOARD_PATHS[res.role] || '/cdc/dashboard';
      return { success: true, user: userData, dashboardPath };
    }

    /* ── PRODUCTION: real API call ── */
    const res = await authService.staffLogin(email, password);

    if (!res.access_token) {
      throw new Error('Invalid login response');
    }

    sessionStorage.setItem('access_token', res.access_token);

    // Role comes from backend/DB — not from frontend
    const dbRole = res.role;
    const userData = {
      loggedIn: true,
      email: res.email || email,
      role: dbRole,
      name: res.name || email,
    };

    sessionStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);

    const dashboardPath = ROLE_DASHBOARD_PATHS[dbRole] || '/cdc/dashboard';

    return { success: true, user: userData, dashboardPath };
  };

  /**
   * Handle OAuth success callback.
   * Called by OAuthSuccess page after Microsoft redirect.
   */
  const handleOAuthSuccess = useCallback((token, userInfo) => {
    sessionStorage.setItem('access_token', token);

    const userData = {
      loggedIn: true,
      email: userInfo.email,
      role: userInfo.role || 'student',
      name: userInfo.name || userInfo.email,
    };

    sessionStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    // Nuclear clear — remove everything auth-related
    sessionStorage.clear();
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
    setUser(null);
  }, []);

  const hasRole = (requiredRoles) => {
    if (!user) return false;
    const rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
    return rolesArray.includes(user.role);
  };

  const isAuthenticated = !!user?.loggedIn;

  if (loading) return null;

  return (
    <AuthContext.Provider
      value={{
        user,
        staffLogin,
        handleOAuthSuccess,
        logout,
        isAuthenticated,
        hasRole,
        role: user?.role,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
