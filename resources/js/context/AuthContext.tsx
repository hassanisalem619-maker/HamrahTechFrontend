import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiRequestError, authApi, type AuthUser } from '../API';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'unavailable';

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isDevelopmentPreview: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  enterDevelopmentPreview: () => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function hasAdminAccess(user: AuthUser | null): boolean {
  if (!user) return false;

  const assignedRoles = [
    ...(user.role ? [user.role] : []),
    ...(Array.isArray(user.roles) ? user.roles : []),
  ];

  return assignedRoles.some((assignedRole) => {
    const role = assignedRole.trim().toLowerCase().replace(/[\s-]+/g, '_');
    return role === 'admin' || role === 'administrator' || role === 'super_admin';
  });
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [isDevelopmentPreview, setIsDevelopmentPreview] = useState(false);

  const refreshUser = useCallback(async () => {
    setStatus('loading');
    try {
      const currentUser = await authApi.currentUser();
      setUser(currentUser);
      setIsDevelopmentPreview(false);
      setStatus('authenticated');
    } catch (error) {
      setUser(null);
      setIsDevelopmentPreview(false);
      if (error instanceof ApiRequestError && error.status === 401) {
        setStatus('unauthenticated');
      } else {
        setStatus('unavailable');
      }
    }
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV && import.meta.env.VITE_FRONTEND_ONLY === 'true') {
      setStatus('unauthenticated');
      return;
    }

    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    setStatus('loading');
    try {
      const authenticatedUser = await authApi.login(email, password);
      setUser(authenticatedUser);
      setIsDevelopmentPreview(false);
      setStatus('authenticated');
      return authenticatedUser;
    } catch (error) {
      setUser(null);
      setIsDevelopmentPreview(false);
      setStatus(error instanceof ApiRequestError && error.status > 0 && error.status < 500
        ? 'unauthenticated'
        : 'unavailable');
      throw error;
    }
  }, []);

  const enterDevelopmentPreview = useCallback(() => {
    if (!import.meta.env.DEV) {
      throw new Error('Development preview is not available in production.');
    }

    setUser({
      id: 'development-preview',
      name: 'Development preview',
      email: 'local-preview',
      role: 'admin',
    });
    setIsDevelopmentPreview(true);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    if (isDevelopmentPreview) {
      setUser(null);
      setIsDevelopmentPreview(false);
      setStatus('unavailable');
      return;
    }

    try {
      await authApi.logout();
      setUser(null);
      setIsDevelopmentPreview(false);
      setStatus('unauthenticated');
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        setUser(null);
        setIsDevelopmentPreview(false);
        setStatus('unauthenticated');
      }
      throw error;
    }
  }, [isDevelopmentPreview]);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    status,
    isAuthenticated: status === 'authenticated' && user !== null,
    isAdmin: status === 'authenticated' && hasAdminAccess(user),
    isDevelopmentPreview,
    login,
    enterDevelopmentPreview,
    logout,
    refreshUser,
  }), [user, status, isDevelopmentPreview, login, enterDevelopmentPreview, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
