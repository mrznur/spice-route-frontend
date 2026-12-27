
'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import api, { refreshSession } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import type { User, AuthResponse } from '@/types';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (data: AuthResponse) => void;
  updateUser: (updates: Partial<User>) => void;
  logout: () => Promise<void>;
  isOwner: boolean;
  isManager: boolean;
  isSuperAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  hasRefreshCookie,
}: {
  children: React.ReactNode;
  hasRefreshCookie: boolean;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // A first-time public visitor has no HttpOnly refresh cookie, so there
    // is no session to restore and no reason to call the auth API.
    if (!hasRefreshCookie) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function restoreSession() {
      try {
        const response = await refreshSession<User>();

        if (!cancelled && response.status !== 204) {
          setUser(response.data);

          try {
            localStorage.setItem('user', JSON.stringify(response.data));
          } catch {
            // Session still works if local storage is unavailable.
          }
        } else if (!cancelled) {
          setUser(null);

          try {
            localStorage.removeItem('user');
          } catch {
            // Ignore storage errors.
          }
        }
      } catch {
        if (!cancelled) {
          setUser(null);

          try {
            localStorage.removeItem('user');
          } catch {
            // Ignore storage errors.
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [hasRefreshCookie]);

  const login = useCallback((data: AuthResponse) => {
    // Prevent data from a previous user remaining in the cache.
    queryClient.clear();

    setUser(data);

    try {
      localStorage.setItem('user', JSON.stringify(data));
    } catch {
      // Authentication uses HttpOnly cookies, not local storage.
    }
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...updates };
      try {
        localStorage.setItem('user', JSON.stringify(next));
      } catch {
        // The in-memory session remains updated if storage is unavailable.
      }
      return next;
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Clear local state even if the logout request fails.
    } finally {
      // Remove all cached queries and mutations on logout.
      queryClient.clear();

      setUser(null);

      try {
        localStorage.removeItem('user');
      } catch {
        // Ignore storage errors.
      }
    }
  }, []);

  const value: AuthContextValue = {
    user,
    isLoading,
    login,
    updateUser,
    logout,
    isOwner: user?.role === 'OWNER',
    isManager: user?.role === 'MANAGER',
    isSuperAdmin: user?.role === 'SUPER_ADMIN',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return ctx;
}
