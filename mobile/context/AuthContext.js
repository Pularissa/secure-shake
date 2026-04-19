import React, { createContext, useState, useEffect } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

  const tokenStorage = {
    get: async (key) => {
      if (Platform.OS === 'web') {
        try {
          return localStorage.getItem(key);
        } catch {
          return null;
        }
      }
      return SecureStore.getItemAsync(key);
    },
    set: async (key, value) => {
      if (Platform.OS === 'web') {
        try {
          localStorage.setItem(key, value);
          return;
        } catch {
          return;
        }
      }
      return SecureStore.setItemAsync(key, value);
    },
    del: async (key) => {
      if (Platform.OS === 'web') {
        try {
          localStorage.removeItem(key);
          return;
        } catch {
          return;
        }
      }
      return SecureStore.deleteItemAsync(key);
    }
  };

  // Check if user is already logged in on app start
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const savedToken = await tokenStorage.get('userToken');
        if (savedToken) {
          setToken(savedToken);
          // Optionally verify token is still valid
        }
      } catch (e) {
        console.error('Failed to restore token', e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const signup = async (name, email, phone, password) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await axios.post(`${API_URL}/api/auth/signup`, {
        name,
        email,
        phone,
        password
      });

      const { token: newToken, user: userData } = response.data;
      try {
        await tokenStorage.set('userToken', newToken);
      } catch (e) {
        console.error('[v0] Token persist failed (continuing)', e);
      }
      setToken(newToken);
      setUser(userData);
      console.log('[v0] User signed up successfully');
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Signup failed';
      setError(errorMessage);
      console.error('[v0] Signup error:', errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
  const res = await axios.post(
    "http://localhost:5000/api/auth/login",
    { email, password }
  );

  const token = res.data.token;
  const user = res.data.user;

  if (Platform.OS === "web") {
    localStorage.setItem("userToken", token);
  } else {
    await SecureStore.setItemAsync("userToken", token);
  }
  console.log("Token ", token);
  setUser(user);
};

  const logout = async () => {
    try {
      await tokenStorage.del('userToken');
      setToken(null);
      setUser(null);
      setError(null);
      console.log('[v0] User logged out');
    } catch (err) {
      console.error('[v0] Logout error:', err);
    }
  };

  const value = {
    user,
    token,
    isLoading,
    error,
    signup,
    login,
    logout,
    isSignedIn: !!token
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};