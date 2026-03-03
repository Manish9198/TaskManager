import axios from 'axios';
import api from './axios';
import { AuthResponse } from '@/types/task';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const authApi = {
  register: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await api.post('/auth/register', { email, password });
    return res.data.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await api.post('/auth/login', { email, password });
    return res.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  // Use a plain axios call (not the intercepted instance) to avoid 401 retry loops
  refresh: async (): Promise<{ accessToken: string }> => {
    const res = await axios.post(
      `${API_URL}/auth/refresh`,
      {},
      { withCredentials: true }
    );
    return res.data.data;
  },
};
