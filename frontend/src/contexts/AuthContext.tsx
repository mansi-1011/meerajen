import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authAPI } from '../lib/api';

type Role = 'CUSTOMER' | 'SELLER' | 'SUPER_ADMIN' | null;

type AuthContextValue = {
  token: string | null;
  role: Role;
  loading: boolean;
  login: (email: string, password: string) => Promise<Role>;
  register: (payload: { email: string; password: string; role?: 'CUSTOMER' | 'SELLER' }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<Role>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setToken(typeof window !== 'undefined' ? localStorage.getItem('token') : null);
    setRole(
      (typeof window !== 'undefined'
        ? localStorage.getItem('role')
        : null) as Role
    );
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await authAPI.login({ email, password });
    if (!data.token) throw new Error(data.message || 'Login failed');
    const r = data.role as Role;
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    setToken(data.token);
    setRole(r);
    return r;
  }, []);

  const register = useCallback(
    async (payload: { email: string; password: string; role?: 'CUSTOMER' | 'SELLER' }) => {
      await authAPI.register(payload);
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
  }, []);

  const value = useMemo(
    () => ({ token, role, loading, login, register, logout }),
    [token, role, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
