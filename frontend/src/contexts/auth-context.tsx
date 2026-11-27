import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import { api } from '@/services/api';

interface User {
  id: string;

  name: string;

  email: string;

  role: string;
}

interface AuthContextData {
  user: User | null;

  signOut: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext =
  createContext(
    {} as AuthContextData,
  );

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<User | null>(null);

  useEffect(() => {
    console.log(
      'USER ALTEROU:',
      user,
    );
  }, [user]);

  async function loadUser() {
    try {
      const response =
        await api.get('/auth/me');
      console.log(
        'AUTH ME:',
        response.data,
      );

      setUser(response.data);
      console.log('resposta do load user aqui <><><><>',response.data)
    } catch (error) {
      console.error(error);
    }
  }

  function signOut() {
    localStorage.removeItem(
      'token',
    );

    setUser(null);
  }

  useEffect(() => {
    const token =
      localStorage.getItem('token');

    if (token) {
      loadUser();
    }
  }, []);
  console.log('user context:', user);
  return (
    <AuthContext.Provider
      value={{
        user,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}