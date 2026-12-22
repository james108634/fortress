import React, { createContext, useContext, useEffect, useMemo, useCallback, useState } from 'react';
import {
  clearBearTrapSession,
  isBearTrapSessionUnlocked,
  provisionBearTrapWallet,
  unlockBearTrapSession
} from '../beartrap/beartrap-vault.js';

const AuthContext = createContext(null);

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result?.error || 'The request could not be completed.');
  return result;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [beartrapUnlocked, setBeartrapUnlocked] = useState(false);
  const [sessionEvent, setSessionEvent] = useState({ type: 'restored', id: 0, userId: null });

  const nextSessionEvent = useCallback((type, sessionUser) => {
    setSessionEvent((previous) => ({
      type,
      id: previous.id + 1,
      userId: sessionUser?.id || null
    }));
  }, []);

  const refreshSession = useCallback(async () => {
    let sessionUser = null;
    try {
      const result = await apiRequest('/api/me', { headers: {} });
      sessionUser = result.user || null;
      setUser(sessionUser);
      setIsAuthenticated(Boolean(sessionUser));
      const unlocked = sessionUser
        ? await isBearTrapSessionUnlocked(sessionUser.email).catch(() => false)
        : false;
      setBeartrapUnlocked(unlocked);
      nextSessionEvent('restored', sessionUser);
      return sessionUser;
    } catch {
      setUser(null);
      setIsAuthenticated(false);
      setBeartrapUnlocked(false);
      nextSessionEvent('signed-out', null);
      return null;
    } finally {
      setIsLoadingAuth(false);
    }
  }, [nextSessionEvent]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const register = useCallback(async ({ username, email, password }) => {
    setAuthError(null);
    try {
      const result = await apiRequest('/api/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password })
      });

      let beartrapWallet = null;
      let beartrapWalletError = '';
      try {
        beartrapWallet = await provisionBearTrapWallet({ passphrase: password, userKey: email });
      } catch (error) {
        beartrapWalletError = error.message || 'BearTrap local wallet setup failed.';
      }

      return { ...result, beartrapWallet, beartrapWalletError };
    } catch (error) {
      setAuthError({ type: 'register_failed', message: error.message });
      throw error;
    }
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setAuthError(null);
    try {
      const result = await apiRequest('/api/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      const sessionUser = result.user || null;
      let unlocked = false;
      let beartrapUnlockError = '';
      if (sessionUser) {
        try {
          unlocked = await unlockBearTrapSession(password, sessionUser.email);
        } catch (error) {
          beartrapUnlockError = error.message || 'BearTrap wallet remains locked.';
        }
      }
      setUser(sessionUser);
      setIsAuthenticated(Boolean(sessionUser));
      setBeartrapUnlocked(unlocked);
      nextSessionEvent('login', sessionUser);
      return { ...result, beartrapUnlocked: unlocked, beartrapUnlockError };
    } catch (error) {
      setAuthError({ type: 'login_failed', message: error.message });
      throw error;
    }
  }, [nextSessionEvent]);

  const verifyEmail = useCallback(async (token) => {
    const result = await apiRequest('/api/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
    const sessionUser = result.user || null;
    const unlocked = sessionUser
      ? await isBearTrapSessionUnlocked(sessionUser.email).catch(() => false)
      : false;
    setUser(sessionUser);
    setIsAuthenticated(Boolean(sessionUser));
    setBeartrapUnlocked(unlocked);
    nextSessionEvent('activation', sessionUser);
    return result;
  }, [nextSessionEvent]);

  const logout = useCallback(async () => {
    const accountKey = user?.email;
    try {
      await apiRequest('/api/logout', { method: 'POST', body: '{}' });
    } finally {
      try {
        await clearBearTrapSession({ userKey: accountKey });
      } catch {
        // The authenticated UI still resets if local browser storage is unavailable.
      }
      setUser(null);
      setIsAuthenticated(false);
      setBeartrapUnlocked(false);
      setAuthError(null);
      nextSessionEvent('signed-out', null);
    }
  }, [nextSessionEvent, user]);

  const contextValue = useMemo(() => ({
    user,
    isAuthenticated,
    isLoadingAuth,
    isLoadingPublicSettings,
    authError,
    beartrapUnlocked,
    sessionEvent,
    register,
    login,
    verifyEmail,
    refreshSession,
    logout
  }), [
    user,
    isAuthenticated,
    isLoadingAuth,
    isLoadingPublicSettings,
    authError,
    beartrapUnlocked,
    sessionEvent,
    register,
    login,
    verifyEmail,
    refreshSession,
    logout
  ]);

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
