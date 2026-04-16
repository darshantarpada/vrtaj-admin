import Cookies from 'js-cookie';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function saveAuth(token: string, admin: AdminUser) {
  Cookies.set('admin_token', token, { expires: 7, sameSite: 'strict' });
  localStorage.setItem('admin_user', JSON.stringify(admin));
}

export function getAdminUser(): AdminUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('admin_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function getToken(): string | undefined {
  return Cookies.get('admin_token');
}

export function logout() {
  Cookies.remove('admin_token');
  localStorage.removeItem('admin_user');
  window.location.href = '/login';
}

export function isAuthenticated(): boolean {
  return !!Cookies.get('admin_token');
}
