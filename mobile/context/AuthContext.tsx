import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Backend API URL - use your computer's IP address for physical devices
// Android emulator: http://10.0.2.2:5000/api
// iOS simulator: http://localhost:5000/api
// Physical device: http://YOUR_COMPUTER_IP:5000/api
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000/api';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
}

interface AuthContextType {
  isSignedIn: boolean;
  isLoading: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, phone: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  isSignedIn: false,
  isLoading: true,
  user: null,
  login: async () => {},
  signup: async () => {},
  signOut: async () => {},
});

interface AuthProviderProps {
  children: ReactNode;
}

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

async function storageSetItem(key: string, value: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }

  const isAvailable = await SecureStore.isAvailableAsync();
  if (!isAvailable) {
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

async function storageGetItem(key: string) {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }

  const isAvailable = await SecureStore.isAvailableAsync();
  if (!isAvailable) {
    return null;
  }

  return SecureStore.getItemAsync(key);
}

async function storageDeleteItem(key: string) {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }

  const isAvailable = await SecureStore.isAvailableAsync();
  if (!isAvailable) {
    return;
  }

  await SecureStore.deleteItemAsync(key);
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await storageGetItem(TOKEN_KEY);
      const userData = await storageGetItem(USER_KEY);
      if (token && userData) {
        setIsSignedIn(true);
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      console.log('[v0] Logging in to:', `${API_URL}/auth/login`);
      
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      await storageSetItem(TOKEN_KEY, data.token);
      await storageSetItem(USER_KEY, JSON.stringify(data.user));
      
      setUser(data.user);
      setIsSignedIn(true);
      console.log('[v0] Login successful for:', email);
    } catch (error: any) {
      console.error('[v0] Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (name: string, email: string, phone: string, password: string) => {
    try {
      setIsLoading(true);
      console.log('[v0] Signing up to:', `${API_URL}/auth/signup`);
      
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Signup failed');
      }

      await storageSetItem(TOKEN_KEY, data.token);
      await storageSetItem(USER_KEY, JSON.stringify(data.user));
      
      setUser(data.user);
      setIsSignedIn(true);
      console.log('[v0] Signup successful for:', email);
    } catch (error: any) {
      console.error('[v0] Signup error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await storageDeleteItem(TOKEN_KEY);
      await storageDeleteItem(USER_KEY);
      setIsSignedIn(false);
      setUser(null);
      console.log('[v0] Signed out');
    } catch (error) {
      console.error('[v0] Sign out error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ isSignedIn, isLoading, user, login, signup, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
