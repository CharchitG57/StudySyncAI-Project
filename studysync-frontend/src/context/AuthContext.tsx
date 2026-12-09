import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authApi } from '../api/client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole, code?: string) => Promise<void>;
  logout: () => void;
  switchRole: (newRole: UserRole) => void;
  loginAsDemo: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('studysync_user');
    return cached ? JSON.parse(cached) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('studysync_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      const storedToken = localStorage.getItem('studysync_token');
      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const me = await authApi.getMe();
        setUser(me);
        localStorage.setItem('studysync_user', JSON.stringify(me));
      } catch (err) {
        console.warn('Could not validate session with backend:', err);
        // If demo user is stored, retain it
        const cached = localStorage.getItem('studysync_user');
        if (cached) {
          setUser(JSON.parse(cached));
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('username', email);
      formData.append('password', password);

      const res = await authApi.login(formData);
      setToken(res.access_token);

      try {
        const me = await authApi.getMe();
        setUser(me);
        localStorage.setItem('studysync_user', JSON.stringify(me));
      } catch {
        // Fallback user if /auth/me isn't returning immediately
        const fallbackUser: User = {
          id: 1,
          name: email.split('@')[0],
          email,
          role: 'STUDENT',
        };
        setUser(fallbackUser);
        localStorage.setItem('studysync_user', JSON.stringify(fallbackUser));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, role: UserRole, code?: string) => {
    setIsLoading(true);
    try {
      await authApi.register({
        name,
        email,
        password,
        role,
        teacher_registration_code: code || null,
      });

      // Automatically log in after registration
      await login(email, password);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    setToken(null);
  };

  const switchRole = (newRole: UserRole) => {
    loginAsDemo(newRole);
  };

  const loginAsDemo = (role: UserRole) => {
    const isTeacher = role === 'TEACHER';
    const demoUser: User = isTeacher
      ? { id: 202, name: 'Dr. Priya Raman', email: 'priya.raman@university.edu', role: 'TEACHER' }
      : { id: 101, name: 'Aarav Sharma', email: 'aarav@university.edu', role: 'STUDENT' };

    const demoToken = isTeacher ? 'demo_token_teacher' : 'demo_token_student';
    setUser(demoUser);
    setToken(demoToken);
    localStorage.setItem('studysync_token', demoToken);
    localStorage.setItem('studysync_user', JSON.stringify(demoUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        switchRole,
        loginAsDemo,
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
