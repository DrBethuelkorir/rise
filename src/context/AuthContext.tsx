import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import ApiService from '../service/ApiService';
import type { User } from '../types';

type AuthContextValue = {
  user: User | null;
  token: string | null;
  role: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; phoneNumber: number; password: string; role?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const readStoredUser = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  const storedUser = window.localStorage.getItem('user');
  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser) as User;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(readStoredUser);
  const [token, setToken] = useState<string | null>(
    typeof window !== 'undefined' ? window.localStorage.getItem('token') : null,
  );
  const [role, setRole] = useState<string | null>(
    typeof window !== 'undefined' ? window.localStorage.getItem('role') : null,
  );

  const normalizeUser = (rawUser: any): User | null => {
    if (!rawUser) {
      return null;
    }

    const phoneNumber = rawUser.phoneNumber ?? (rawUser.phone ? Number(rawUser.phone) : undefined);
    const phone = rawUser.phone ?? (phoneNumber !== undefined ? String(phoneNumber) : undefined);

    return {
      ...rawUser,
      phone,
      phoneNumber,
    };
  };

  const normalizeRole = (rawRole: unknown): string | null => {
    if (rawRole == null) {
      return null;
    }

    const normalized = String(rawRole).trim().toUpperCase();
    return normalized.startsWith('ROLE_') ? normalized.replace(/^ROLE_/, '') : normalized;
  };

  const refreshUser = async () => {
    if (!token) {
      return;
    }

    try {
      const profile = await ApiService.getUserProfile();
      const nextUser = normalizeUser(profile?.user || profile || null);
      setUser(nextUser);
      if (typeof window !== 'undefined' && nextUser) {
        window.localStorage.setItem('user', JSON.stringify(nextUser));
      }
    } catch {
      setUser((currentUser) => currentUser);
    }
  };

  useEffect(() => {
    if (token) {
      void refreshUser();
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    const response = await ApiService.loginUser({ email, password });
    const authToken = response?.token || response?.jwt || response?.accessToken || null;
    const rawRole = response?.role || response?.user?.role || response?.data?.role || response?.data?.user?.role || response?.data?.roles?.[0] || response?.roles?.[0] || null;
    const nextRole = normalizeRole(rawRole);
    const nextUser = response?.user || response?.data?.user || response?.data || null;

    if (authToken) {
      window.localStorage.setItem('token', authToken);
      setToken(authToken);
    }

    if (nextRole) {
      window.localStorage.setItem('role', nextRole);
      setRole(nextRole);
    }

    const normalizedUser = normalizeUser(nextUser);
    if (normalizedUser) {
      window.localStorage.setItem('user', JSON.stringify(normalizedUser));
      setUser(normalizedUser);
    } else {
      await refreshUser();
    }
  };

  const register = async (payload: { name: string; email: string; phoneNumber: number; password: string; role?: string }) => {
    await ApiService.registerUser(payload);
  };

  const logout = () => {
    ApiService.logoutUser();
    setUser(null);
    setToken(null);
    setRole(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      role,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, role],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
