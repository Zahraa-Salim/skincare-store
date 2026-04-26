import React, {
  createContext, useContext, useState,
  useEffect, useCallback, useMemo
} from 'react';
import api from '../api/client';
import {
  loadAuthState, saveAuthState, clearAuthState,
  type AuthUser
} from '../state/auth';

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterPayload) => Promise<void>;
  logout: () => void;
}

export interface RegisterPayload {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  confirm_password: string;
  skin_type?: string;
  newsletter_opt_in?: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,      setUser]      = useState<AuthUser | null>(null);
  const [token,     setToken]     = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const state = loadAuthState();
    if (state.token && state.user) {
      setToken(state.token);
      setUser(state.user);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post('/api/auth/login/', { email, password });
    // data = { access, refresh, user }
    saveAuthState(data.access, data.user);
    setToken(data.access);
    setUser(data.user);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const { data } = await api.post('/api/auth/register/', payload);
    // data = { access, refresh, user }
    saveAuthState(data.access, data.user);
    setToken(data.access);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    clearAuthState();
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  }, []);

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    register,
    logout,
  }), [user, token, isLoading, login, register, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
