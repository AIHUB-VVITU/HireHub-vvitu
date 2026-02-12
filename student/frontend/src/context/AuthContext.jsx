import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Restore login on refresh (using sessionStorage for better security)
  useEffect(() => {
    const token = sessionStorage.getItem('access_token');
    if (token) {
      setUser({ loggedIn: true });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await authService.login(email, password);

    // 🔥 THIS WAS MISSING OR WRONG
    if (!res.access_token) {
      throw new Error('Invalid login response');
    }

    // ✅ STORE TOKEN (sessionStorage is more secure than localStorage)
    sessionStorage.setItem('access_token', res.access_token);

    // ✅ UPDATE AUTH STATE (CRITICAL)
    setUser({ loggedIn: true });

    return { success: true };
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
    setUser(null);
  };

  if (loading) return null; // avoid flicker

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
