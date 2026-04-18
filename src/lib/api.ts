import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://vrtaj-backend.onrender.com/api';

export const api = axios.create({ baseURL: API_URL });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = Cookies.get('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      Cookies.remove('admin_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

// Auth
export async function adminLogin(email: string, password: string) {
  const res = await api.post('/auth/login', { email, password });
  return res.data;
}

// Products
export async function getAdminProducts(params?: Record<string, string | number>) {
  const res = await api.get('/products/admin/list', { params });
  return res.data;
}
export async function getProductById(id: string) {
  const res = await api.get(`/products/admin/${id}`);
  return res.data;
}
export async function createProduct(data: FormData | Record<string, unknown>) {
  const res = await api.post('/products', data);
  return res.data;
}
export async function updateProduct(id: string, data: Record<string, unknown>) {
  const res = await api.put(`/products/${id}`, data);
  return res.data;
}
export async function deleteProduct(id: string) {
  return api.delete(`/products/${id}`);
}

// Categories
export async function getCategories() {
  const res = await api.get('/categories');
  return res.data;
}
export async function createCategory(data: { name: string; description?: string }) {
  const res = await api.post('/categories', data);
  return res.data;
}
export async function deleteCategory(id: string) {
  return api.delete(`/categories/${id}`);
}

// Reviews
export async function getAdminReviews(approved?: boolean) {
  const params = approved !== undefined ? { approved } : {};
  const res = await api.get('/reviews', { params });
  return res.data;
}
export async function approveReview(id: string) {
  const res = await api.patch(`/reviews/${id}/approve`);
  return res.data;
}
export async function toggleReviewHomepage(id: string, featured: boolean) {
  const res = await api.patch(`/reviews/${id}/homepage`, { featured });
  return res.data;
}
export async function deleteReview(id: string) {
  return api.delete(`/reviews/${id}`);
}

// Contact
export async function getInquiries(status?: string) {
  const params = status ? { status } : {};
  const res = await api.get('/contact', { params });
  return res.data;
}
export async function updateInquiryStatus(id: string, status: string) {
  const res = await api.patch(`/contact/${id}/status`, { status });
  return res.data;
}
export async function deleteInquiry(id: string) {
  return api.delete(`/contact/${id}`);
}
export async function getContactStats() {
  const res = await api.get('/contact/stats');
  return res.data;
}

// Homepage content
export async function getHomepageContent() {
  const res = await api.get('/homepage');
  return res.data;
}
export async function updateHomepageContent(data: Record<string, unknown>) {
  const res = await api.put('/homepage', data);
  return res.data;
}

// Upload images
export async function uploadImages(files: FileList) {
  const formData = new FormData();
  Array.from(files).forEach((f) => formData.append('images', f));
  const res = await api.post('/upload/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.urls as string[];
}

export function getImageUrl(path: string): string {
  if (!path) return '/placeholder.jpg';
  if (path.startsWith('http')) return path;
  return `${API_URL.replace('/api', '')}${path}`;
}
