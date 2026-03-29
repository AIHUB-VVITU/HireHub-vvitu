import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { decodeJWT, isTokenExpired } from '../utils/jwtUtils';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
        rollNumber: decoded?.rollNumber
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
      rollNumber: res.user?.rollNumber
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
    <AuthContext.Provider value={{ user, isAuthenticated, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
