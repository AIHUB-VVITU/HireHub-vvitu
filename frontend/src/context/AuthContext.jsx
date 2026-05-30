import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { decodeJWT, isTokenExpired } from '../utils/jwtUtils';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const updateUser = (patch) => {
    setUser((current) => {
      const nextUser = { ...(current || {}), ...(patch || {}) };
      sessionStorage.setItem('user_info', JSON.stringify(nextUser));
      return nextUser;
    });
  };

  // ✅ Restore login on refresh with JWT decode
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
      // Clear expired token
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('user_info');
    }
    
    setLoading(false);
  }, []);

  const login = async (email, password, role = 'student') => {
    // ⚠️ FORCE CLEAR OLD SESSION before login
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_info');
    setUser(null);
    
    const res = await authService.login(email, password, role);

    if (!res.access_token) {
      throw new Error('Invalid login response');
    }

    console.log('[AUTH] New token received:', res.access_token.substring(0, 50) + '...');
    console.log('[AUTH] User role from response:', res.user?.role);

    // ✅ STORE TOKEN
    sessionStorage.setItem('access_token', res.access_token);
    
    // ✅ STORE USER INFO
    const userInfo = {
      email: res.user?.email || email,
      firstName: res.user?.firstName,
      lastName: res.user?.lastName,
      name: res.user?.name, // For director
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

    // ✅ UPDATE AUTH STATE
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

  if (loading) return null; // avoid flicker

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
