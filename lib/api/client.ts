import axios from 'axios';
import { getToken, setToken } from '../session';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token kedaluwarsa atau dicabut: AuthProvider akan mengarahkan ke halaman login.
    if (error.response?.status === 401) setToken(null);

    const message =
      error.response?.status === 429
        ? 'Terlalu banyak percobaan. Tunggu satu menit lalu coba lagi.'
        : error.response?.data?.message || error.message || 'Terjadi kesalahan pada server';
    return Promise.reject(new Error(message));
  }
);
