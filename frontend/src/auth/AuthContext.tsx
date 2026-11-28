import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, tokenStore, getErrorMessage } from '../api/client';
import { User, TokenResponse } from '../api/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  rateLimitError: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, role?: string) => Promise<User>;
  logout: () => void;
  clearRateLimitError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);

  const clearRateLimitError = useCallback(() => {
    setRateLimitError(null);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clearToken();
    setToken(null);
    setUser(null);
  }, []);

  // Hydrate user profile with token
  const fetchUserProfile = useCallback(async (jwtToken: string): Promise<User> => {
    const res = await api.get<User>('/api/v1/users/me', {
      headers: { Authorization: `Bearer ${jwtToken}` },
    });
    setUser(res.data);
    return res.data;
  }, []);

  // Initialize session on mount (refresh-safe restoration)
  useEffect(() => {
    tokenStore.registerUnauthorizedHandler(() => {
      logout();
    });

    tokenStore.registerRateLimitHandler((msg: string) => {
      setRateLimitError(msg);
    });

    const existingToken = tokenStore.restoreFromSession();
    if (existingToken) {
      setToken(existingToken);
      fetchUserProfile(existingToken)
        .catch(() => {
          logout();
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [fetchUserProfile, logout]);

  // Login handler
  const login = async (email: string, password: string): Promise<User> => {
    try {
      // FastAPI OAuth2PasswordRequestForm expects form-urlencoded body
      const params = new URLSearchParams();
      params.append('username', email.trim());
      params.append('password', password);

      const res = await api.post<TokenResponse>('/api/v1/auth/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      const accessToken = res.data.access_token;
      tokenStore.setToken(accessToken);
      setToken(accessToken);

      const profile = await fetchUserProfile(accessToken);
      return profile;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  // Register handler
  const register = async (email: string, password: string, _role: string = 'student'): Promise<User> => {
    try {
      await api.post('/api/v1/auth/register', {
        email: email.trim(),
        password,
      });

      // Automatically log in user after registration
      return await login(email, password);
    } catch (err) {
      throw new Error(getErrorMessage(err));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        rateLimitError,
        login,
        register,
        logout,
        clearRateLimitError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
