import { useEffect, useState } from 'react';
import { AuthContext } from './authContext';
import { apiRequest, clearStoredToken, getStoredToken, setStoredToken } from '../utils/api';

// Manages Admin JWT authentication state across the entire app
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(getStoredToken);
  const [authLoading, setAuthLoading] = useState(Boolean(getStoredToken()));

  // Restore authenticated admin on page refresh via GET /api/auth/me
  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      const savedToken = getStoredToken();
      if (!savedToken) {
        if (isMounted) setAuthLoading(false);
        return;
      }

      try {
        const res = await apiRequest('/auth/me');
        if (isMounted && res?.admin) {
          setAdmin(res.admin);
          setToken(savedToken);
        }
      } catch {
        clearStoredToken();
        if (isMounted) {
          setAdmin(null);
          setToken(null);
        }
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    }

    verifySession();

    // Automatically log out if any API call receives 401 Unauthorized
    function handleUnauthorized() {
      setAdmin(null);
      setToken(null);
    }

    window.addEventListener('learnova:unauthorized', handleUnauthorized);
    return () => {
      isMounted = false;
      window.removeEventListener('learnova:unauthorized', handleUnauthorized);
    };
  }, []);

  // Log in with real email & password via POST /api/auth/login
  async function login(email, password) {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    setStoredToken(res.token);
    setToken(res.token);
    setAdmin(res.admin);
    return res.admin;
  }

  // Clear JWT token and admin state
  function logout() {
    clearStoredToken();
    setToken(null);
    setAdmin(null);
  }

  return (
    <AuthContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: Boolean(admin && token),
        authLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
