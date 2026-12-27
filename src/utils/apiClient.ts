import { Business, Category, Attraction } from '../types';

const TOKEN_KEY = 'meshgin_admin_token';
const USER_KEY = 'meshgin_admin_user';

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'editor';
  createdAt: string;
  lastLoginAt: string | null;
  isActive: boolean;
}

export interface ApiStats {
  totalBusinesses: number;
  pendingCount: number;
  verifiedCount: number;
  totalCategories: number;
  totalAttractions: number;
  totalPages: number;
  totalMedia: number;
  lastUpdated: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  timestamp: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  seoTitle?: string;
  seoDescription?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  altText?: string;
  uploadedAt: string;
}

class ApiClient {
  private getHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  public getToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  public setSession(token: string, user: AdminUser) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {}
  }

  public getStoredUser(): AdminUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  public clearSession() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {}
  }

  // ================= AUTH =================
  public async login(username: string, password: string): Promise<{ success: boolean; token?: string; user?: AdminUser; error?: string }> {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        this.setSession(data.token, data.user);
        return { success: true, token: data.token, user: data.user };
      }
      return { success: false, error: data.error || 'خطا در ورود به سیستم.' };
    } catch (err: any) {
      return { success: false, error: 'عدم برقراری ارتباط با سرور.' };
    }
  }

  public async getMe(): Promise<AdminUser | null> {
    try {
      const res = await fetch('/api/auth/me', {
        headers: this.getHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        return data.user;
      }
      this.clearSession();
      return null;
    } catch {
      return null;
    }
  }

  public async logout(): Promise<boolean> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: this.getHeaders(),
      });
    } catch {}
    this.clearSession();
    return true;
  }

  public async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        return { success: true, message: data.message };
      }
      return { success: false, error: data.error || 'خطا در تغییر رمز عبور.' };
    } catch {
      return { success: false, error: 'عدم برقراری ارتباط با سرور.' };
    }
  }

  // ================= HEALTH =================
  public async checkHealth(): Promise<any> {
    try {
      const res = await fetch('/api/health');
      return await res.json();
    } catch {
      return { status: 'offline' };
    }
  }

  // ================= BUSINESSES =================
  public async getBusinesses(params?: { category?: string; search?: string; status?: string; includeDeleted?: boolean }): Promise<Business[]> {
    try {
      const url = new URL('/api/businesses', window.location.origin);
      if (params?.category) url.searchParams.set('category', params.category);
      if (params?.search) url.searchParams.set('search', params.search);
      if (params?.status) url.searchParams.set('status', params.status);
      if (params?.includeDeleted) url.searchParams.set('includeDeleted', 'true');

      const res = await fetch(url.toString(), { headers: this.getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return data.businesses || [];
      }
      return [];
    } catch {
      return [];
    }
  }

  public async createBusiness(biz: Partial<Business>): Promise<{ success: boolean; business?: Business; error?: string; message?: string }> {
    try {
      const res = await fetch('/api/businesses', {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(biz),
      });
      const data = await res.json();
      return data;
    } catch {
      return { success: false, error: 'عدم برقراری ارتباط با سرور.' };
    }
  }

  public async updateBusiness(id: string, updates: Partial<Business>): Promise<{ success: boolean; business?: Business; error?: string }> {
    try {
      const res = await fetch(`/api/businesses/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      return data;
    } catch {
      return { success: false, error: 'عدم برقراری ارتباط با سرور.' };
    }
  }

  public async deleteBusiness(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/businesses/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async restoreBusiness(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/businesses/${id}/restore`, {
        method: 'POST',
        headers: this.getHeaders(),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async updateBusinessStatus(id: string, status: string, isVerified?: boolean): Promise<boolean> {
    try {
      const res = await fetch(`/api/businesses/${id}/status`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify({ status, isVerified }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async updateBusinessCoordinates(id: string, lat: number, lng: number): Promise<boolean> {
    try {
      const res = await fetch(`/api/businesses/${id}/coordinates`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify({ lat, lng }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  // ================= CATEGORIES =================
  public async getCategories(): Promise<Category[]> {
    try {
      const res = await fetch('/api/categories', { headers: this.getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return data.categories || [];
      }
      return [];
    } catch {
      return [];
    }
  }

  public async createCategory(cat: Partial<Category>): Promise<boolean> {
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(cat),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async updateCategory(id: string, updates: Partial<Category>): Promise<boolean> {
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(updates),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  // ================= ATTRACTIONS =================
  public async getAttractions(): Promise<Attraction[]> {
    try {
      const res = await fetch('/api/attractions', { headers: this.getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return data.attractions || [];
      }
      return [];
    } catch {
      return [];
    }
  }

  public async createAttraction(attr: Partial<Attraction>): Promise<boolean> {
    try {
      const res = await fetch('/api/attractions', {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(attr),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async updateAttraction(id: string, updates: Partial<Attraction>): Promise<boolean> {
    try {
      const res = await fetch(`/api/attractions/${id}`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(updates),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async deleteAttraction(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/attractions/${id}`, {
        method: 'DELETE',
        headers: this.getHeaders(),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  // ================= STATS & LOGS =================
  public async getStats(): Promise<ApiStats | null> {
    try {
      const res = await fetch('/api/stats', { headers: this.getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return data.stats;
      }
      return null;
    } catch {
      return null;
    }
  }

  public async getAuditLogs(limit = 50): Promise<AuditLog[]> {
    try {
      const res = await fetch(`/api/audit-logs?limit=${limit}`, { headers: this.getHeaders() });
      if (res.ok) {
        const data = await res.json();
        return data.logs || [];
      }
      return [];
    } catch {
      return [];
    }
  }
}

export const api = new ApiClient();
