import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import { api, ApiClientError } from '../services/api';
import { useIdleTimeout } from '../hooks/useIdleTimeout';

interface AuthState {
  user: User | null;
  loading: boolean;
}

type AuthAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_LOADING'; payload: boolean };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, captchaToken: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function IdleGuard() {
  useIdleTimeout();
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, { user: null, loading: true });
  const navigate = useNavigate();

  useEffect(() => {
    api.get<User>('/api/auth/me')
      .then(user => dispatch({ type: 'SET_USER', payload: user }))
      .catch(() => dispatch({ type: 'SET_USER', payload: null }));
  }, []);

  useEffect(() => {
    function handleSessionExpired() {
      dispatch({ type: 'SET_USER', payload: null });
      navigate('/');
    }
    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => window.removeEventListener('auth:session-expired', handleSessionExpired);
  }, [navigate]);

  async function login(email: string, password: string): Promise<User> {
    const user = await api.post<User>('/api/auth/login', { email, password });
    dispatch({ type: 'SET_USER', payload: user });
    return user;
  }

  async function register(name: string, email: string, password: string, captchaToken: string): Promise<User> {
    const user = await api.post<User>('/api/auth/register', { name, email, password, captchaToken });
    dispatch({ type: 'SET_USER', payload: user });
    return user;
  }

  async function logout(): Promise<void> {
    await api.post<void>('/api/auth/logout', {});
    dispatch({ type: 'SET_USER', payload: null });
  }

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {state.user && <IdleGuard />}
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
