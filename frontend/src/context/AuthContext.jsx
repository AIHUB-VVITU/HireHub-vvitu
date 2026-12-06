import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { authService } from '../services/authService';
import { refreshAccessToken } from '../services/apiClient';
import { decodeJWT, isTokenExpired, shouldRefreshToken } from '../utils/jwtUtils';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshBusyRef = useRef(false);

  const updateUser = (patch) => {
    setUser((current) => {
      const nextUser = { ...(current || {}), ...(patch || {}) };
      sessionStorage.setItem('user_info', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  const trySilentRefresh = useCallback(async () => {
    const token = sessionStorage.getItem('access_token');
    if (!token || refreshBusyRef.current) return;

    if (isTokenExpired(token)) {
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('user_info');
      setUser(null);
      return;
    }

    if (!shouldRefreshToken(token)) return;

    refreshBusyRef.current = true;
    try {
      await refreshAccessToken();
    } catch {
      // Keep session until the token actually expires / next API 401
    } finally {
      refreshBusyRef.current = false;
    }
  }, []);

  // Restore login on refresh with JWT decode
  useEffect(() => {
    const token = sessionStorage.getItem('access_token');
    const userInfo = sessionStorage.getItem('user_info');
    
    if (token && !isTokenExpired(token)) {
      const decoded = decodeJWT(token);
      const storedUser = userInfo ? JSON.parse(userInfo) : null;
      
      setUser({
        ...storedUser,
        email: decoded?.email,
        role: decoded?.role || storedUser?.role,
        rollNumber: decoded?.rollNumber,
        profilePicture: storedUser?.profilePicture,
        title: storedUser?.title,
        designation: storedUser?.designation,
        collegeEmail: storedUser?.collegeEmail,
        phone: storedUser?.phone,
        branch: storedUser?.branch,
        counselorId: storedUser?.counselorId,
        counselorEmail: storedUser?.counselorEmail,
        admissionYear: storedUser?.admissionYear,
        passoutYear: storedUser?.passoutYear,
        studentType: storedUser?.studentType,
        onboardingStatus: storedUser?.onboardingStatus,
        isOnboardingComplete: storedUser?.isOnboardingComplete,
        isActive: storedUser?.isActive,
      });
    } else {
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('user_info');
    }
    
    setLoading(false);
  }, []);

  // Silent refresh: poll + on tab focus / visibility (≈1 min before 8h expiry)
  useEffect(() => {
    if (!user) return undefined;

    trySilentRefresh();
    const intervalId = window.setInterval(trySilentRefresh, 30_000);

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        trySilentRefresh();
      }
    };

    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, [user, trySilentRefresh]);

  const login = async (email, password, role = 'student') => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_info');
    setUser(null);
    
    const res = await authService.login(email, password, role);

    if (!res.access_token) {
      throw new Error('Invalid login response');
    }

    sessionStorage.setItem('access_token', res.access_token);
    
    const userInfo = {
      email: res.user?.email || email,
      firstName: res.user?.firstName,
      lastName: res.user?.lastName,
      name: res.user?.name,
      role: res.user?.role || role,
      rollNumber: res.user?.rollNumber,
      profilePicture: res.user?.profilePicture,
      title: res.user?.title,
      designation: res.user?.designation,
      collegeEmail: res.user?.collegeEmail,
      phone: res.user?.phone,
      branch: res.user?.branch,
      counselorId: res.user?.counselorId,
      counselorEmail: res.user?.counselorEmail,
      admissionYear: res.user?.admissionYear,
      passoutYear: res.user?.passoutYear,
      studentType: res.user?.studentType,
      onboardingStatus: res.user?.onboardingStatus,
      isOnboardingComplete: res.user?.isOnboardingComplete,
      isActive: res.user?.isActive,
    };
    
    sessionStorage.setItem('user_info', JSON.stringify(userInfo));
    setUser(userInfo);

    return { success: true, user: userInfo };
  };

  const signup = async (data) => {
    const res = await authService.signup(data);

    if (!res.success) {
      throw new Error(res.message || 'Signup failed');
    }

    return res;
  };

  const logout = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_info');
    setUser(null);
  };

  const isAuthenticated = !!user;

  if (loading) return null;

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
