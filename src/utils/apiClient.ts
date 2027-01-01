import { Business, Category, Attraction, Article, SiteSettings, PageRevision } from '../types';
export type { Article, SiteSettings, PageRevision };

const TOKEN_KEY = 'meshgin_admin_token';
const USER_KEY = 'meshgin_admin_user';

export type UserRole = 
  | 'superadmin' 
  | 'admin' 
  | 'editor' 
  | 'content_manager' 
  | 'media_manager' 
  | 'business_manager' 
  | 'business_owner';

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  assignedBusinessId?: string;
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
  publishedPages?: number;
  draftPages?: number;
  totalArticles?: number;
  publishedArticles?: number;
  draftArticles?: number;
  scheduledArticles?: number;
  totalMedia: number;
  totalAuditLogs?: number;
  totalUsers?: number;
  systemHealth?: string;
  storageProvider?: string;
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
  usageCount?: number;
  usedIn?: string[];
}

class ApiClient {
  private getApiBaseUrl(): string {
    try {
      const envUrl = (import.meta as any).env?.VITE_API_URL;
      if (envUrl && typeof envUrl === 'string' && envUrl.trim() !== '') {
        return envUrl.trim().replace(/\/+$/, '');
      }
    } catch {}
    return '';
  }

  public resolveUrl(path: string): string {
    const base = this.getApiBaseUrl();
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return base ? `${base}${cleanPath}` : cleanPath;
  }

  private getHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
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

  /**
   * Helper to execute fetch and parse JSON safely, catching HTML response traps
   */
  private async safeFetch(path: string, options: RequestInit = {}): Promise<{ ok: boolean; status: number; data?: any; error?: string }> {
    try {
      const url = this.resolveUrl(path);
      const res = await fetch(url, options);
      const contentType = res.headers.get('content-type') || '';

      // Check if response is HTML instead of JSON (common issue with SPA fallbacks on missing worker/backend)
      if (contentType.includes('text/html')) {
        return {
          ok: false,
          status: res.status,
          error: 'پاسخ دریافتی از سرور به‌جای JSON از نوع HTML است. احتمالاً درخواست API توسط صفحه اصلی رهگیری شده است.',
        };
      }

      if (!contentType.includes('application/json')) {
        return {
          ok: false,
          status: res.status,
          error: `فرمت پاسخ سرور غیرمنتظره است (کد وضعیت: ${res.status}).`,
        };
      }

      const data = await res.json();
      return {
        ok: res.ok,
        status: res.status,
        data,
        error: !res.ok ? (data?.error || `خطای سرور (${res.status})`) : undefined,
      };
    } catch (err: any) {
      return {
        ok: false,
        status: 0,
        error: err?.message?.includes('Failed to fetch')
          ? 'عدم برقراری ارتباط با سرور (خطای شبکه یا اتصال اینترنت).'
          : (err?.message || 'عدم برقراری ارتباط با سرور.'),
      };
    }
  }

  // ================= AUTH =================
  public async login(username: string, password: string): Promise<{ success: boolean; token?: string; user?: AdminUser; error?: string }> {
    const res = await this.safeFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (res.ok && res.data?.success) {
      this.setSession(res.data.token, res.data.user);
      return { success: true, token: res.data.token, user: res.data.user };
    }

    return {
      success: false,
      error: res.data?.error || res.error || 'خطا در ورود به سیستم.',
    };
  }

  public async getMe(): Promise<AdminUser | null> {
    const res = await this.safeFetch('/api/auth/me', {
      headers: this.getHeaders(),
    });

    if (res.ok && res.data?.user) {
      return res.data.user;
    }
    this.clearSession();
    return null;
  }

  public async logout(): Promise<boolean> {
    try {
      await this.safeFetch('/api/auth/logout', {
        method: 'POST',
        headers: this.getHeaders(),
      });
    } catch {}
    this.clearSession();
    return true;
  }

