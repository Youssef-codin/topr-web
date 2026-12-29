import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '#/store/auth-store';
import { isProductNotOpened } from './errors';
import { refreshSession } from './portl';

interface RetriableConfig extends InternalAxiosRequestConfig {
  retried?: boolean;
}

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  // Signing in again is also how a user opens Topr, and ProtectedRoute sends them there.
  if (isProductNotOpened(error)) useAuthStore.getState().signedOut();

  const request = error.config as RetriableConfig | undefined;
  const tokenExpired = error.response?.status === 401;
  if (!request || !tokenExpired || request.retried) throw error;

  const token = await refreshSession();
  if (!token) throw error;
  request.retried = true;
  return api(request);
});

export default api;
