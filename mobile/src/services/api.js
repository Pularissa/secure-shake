import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'authToken';
const PROFILE_KEY = 'userProfile';

const rawApiUrl =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.REACT_APP_API_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000');

export const API_URL = rawApiUrl.endsWith('/api')
  ? rawApiUrl
  : `${rawApiUrl.replace(/\/$/, '')}/api`;

const readStorage = async (key) => {
  if (Platform.OS === 'web') {
    return globalThis.localStorage?.getItem(key) ?? null;
  }

  return SecureStore.getItemAsync(key);
};

const writeStorage = async (key, value) => {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(key, value);
    return;
  }

  await SecureStore.setItemAsync(key, value);
};

const removeStorage = async (key) => {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(key);
    return;
  }

  await SecureStore.deleteItemAsync(key);
};

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getToken = async () => {
  try {
    return await readStorage(TOKEN_KEY);
  } catch (error) {
    console.log('Error getting token:', error);
    return null;
  }
};

export const setToken = async (token) => {
  try {
    await writeStorage(TOKEN_KEY, token);
  } catch (error) {
    console.log('Error saving token:', error);
  }
};

export const deleteToken = async () => {
  try {
    await removeStorage(TOKEN_KEY);
  } catch (error) {
    console.log('Error deleting token:', error);
  }
};

export const getProfile = async () => {
  try {
    const raw = await readStorage(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.log('Error getting profile:', error);
    return null;
  }
};

export const setProfile = async (profile) => {
  try {
    await writeStorage(PROFILE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.log('Error saving profile:', error);
  }
};

export const clearSession = async () => {
  await Promise.all([deleteToken(), removeStorage(PROFILE_KEY)]);
};

apiClient.interceptors.request.use(
  async (config) => {
    const token = await getToken();

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await clearSession();
    }

    return Promise.reject(error);
  }
);

export const client = apiClient;
export default apiClient;
