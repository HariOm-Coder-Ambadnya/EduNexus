import axios from 'axios';
import { auth } from './firebase';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

// Resources
export const resourceApi = {
  getAll: (params?: { semester?: number; subject?: string; search?: string; type?: string }) =>
    api.get('/api/resources', { params }),
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/api/resources/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  create: (data: unknown) => api.post('/api/resources', data),
  update: (id: number, data: unknown) => api.put(`/api/resources/${id}`, data),
  getMyUploads: () => api.get('/api/resources/my-uploads'),
};

// Admin
export const adminApi = {
  getPending: () => api.get('/api/admin/resources/pending'),
  getAll: () => api.get('/api/admin/resources'),
  approve: (id: number) => api.patch(`/api/admin/resources/${id}/approve`),
  reject: (id: number) => api.patch(`/api/admin/resources/${id}/reject`),
  delete: (id: number) => api.delete(`/api/admin/resources/${id}`),
  getUsers: () => api.get('/api/admin/users'),
  updateRole: (id: number, role: string) =>
    api.patch(`/api/admin/users/${id}/role`, null, { params: { role } }),
};

// Users
export const userApi = {
  sync: (data: { email: string; displayName?: string; photoUrl?: string }) =>
    api.post('/api/users/sync', data),
  getMe: () => api.get('/api/users/me'),
};

export default api;
