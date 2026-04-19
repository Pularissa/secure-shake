import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

const getToken = async () => {
  try {
    if (Platform.OS === "web") {
      return localStorage.getItem("userToken");
    }

    return await SecureStore.getItemAsync("userToken");
  } catch (error) {
    console.log("Token read error:", error);
    return null;
  }
};

apiClient.interceptors.request.use(async (config) => {
  const token = await getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log(
      "API error:",
      error?.response?.data || error.message
    );
    return Promise.reject(error);
  }
);

const api = {
  // contacts
  getContacts: () => apiClient.get("/contacts"),
  addContact: (data) =>
    apiClient.post("/contacts", data),
  deleteContact: (id) =>
    apiClient.delete(`/contacts/${id}`),

  // raw axios access if needed
  instance: apiClient,
};

export default api;