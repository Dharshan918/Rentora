import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserProfile } from '../types/auth';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  activeRole: 'RENTER' | 'OWNER' | 'ADMIN';
  setActiveRole: (role: 'RENTER' | 'OWNER' | 'ADMIN') => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string, role?: string) => Promise<void>;
  loginWithOtp: (phone: string, otp: string, fullName?: string, acceptTerms?: boolean) => Promise<void>;
  loginWithGoogle: (credential: string, email?: string, name?: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeRole, setActiveRole] = useState<'RENTER' | 'OWNER' | 'ADMIN'>('RENTER');

  const refreshProfile = async () => {
    try {
      const p = await api.getProfile();
      setProfile(p);
      setUser(p);
      if (p.roles.includes('ROLE_ADMIN')) {
        setActiveRole('ADMIN');
      } else if (p.roles.includes('ROLE_OWNER')) {
        setActiveRole('OWNER');
      } else {
        setActiveRole('RENTER');
      }
    } catch {
      setUser(null);
      setProfile(null);
    }
  };

  useEffect(() => {
    const token = api.getAccessToken();
    if (token) {
      refreshProfile().finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.login({ email, password });
      setUser(res.user);
      await refreshProfile();
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, phone?: string, role?: string) => {
    setIsLoading(true);
    try {
      const res = await api.register({ name, email, password, phone, role });
      setUser(res.user);
      await refreshProfile();
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithOtp = async (phone: string, otp: string, fullName?: string, acceptTerms?: boolean) => {
    setIsLoading(true);
    try {
      const res = await api.verifyOtp({ phone, otp, fullName, acceptTerms });
      setUser(res.user);
      await refreshProfile();
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (credential: string, email?: string, name?: string) => {
    setIsLoading(true);
    try {
      const res = await api.googleAuth({ credential, email, name });
      setUser(res.user);
      await refreshProfile();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    api.logout();
    setUser(null);
    setProfile(null);
    setActiveRole('RENTER');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAuthenticated: !!user,
        isLoading,
        activeRole,
        setActiveRole,
        login,
        register,
        loginWithOtp,
        loginWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
