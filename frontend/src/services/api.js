// services/api.js
// Pusat semua komunikasi dengan backend API
// Menggunakan axios dengan konfigurasi terpusat

import axios from 'axios';

// Base URL backend — sesuaikan jika backend berjalan di port lain
const BASE_URL = 'http://localhost:5000/api';

// Buat instance axios dengan konfigurasi dasar
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: tambahkan JWT token ke setiap request secara otomatis
// (jika admin sudah login)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor: tangani response error secara global
// Jika token expired (401/403), arahkan ke halaman login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Hanya redirect ke login jika bukan dari halaman login itu sendiri
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('admin');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ====== Produk API ======
export const produkAPI = {
  getAll: () => api.get('/produk'),
  getLatest: (limit = 10) => api.get(`/produk/latest?limit=${limit}`),
  getById: (id) => api.get(`/produk/${id}`),
  getStats: () => api.get('/produk/stats'),

  // Untuk create dan update, gunakan FormData agar bisa upload gambar
  create: (formData) => api.post('/produk', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/produk/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateStok: (id, stok) => api.patch(`/produk/${id}/stok`, { stok }),
  delete: (id) => api.delete(`/produk/${id}`),
};

// ====== Kategori API ======
export const kategoriAPI = {
  getAll: () => api.get('/kategori'),
  getById: (id) => api.get(`/kategori/${id}`),
  create: (data) => api.post('/kategori', data),
  update: (id, data) => api.put(`/kategori/${id}`, data),
  delete: (id) => api.delete(`/kategori/${id}`),
};

// ====== Berita API ======
export const beritaAPI = {
  getAll: () => api.get('/berita'),
  getById: (id) => api.get(`/berita/${id}`),
  create: (formData) => api.post('/berita', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/berita/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/berita/${id}`),
};

// ====== Profil API ======
export const profilAPI = {
  get: () => api.get('/profil'),
  update: (id, data) => api.put(`/profil/${id}`, data),
  updateIdCard: (id, formData) => api.put(`/profil/idcard/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// ====== Galeri API ======
export const galeriAPI = {
  getAll: () => api.get('/galeri'),
  getById: (id) => api.get(`/galeri/${id}`),
  getStats: () => api.get('/galeri/stats'),
  create: (formData) => api.post('/galeri', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/galeri/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/galeri/${id}`),
};

// ====== Auth API ======
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
};

// Helper: Fungsi untuk membuat URL gambar produk dari nama file
// Mengembalikan URL ke backend static files, atau null jika tidak ada gambar
export const getImageUrl = (filename) => {
  if (!filename) return null;
  return `http://localhost:5000/uploads/${filename}`;
};

export default api;