  public async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string; error?: string }> {
    const res = await this.safeFetch('/api/auth/change-password', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (res.ok && res.data?.success) {
      return { success: true, message: res.data.message };
    }
    return { success: false, error: res.data?.error || res.error || 'خطا در تغییر رمز عبور.' };
  }

  // ================= HEALTH =================
  public async checkHealth(): Promise<any> {
    const res = await this.safeFetch('/api/health');
    if (res.ok && res.data) {
      return res.data;
    }
    return { status: 'offline', error: res.error };
  }

  // ================= BUSINESSES =================
  public async getBusinesses(params?: { category?: string; search?: string; status?: string; includeDeleted?: boolean }): Promise<Business[]> {
    const base = this.getApiBaseUrl();
    const url = new URL(base ? `${base}/api/businesses` : '/api/businesses', window.location.origin);
    if (params?.category) url.searchParams.set('category', params.category);
    if (params?.search) url.searchParams.set('search', params.search);
    if (params?.status) url.searchParams.set('status', params.status);
    if (params?.includeDeleted) url.searchParams.set('includeDeleted', 'true');

    const res = await this.safeFetch(url.pathname + url.search, { headers: this.getHeaders() });
    if (res.ok && res.data?.businesses) {
      return res.data.businesses;
    }
    return [];
  }

  public async getBusinessBySlug(slugOrId: string): Promise<Business | null> {
    const res = await this.safeFetch(`/api/businesses/${encodeURIComponent(slugOrId)}`, { headers: this.getHeaders() });
    if (res.ok && res.data?.business) {
      return res.data.business;
    }
    return null;
  }

  public async createBusiness(biz: Partial<Business>): Promise<{ success: boolean; business?: Business; error?: string; message?: string }> {
    const res = await this.safeFetch('/api/businesses', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(biz),
    });

    if (res.ok && res.data?.success) {
      return res.data;
    }
    return { success: false, error: res.data?.error || res.error || 'خطا در ثبت کسب‌وکار.' };
  }

  public async updateBusiness(id: string, updates: Partial<Business>): Promise<{ success: boolean; business?: Business; error?: string }> {
    const res = await this.safeFetch(`/api/businesses/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });

    if (res.ok && res.data?.success) {
      return res.data;
    }
    return { success: false, error: res.data?.error || res.error || 'خطا در به‌روزرسانی کسب‌وکار.' };
  }

  public async deleteBusiness(id: string): Promise<boolean> {
    const res = await this.safeFetch(`/api/businesses/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return res.ok;
  }

  public async restoreBusiness(id: string): Promise<boolean> {
    const res = await this.safeFetch(`/api/businesses/${id}/restore`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.ok;
  }

  public async updateBusinessStatus(id: string, status: string, isVerified?: boolean): Promise<boolean> {
    const res = await this.safeFetch(`/api/businesses/${id}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ status, isVerified }),
    });
    return res.ok;
  }

  public async updateBusinessCoordinates(id: string, lat: number, lng: number): Promise<boolean> {
    const res = await this.safeFetch(`/api/businesses/${id}/coordinates`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ lat, lng }),
    });
    return res.ok;
  }

  // ================= CATEGORIES =================
  public async getCategories(): Promise<Category[]> {
    const res = await this.safeFetch('/api/categories', { headers: this.getHeaders() });
    if (res.ok && res.data?.categories) {
      return res.data.categories;
    }
    return [];
  }

  public async getCategoryBySlug(slug: string): Promise<Category | null> {
    const res = await this.safeFetch(`/api/categories/${encodeURIComponent(slug)}`, { headers: this.getHeaders() });
    if (res.ok && res.data?.category) {
      return res.data.category;
    }
    return null;
  }

  public async createCategory(cat: Partial<Category>): Promise<boolean> {
    const res = await this.safeFetch('/api/categories', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(cat),
    });
    return res.ok;
  }

  public async updateCategory(id: string, updates: Partial<Category>): Promise<boolean> {
    const res = await this.safeFetch(`/api/categories/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });
    return res.ok;
  }

  // ================= ATTRACTIONS =================
  public async getAttractions(): Promise<Attraction[]> {
    const res = await this.safeFetch('/api/attractions', { headers: this.getHeaders() });
    if (res.ok && res.data?.attractions) {
      return res.data.attractions;
    }
    return [];
  }

  public async createAttraction(attr: Partial<Attraction>): Promise<boolean> {
    const res = await this.safeFetch('/api/attractions', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(attr),
    });
    return res.ok;
  }

  public async updateAttraction(id: string, updates: Partial<Attraction>): Promise<boolean> {
    const res = await this.safeFetch(`/api/attractions/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });
    return res.ok;
  }

  public async deleteAttraction(id: string): Promise<boolean> {
    const res = await this.safeFetch(`/api/attractions/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return res.ok;
  }

  // ================= PAGES =================
  public async getPages(all = false): Promise<CmsPage[]> {
    const query = all ? '?all=true' : '';
    const res = await this.safeFetch(`/api/pages${query}`, { headers: this.getHeaders() });
    if (res.ok && res.data?.pages) {
      return res.data.pages;
    }
    return [];
  }

  public async getPageBySlug(slug: string): Promise<CmsPage | null> {
    const res = await this.safeFetch(`/api/pages/${slug}`, { headers: this.getHeaders() });
    if (res.ok && res.data?.page) {
      return res.data.page;
    }
    return null;
  }

  public async createPage(page: Partial<CmsPage>): Promise<{ success: boolean; pageId?: string; error?: string }> {
    const res = await this.safeFetch('/api/pages', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(page),
    });
    return {
      success: res.ok,
      pageId: res.data?.pageId,
      error: res.data?.error || res.error,
    };
  }

  public async updatePage(id: string, updates: Partial<CmsPage>): Promise<{ success: boolean; error?: string }> {
    const res = await this.safeFetch(`/api/pages/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });
    return {
      success: res.ok,
      error: res.data?.error || res.error,
    };
  }

  public async deletePage(id: string): Promise<{ success: boolean; error?: string }> {
    const res = await this.safeFetch(`/api/pages/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return {
      success: res.ok,
      error: res.data?.error || res.error,
    };
  }

  public async getPageRevisions(pageId: string): Promise<PageRevision[]> {
    const res = await this.safeFetch(`/api/pages/${pageId}/revisions`, { headers: this.getHeaders() });
    if (res.ok && res.data?.revisions) {
      return res.data.revisions;
    }
    return [];
  }

  public async restorePageRevision(pageId: string, revId: string): Promise<{ success: boolean; error?: string }> {
    const res = await this.safeFetch(`/api/pages/${pageId}/revisions/${revId}/restore`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return {
      success: res.ok,
      error: res.data?.error || res.error,
    };
  }

  // ================= ARTICLES / NEWS CMS =================
  public async getArticles(params?: {
    search?: string;
    category?: string;
    status?: string;
    tag?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ total: number; articles: Article[] }> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category) query.set('category', params.category);
    if (params?.status) query.set('status', params.status);
    if (params?.tag) query.set('tag', params.tag);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));

    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await this.safeFetch(`/api/articles${qs}`, { headers: this.getHeaders() });
    if (res.ok && res.data?.articles) {
      return { total: res.data.total || 0, articles: res.data.articles };
    }
    return { total: 0, articles: [] };
  }

  public async getArticleBySlug(slugOrId: string): Promise<Article | null> {
    const res = await this.safeFetch(`/api/articles/${slugOrId}`, { headers: this.getHeaders() });
    if (res.ok && res.data?.article) {
      return res.data.article;
    }
    return null;
  }

  public async createArticle(article: Partial<Article>): Promise<{ success: boolean; articleId?: string; slug?: string; error?: string }> {
    const res = await this.safeFetch('/api/articles', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(article),
    });
    return {
      success: res.ok,
      articleId: res.data?.articleId,
      slug: res.data?.slug,
      error: res.data?.error || res.error,
    };
  }

  public async updateArticle(id: string, updates: Partial<Article>): Promise<{ success: boolean; error?: string }> {
    const res = await this.safeFetch(`/api/articles/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });
    return {
      success: res.ok,
      error: res.data?.error || res.error,
    };
  }

  public async deleteArticle(id: string): Promise<{ success: boolean; error?: string }> {
    const res = await this.safeFetch(`/api/articles/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return {
      success: res.ok,
      error: res.data?.error || res.error,
    };
  }

  // ================= SITE SETTINGS & APPEARANCE =================
  public async getSiteSettings(): Promise<SiteSettings | null> {
    const res = await this.safeFetch('/api/settings', { headers: this.getHeaders() });
    if (res.ok && res.data?.settings) {
      return res.data.settings;
    }
    return null;
  }

  public async updateSiteSettings(settings: Partial<SiteSettings>): Promise<{ success: boolean; error?: string }> {
    const res = await this.safeFetch('/api/settings', {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(settings),
    });
    return {
      success: res.ok,
      error: res.data?.error || res.error,
    };
  }

  // ================= MEDIA =================
  public async getMedia(): Promise<MediaItem[]> {
    try {
      const token = this.getToken();
      const res = await fetch(this.resolveUrl('/api/media'), {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      const data = await res.json() as any;
      if (data && data.success && Array.isArray(data.media)) {
        return data.media;
      }
      if (Array.isArray(data)) {
        return data;
      }
      if (data && Array.isArray(data.media)) {
        return data.media;
      }
    } catch (e) {
      console.error('[ApiClient] getMedia error:', e);
    }
    return [];
  }

  public async uploadMedia(mediaData: { url: string; altText?: string; filename?: string }): Promise<{ success: boolean; media?: MediaItem; error?: string }> {
    const res = await this.safeFetch('/api/media/upload', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(mediaData),
    });
    if (res.ok && res.data?.media) {
      return { success: true, media: res.data.media };
    }
    return { success: false, error: res.data?.error || res.error || 'خطا در ثبت URL رسانه.' };
  }

  public async uploadMediaFile(file: File): Promise<{ success: boolean; media?: MediaItem; error?: string }> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          const res = await this.safeFetch('/api/media/upload', {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({
              filename: file.name,
              mimeType: file.type || 'image/jpeg',
              dataBase64: base64,
              altText: file.name.split('.')[0],
            }),
          });

          if (res.ok && res.data?.success && res.data?.media) {
            resolve({ success: true, media: res.data.media });
          } else {
            resolve({ 
              success: false, 
              error: res.data?.error || res.error || `خطا در بارگذاری تصویر (کد پاسخ: ${res.status})` 
            });
          }
        } catch (err: any) {
          resolve({ success: false, error: err?.message || 'خطای پردازش تصویر در مرورگر.' });
        }
      };
      reader.onerror = () => {
        resolve({ success: false, error: 'خطا در خواندن فایل از دستگاه.' });
      };
      reader.readAsDataURL(file);
    });
  }

  public async deleteMedia(id: string): Promise<{ success: boolean; error?: string }> {
    const res = await this.safeFetch(`/api/media/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return {
      success: res.ok,
      error: res.data?.error || res.error,
    };
  }

  // ================= STATS & LOGS =================
  public async getStats(): Promise<ApiStats | null> {
    const res = await this.safeFetch('/api/stats', { headers: this.getHeaders() });
    if (res.ok && res.data?.stats) {
      return res.data.stats;
    }
    return null;
  }

  public async getAuditLogs(limit = 50): Promise<AuditLog[]> {
    const res = await this.safeFetch(`/api/audit-logs?limit=${limit}`, { headers: this.getHeaders() });
    if (res.ok && res.data?.logs) {
      return res.data.logs;
    }
    return [];
  }
}

export const api = new ApiClient();
