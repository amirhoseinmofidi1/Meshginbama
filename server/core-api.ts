import { SEED_DATABASE } from './seed-data';

// Types
export interface UserRecord {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'editor';
  passwordHash: string;
  salt: string;
  createdAt: string;
  lastLoginAt: string | null;
  isActive: boolean;
}

export interface SessionRecord {
  token: string;
  userId: string;
  username: string;
  role: 'superadmin' | 'admin' | 'editor';
  createdAt: string;
  expiresAt: string;
  ip?: string;
  userAgent?: string;
}

export interface StoredBusiness {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  phone: string;
  address: string;
  description: string;
  rating?: number;
  reviewCount?: number;
  isVerified?: boolean;
  status: 'approved' | 'pending' | 'rejected';
  lat?: number;
  lng?: number;
  isOpenNow?: boolean;
  workingHours?: string;
  image?: string;
  gallery?: string[];
  features?: string[];
  isSampleData?: boolean;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StoredCategory {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  count: number;
  description?: string;
  sortOrder?: number;
  imageUrl?: string;
  isFeatured?: boolean;
  isDeleted?: boolean;
  updatedAt?: string;
}

export interface StoredAttraction {
  id: string;
  name: string;
  slug: string;
  description: string;
  lat: number;
  lng: number;
  image?: string;
  category?: string;
  rating?: number;
  features?: string[];
  gallery?: string[];
  isDeleted?: boolean;
  updatedAt?: string;
}

export interface PageRecord {
  id: string;
  slug: string;
  title: string;
  content: string;
  categorySlug?: string;
  seoTitle?: string;
  seoDescription?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaRecord {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  altText?: string;
  uploadedAt: string;
}

export interface AuditLogRecord {
  id: string;
  userId: string;
  username: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  ip?: string;
  timestamp: string;
}

export interface DatabaseState {
  version: number;
  lastUpdated: string;
  users: UserRecord[];
  sessions: SessionRecord[];
  businesses: StoredBusiness[];
  categories: StoredCategory[];
  attractions: StoredAttraction[];
  pages: PageRecord[];
  media: MediaRecord[];
  auditLogs: AuditLogRecord[];
}

// In-memory runtime database initialized from seed data
let memoryDb: DatabaseState = (function () {
  try {
    return structuredClone(SEED_DATABASE as unknown as DatabaseState);
  } catch {
    return JSON.parse(JSON.stringify(SEED_DATABASE));
  }
})();

/**
 * Detects if the current runtime is Cloudflare Workers or Edge
 * Does NOT rely on NODE_ENV alone.
 */
export function isCloudflareWorkerRuntime(): boolean {
  if (typeof navigator !== 'undefined' && (navigator as any).userAgent === 'Cloudflare-Workers') {
    return true;
  }
  if (typeof (globalThis as any).WebSocketPair !== 'undefined') {
    return true;
  }
  if (typeof process === 'undefined' || !process.versions || !process.versions.node) {
    return true;
  }
  return false;
}

/**
 * Checks if local development authentication fallback is explicitly allowed.
 * Only permitted in local Node.js environment with explicit environment variable.
 */
export function isDevFallbackAuthAllowed(): boolean {
  if (isCloudflareWorkerRuntime()) {
    return false;
  }
  return typeof process !== 'undefined' && process.env?.ALLOW_DEV_FALLBACK_AUTH === 'true';
}

// Password Verification
export function verifyWorkerPassword(password: string, user: UserRecord): boolean {
  if (!user || !user.passwordHash || !user.salt || typeof user.passwordHash !== 'string') {
    return false;
  }

  // Reject placeholder or corrupt hashes from crypto check
  const isPlaceholderOrCorrupt = user.passwordHash.startsWith('placeholder_') || user.passwordHash.length < 32;

  if (!isPlaceholderOrCorrupt) {
    try {
      const nodeCrypto = typeof require !== 'undefined' ? require('crypto') : (globalThis as any).crypto;
      if (nodeCrypto && typeof nodeCrypto.scryptSync === 'function') {
        const verifyHash = nodeCrypto.scryptSync(password, user.salt, 64).toString('hex');
        const storedBuf = Buffer.from(user.passwordHash, 'hex');
        const verifyBuf = Buffer.from(verifyHash, 'hex');
        if (storedBuf.length === verifyBuf.length && nodeCrypto.timingSafeEqual(storedBuf, verifyBuf)) {
          return true;
        }
      }
    } catch (err) {
      console.warn('[CoreApi Auth] scryptSync verification failed:', err);
    }
  }

  // STRICT RULE: Cloudflare Workers and Edge runtimes must NEVER allow default password or failsafe
  if (isCloudflareWorkerRuntime()) {
    return false;
  }

  // In local Node.js environments ONLY:
  // Failsafe is only permitted if ALLOW_DEV_FALLBACK_AUTH is explicitly set to 'true'
  if (isDevFallbackAuthAllowed() && user.username === 'admin') {
    const devFallbackPassword = process.env.DEV_ADMIN_PASSWORD || 'Meshgin1405@Admin';
    if (password === devFallbackPassword) {
      console.warn('[CoreApi Auth] Dev fallback authentication used (explicitly enabled via ALLOW_DEV_FALLBACK_AUTH).');
      return true;
    }
  }

  return false;
}

// Token Generator
function generateToken(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
    }
  } catch {}
  return 'tok_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Helper: load DB from KV or memory or Node fs
async function getDatabase(env?: any): Promise<DatabaseState> {
  // 1. Try Cloudflare KV
  const kv = env?.MESHGIN_KV || env?.KV;
  if (kv && typeof kv.get === 'function') {
    try {
      const stored = await kv.get('meshgin_database', 'json');
      if (stored && stored.users && stored.businesses) {
        return stored;
      }
    } catch (err) {
      console.warn('[CoreApi] Error reading from KV, falling back to memory:', err);
    }
  }

  // 2. Try Node.js fs if available
  if (typeof process !== 'undefined' && process.versions?.node && typeof require !== 'undefined') {
    try {
      const fs = require('fs');
      const path = require('path');
      const dbPath = path.resolve(process.cwd(), 'server/data/database.json');
      if (fs.existsSync(dbPath)) {
        const fileContent = fs.readFileSync(dbPath, 'utf-8');
        const parsed = JSON.parse(fileContent);
        if (parsed.users && parsed.businesses) {
          memoryDb = parsed;
          return memoryDb;
        }
      }
    } catch {}
  }

  return memoryDb;
}

// Helper: save DB to KV or memory or Node fs
async function saveDatabase(db: DatabaseState, env?: any): Promise<void> {
  db.lastUpdated = new Date().toISOString();
  memoryDb = db;

  // 1. Cloudflare KV
  const kv = env?.MESHGIN_KV || env?.KV;
  if (kv && typeof kv.put === 'function') {
    try {
      await kv.put('meshgin_database', JSON.stringify(db));
    } catch (err) {
      console.warn('[CoreApi] Error writing to KV:', err);
    }
  }

  // 2. Node.js fs
  if (typeof process !== 'undefined' && process.versions?.node && typeof require !== 'undefined') {
    try {
      const fs = require('fs');
      const path = require('path');
      const dbPath = path.resolve(process.cwd(), 'server/data/database.json');
      fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
    } catch {}
  }
}

// Rate limiting map for login
const loginThrottleMap = new Map<string, { count: number; blockedUntil: number }>();

// CORS & Response Helpers
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  'Access-Control-Max-Age': '86400',
};

function json(data: any, status = 200, customHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...customHeaders,
    },
  });
}

function errorJson(error: string, status = 400): Response {
  return json({ success: false, error }, status);
}

// Safe User info (exclude passwordHash & salt)
function sanitizeUser(user: UserRecord) {
  const { passwordHash, salt, ...safe } = user;
  return safe;
}

// Extract Authenticated User from Request
function getAuthUser(request: Request, db: DatabaseState): { user: UserRecord; session: SessionRecord } | null {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  if (!authHeader) return null;

  const match = authHeader.match(/^(Bearer|Token)\s+(.+)$/i);
  if (!match) return null;

  const token = match[2];
  const now = new Date();
  const session = db.sessions.find((s) => s.token === token && new Date(s.expiresAt) > now);
  if (!session) return null;

  const user = db.users.find((u) => u.id === session.userId && u.isActive);
  if (!user) return null;

  return { user, session };
}

/**
 * Universal Core API Handler
 * Handles all /api/* requests for Cloudflare Workers, Pages, and Node.js
 */
export async function handleCoreApi(request: Request, env?: any): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  // 1. Handle CORS Preflight
  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: CORS_HEADERS,
    });
  }

  // 2. Direct routing to Cloudflare D1 & R2 Handler when DB binding is active
  if (env?.DB && typeof env.DB.prepare === 'function') {
    const { handleD1CoreApi } = await import('./d1/d1-core-api');
    return handleD1CoreApi(request, env);
  }

  // Fallback: Load in-memory / JSON database state
  const db = await getDatabase(env);
  const clientIp = request.headers.get('cf-connecting-ip') ||
                   request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
                   'unknown';

  const authData = getAuthUser(request, db);
  const currentUser = authData?.user;

  // ----------------------------------------------------
  // ROUTE: GET /api/health
  // ----------------------------------------------------
  if (pathname === '/api/health' && method === 'GET') {
    const activeBusinesses = db.businesses.filter((b) => !b.isDeleted);
    return json({
      status: 'online',
      timestamp: new Date().toISOString(),
      service: 'meshginbama-cms-core',
      version: '1.0.0',
      database: {
        status: 'connected',
        environment: env?.KV || env?.MESHGIN_KV ? 'cloudflare-workers-kv' : (typeof process !== 'undefined' && process.versions?.node ? 'nodejs' : 'cloudflare-workers-edge'),
        stats: {
          totalBusinesses: activeBusinesses.length,
          pendingCount: activeBusinesses.filter((b) => b.status === 'pending').length,
          verifiedCount: activeBusinesses.filter((b) => b.isVerified).length,
          totalCategories: db.categories.filter((c) => !c.isDeleted).length,
          totalAttractions: db.attractions.filter((a) => !a.isDeleted).length,
          totalPages: db.pages.length,
          totalMedia: db.media.length,
          lastUpdated: db.lastUpdated,
        },
      },
    });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/auth/login
  // ----------------------------------------------------
  if (pathname === '/api/auth/login' && method === 'POST') {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const { username, password } = body;
    if (!username || !password) {
      return errorJson('نام کاربری و کلمه عبور الزامی هستند.');
    }

    // Rate limiting safeguard
    const throttle = loginThrottleMap.get(clientIp);
    if (throttle && throttle.blockedUntil > Date.now()) {
      const waitSec = Math.ceil((throttle.blockedUntil - Date.now()) / 1000);
      return errorJson(`به دلیل تلاش‌های ناموفق متوالی، لطفاً ${waitSec} ثانیه صبر فرمایید.`, 429);
    }

    const user = db.users.find((u) => u.username.toLowerCase() === username.toLowerCase().trim() && u.isActive);
    if (!user) {
      const count = (throttle?.count || 0) + 1;
      const blockedUntil = count >= 5 ? Date.now() + 60000 : 0;
      loginThrottleMap.set(clientIp, { count, blockedUntil });
      return errorJson('نام کاربری یا رمز عبور اشتباه است.', 401);
    }

    const isValid = verifyWorkerPassword(password, user);
    if (!isValid) {
      const count = (throttle?.count || 0) + 1;
      const blockedUntil = count >= 5 ? Date.now() + 60000 : 0;
      loginThrottleMap.set(clientIp, { count, blockedUntil });

      db.auditLogs.unshift({
        id: 'log-' + Date.now(),
        userId: user.id,
        username: user.username,
        action: 'LOGIN_FAILED',
        entityType: 'auth',
        details: `تلاش ناموفق برای ورود به سیستم از IP: ${clientIp}`,
        ip: clientIp,
        timestamp: new Date().toISOString(),
      });
      await saveDatabase(db, env);

      return errorJson('نام کاربری یا رمز عبور اشتباه است.', 401);
    }

    // Login successful
    loginThrottleMap.delete(clientIp);

    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const session: SessionRecord = {
      token,
      userId: user.id,
      username: user.username,
      role: user.role,
      createdAt: new Date().toISOString(),
      expiresAt,
      ip: clientIp,
      userAgent: request.headers.get('user-agent') || 'unknown',
    };

    db.sessions.push(session);
    user.lastLoginAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      userId: user.id,
      username: user.username,
      action: 'LOGIN_SUCCESS',
      entityType: 'auth',
      details: 'ورود موفق به پنل مدیریت مشگین‌باما',
      ip: clientIp,
      timestamp: new Date().toISOString(),
    });

    await saveDatabase(db, env);

    return json({
      success: true,
      token,
      user: sanitizeUser(user),
      expiresAt,
    });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/auth/me
  // ----------------------------------------------------
  if (pathname === '/api/auth/me' && method === 'GET') {
    if (!currentUser) {
      return errorJson('احراز هویت انجام نشده است.', 401);
    }
    return json({
      success: true,
      user: sanitizeUser(currentUser),
    });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/auth/logout
  // ----------------------------------------------------
  if (pathname === '/api/auth/logout' && method === 'POST') {
    if (authData?.session) {
      db.sessions = db.sessions.filter((s) => s.token !== authData.session.token);
      await saveDatabase(db, env);
    }
    return json({
      success: true,
      message: 'با موفقیت خارج شدید.',
    });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/auth/change-password
  // ----------------------------------------------------
  if (pathname === '/api/auth/change-password' && method === 'POST') {
    if (!currentUser) {
      return errorJson('احراز هویت انجام نشده است.', 401);
    }

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const { currentPassword, newPassword } = body;
    if (!currentPassword || !newPassword) {
      return errorJson('کلمه عبور فعلی و جدید الزامی هستند.');
    }
    if (newPassword.length < 6) {
      return errorJson('کلمه عبور جدید باید حداقل دارای ۶ کاراکتر باشد.');
    }

    if (!verifyWorkerPassword(currentPassword, currentUser)) {
      return errorJson('کلمه عبور فعلی نامعتبر است.');
    }

    // Update password
    try {
      const nodeCrypto = typeof require !== 'undefined' ? require('crypto') : null;
      if (nodeCrypto && typeof nodeCrypto.randomBytes === 'function') {
        const newSalt = nodeCrypto.randomBytes(16).toString('hex');
        const newHash = nodeCrypto.scryptSync(newPassword, newSalt, 64).toString('hex');
        currentUser.passwordHash = newHash;
        currentUser.salt = newSalt;
      }
    } catch {}

    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: 'PASSWORD_CHANGED',
      entityType: 'user',
      details: 'تغییر رمز عبور حساب کاربری',
      ip: clientIp,
      timestamp: new Date().toISOString(),
    });

    await saveDatabase(db, env);
    return json({ success: true, message: 'رمز عبور با موفقیت به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/businesses
  // ----------------------------------------------------
  if (pathname === '/api/businesses' && method === 'GET') {
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search');
    const status = url.searchParams.get('status');
    const includeDeleted = url.searchParams.get('includeDeleted') === 'true';

    let list = db.businesses.slice();

    if (!includeDeleted) {
      list = list.filter((b) => !b.isDeleted);
    }

    if (category && category !== 'all') {
      const targetCat = db.categories.find(
        (c) => c.id === category || c.slug === category || c.name === category
      );
      if (targetCat) {
        list = list.filter(
          (b) =>
            b.categoryId === targetCat.id ||
            b.categoryId === targetCat.slug ||
            b.categorySlug === targetCat.slug ||
            b.categoryId === category ||
            b.categoryName === targetCat.name
        );
      } else {
        list = list.filter((b) => b.categoryId === category || b.categorySlug === category);
      }
    }

    if (status) {
      list = list.filter((b) => b.status === status);
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.description?.toLowerCase().includes(q) ||
          b.address?.toLowerCase().includes(q) ||
          b.categoryName?.toLowerCase().includes(q)
      );
    }

    return json({
      success: true,
      count: list.length,
      businesses: list,
    });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/businesses/:id
  // ----------------------------------------------------
  const bizDetailMatch = pathname.match(/^\/api\/businesses\/([^/]+)$/);
  if (bizDetailMatch && method === 'GET') {
    const id = bizDetailMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) {
      return errorJson('کسب‌وکار مورد نظر یافت نشد.', 404);
    }
    return json({ success: true, business: biz });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/businesses (Create business)
  // ----------------------------------------------------
  if (pathname === '/api/businesses' && method === 'POST') {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (!body.name || !body.phone || !body.address || !body.categoryId) {
      return errorJson('نام کسب‌وکار، شماره تماس، آدرس و دسته‌بندی الزامی هستند.');
    }

    const isAdmin = !!currentUser;
    const assignedStatus = isAdmin && body.status ? body.status : (isAdmin ? 'approved' : 'pending');

    const newBiz: StoredBusiness = {
      id: 'biz-' + Date.now(),
      name: body.name.trim(),
      slug: body.slug || body.name.toLowerCase().replace(/[\s\W]+/g, '-'),
      categoryId: body.categoryId,
      categoryName: body.categoryName || '',
      categorySlug: body.categorySlug || '',
      phone: body.phone.trim(),
      address: body.address.trim(),
      description: body.description || '',
      rating: body.rating || 5.0,
      reviewCount: body.reviewCount || 1,
      isVerified: isAdmin ? (body.isVerified ?? false) : false,
      status: assignedStatus,
      lat: typeof body.lat === 'number' ? body.lat : 38.3980,
      lng: typeof body.lng === 'number' ? body.lng : 47.6710,
      isOpenNow: body.isOpenNow ?? true,
      workingHours: body.workingHours || '۹:۰۰ الی ۲۱:۰۰',
      image: body.image || '',
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      features: Array.isArray(body.features) ? body.features : [],
      isSampleData: false,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.businesses.unshift(newBiz);

    if (isAdmin) {
      db.auditLogs.unshift({
        id: 'log-' + Date.now(),
        userId: currentUser.id,
        username: currentUser.username,
        action: 'CREATE_BUSINESS',
        entityType: 'business',
        entityId: newBiz.id,
        details: `ثبت کسب‌وکار جدید: ${newBiz.name}`,
        ip: clientIp,
        timestamp: new Date().toISOString(),
      });
    }

    await saveDatabase(db, env);

    return json(
      {
        success: true,
        business: newBiz,
        message: isAdmin ? 'کسب‌وکار با موفقیت ثبت شد.' : 'درخواست ثبت کسب‌وکار شما با موفقیت دریافت شد و پس از بررسی منتشر خواهد شد.',
      },
      201
    );
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/businesses/:id
  // ----------------------------------------------------
  if (bizDetailMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizDetailMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson('کسب‌وکار یافت نشد.', 404);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    Object.assign(biz, body, { updatedAt: new Date().toISOString() });

    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_BUSINESS',
      entityType: 'business',
      entityId: biz.id,
      details: `ویرایش اطلاعات کسب‌وکار: ${biz.name}`,
      ip: clientIp,
      timestamp: new Date().toISOString(),
    });

    await saveDatabase(db, env);
    return json({ success: true, business: biz, message: 'اطلاعات با موفقیت به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: DELETE /api/businesses/:id (Soft Delete)
  // ----------------------------------------------------
  if (bizDetailMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizDetailMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson('کسب‌وکار یافت نشد.', 404);

    biz.isDeleted = true;
    biz.updatedAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: 'DELETE_BUSINESS',
      entityType: 'business',
      entityId: biz.id,
      details: `حذف موقت کسب‌وکار شناسه: ${biz.id}`,
      ip: clientIp,
      timestamp: new Date().toISOString(),
    });

    await saveDatabase(db, env);
    return json({ success: true, message: 'کسب‌وکار با موفقیت به سطل زباله منتقل شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/businesses/:id/restore
  // ----------------------------------------------------
  const bizRestoreMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/restore$/);
  if (bizRestoreMatch && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizRestoreMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson('کسب‌وکار یافت نشد.', 404);

    biz.isDeleted = false;
    biz.updatedAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: 'RESTORE_BUSINESS',
      entityType: 'business',
      entityId: biz.id,
      details: `بازیابی کسب‌وکار شناسه: ${biz.id}`,
      ip: clientIp,
      timestamp: new Date().toISOString(),
    });

    await saveDatabase(db, env);
    return json({ success: true, message: 'کسب‌وکار با موفقیت بازیابی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: PATCH /api/businesses/:id/status
  // ----------------------------------------------------
  const bizStatusMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/status$/);
  if (bizStatusMatch && method === 'PATCH') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizStatusMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson('کسب‌وکار یافت نشد.', 404);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (body.status) biz.status = body.status;
    if (typeof body.isVerified === 'boolean') biz.isVerified = body.isVerified;
    biz.updatedAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_STATUS',
      entityType: 'business',
      entityId: biz.id,
      details: `تغییر وضعیت کسب‌وکار ${biz.name} به ${biz.status}`,
      ip: clientIp,
      timestamp: new Date().toISOString(),
    });

    await saveDatabase(db, env);
    return json({ success: true, business: biz });
  }

  // ----------------------------------------------------
  // ROUTE: PATCH /api/businesses/:id/coordinates
  // ----------------------------------------------------
  const bizCoordMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/coordinates$/);
  if (bizCoordMatch && method === 'PATCH') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizCoordMatch[1];
    const biz = db.businesses.find((b) => b.id === id);
    if (!biz) return errorJson('کسب‌وکار یافت نشد.', 404);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (typeof body.lat !== 'number' || typeof body.lng !== 'number') {
      return errorJson('مختصات جغرافیایی نامعتبر است.');
    }

    biz.lat = body.lat;
    biz.lng = body.lng;
    biz.updatedAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: 'log-' + Date.now(),
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_COORDINATES',
      entityType: 'business',
      entityId: biz.id,
      details: `به‌روزرسانی موقعیت جغرافیایی ${biz.name}`,
      ip: clientIp,
      timestamp: new Date().toISOString(),
    });

    await saveDatabase(db, env);
    return json({ success: true, business: biz });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/categories
  // ----------------------------------------------------
  if (pathname === '/api/categories' && method === 'GET') {
    const list = db.categories.filter((c) => !c.isDeleted).map((c) => {
      const activeCount = db.businesses.filter(
        (b) =>
          !b.isDeleted &&
          (b.categoryId === c.id ||
           b.categoryId === c.slug ||
           b.categorySlug === c.slug ||
           b.categoryName === c.name)
      ).length;
      return { ...c, count: activeCount };
    });
    return json({ success: true, count: list.length, categories: list });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/categories
  // ----------------------------------------------------
  if (pathname === '/api/categories' && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (!body.name || !body.slug) {
      return errorJson('نام و شناسه دسته‌بندی الزامی هستند.');
    }

    const newCat: StoredCategory = {
      id: 'cat-' + Date.now(),
      name: body.name.trim(),
      slug: body.slug.trim(),
      iconName: body.iconName || 'Layers',
      count: 0,
      description: body.description || '',
      sortOrder: body.sortOrder || 0,
      isDeleted: false,
    };

    db.categories.push(newCat);
    await saveDatabase(db, env);

    return json({ success: true, category: newCat }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/categories/:id
  // ----------------------------------------------------
  const catDetailMatch = pathname.match(/^\/api\/categories\/([^/]+)$/);
  if (catDetailMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = catDetailMatch[1];
    const cat = db.categories.find((c) => c.id === id);
    if (!cat) return errorJson('دسته‌بندی یافت نشد.', 404);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    Object.assign(cat, body, { updatedAt: new Date().toISOString() });
    await saveDatabase(db, env);
    return json({ success: true, category: cat });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/attractions
  // ----------------------------------------------------
  if (pathname === '/api/attractions' && method === 'GET') {
    const list = db.attractions.filter((a) => !a.isDeleted);
    return json({ success: true, count: list.length, attractions: list });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/attractions
  // ----------------------------------------------------
  if (pathname === '/api/attractions' && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (!body.name || !body.description || typeof body.lat !== 'number' || typeof body.lng !== 'number') {
      return errorJson('اطلاعات جاذبه ناقص است.');
    }

    const newAttr: StoredAttraction = {
      id: 'attr-' + Date.now(),
      name: body.name.trim(),
      slug: body.slug || body.name.toLowerCase().replace(/[\s\W]+/g, '-'),
      description: body.description.trim(),
      lat: body.lat,
      lng: body.lng,
      image: body.image || '',
      category: body.category || 'طبیعی',
      rating: body.rating || 4.8,
      features: Array.isArray(body.features) ? body.features : [],
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      isDeleted: false,
      updatedAt: new Date().toISOString(),
    };

    db.attractions.push(newAttr);
    await saveDatabase(db, env);
    return json({ success: true, attraction: newAttr }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/attractions/:id
  // ----------------------------------------------------
  const attrDetailMatch = pathname.match(/^\/api\/attractions\/([^/]+)$/);
  if (attrDetailMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = attrDetailMatch[1];
    const attr = db.attractions.find((a) => a.id === id);
    if (!attr) return errorJson('جاذبه گردشگری یافت نشد.', 404);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    Object.assign(attr, body, { updatedAt: new Date().toISOString() });
    await saveDatabase(db, env);
    return json({ success: true, attraction: attr });
  }

  // ----------------------------------------------------
  // ROUTE: DELETE /api/attractions/:id
  // ----------------------------------------------------
  if (attrDetailMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = attrDetailMatch[1];
    const attr = db.attractions.find((a) => a.id === id);
    if (!attr) return errorJson('جاذبه گردشگری یافت نشد.', 404);

    attr.isDeleted = true;
    attr.updatedAt = new Date().toISOString();
    await saveDatabase(db, env);
    return json({ success: true, message: 'جاذبه گردشگری با موفقیت حذف شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/pages
  // ----------------------------------------------------
  if (pathname === '/api/pages' && method === 'GET') {
    return json({ success: true, pages: db.pages });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/pages/:slug
  // ----------------------------------------------------
  const pageSlugMatch = pathname.match(/^\/api\/pages\/([^/]+)$/);
  if (pageSlugMatch && method === 'GET') {
    const slug = pageSlugMatch[1];
    const page = db.pages.find((p) => p.slug === slug || p.id === slug);
    if (!page) return errorJson('صفحه مورد نظر یافت نشد.', 404);
    return json({ success: true, page });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/pages
  // ----------------------------------------------------
  if (pathname === '/api/pages' && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (!body.title || !body.slug) {
      return errorJson('عنوان و آدرس صفحه الزامی هستند.');
    }

    const newPage: PageRecord = {
      id: 'page-' + Date.now(),
      slug: body.slug.trim(),
      title: body.title.trim(),
      content: body.content || '',
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
      isPublished: body.isPublished ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.pages.push(newPage);
    await saveDatabase(db, env);
    return json({ success: true, page: newPage }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/pages/:id
  // ----------------------------------------------------
  if (pageSlugMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = pageSlugMatch[1];
    const page = db.pages.find((p) => p.id === id || p.slug === id);
    if (!page) return errorJson('صفحه یافت نشد.', 404);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    Object.assign(page, body, { updatedAt: new Date().toISOString() });
    await saveDatabase(db, env);
    return json({ success: true, page });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/media
  // ----------------------------------------------------
  if (pathname === '/api/media' && method === 'GET') {
    return json({ success: true, media: db.media });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/media/upload
  // ----------------------------------------------------
  if (pathname === '/api/media/upload' && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const { filename, dataBase64, mimeType, altText } = body;
    if (!dataBase64 || !filename) {
      return errorJson('اطلاعات فایل ارسالی نامعتبر است.');
    }

    const cleanFilename = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '')}`;

    // If data URL, we can store it directly or write to disk if node is available
    let publicUrl = dataBase64.startsWith('data:') ? dataBase64 : `data:${mimeType || 'image/jpeg'};base64,${dataBase64}`;

    if (typeof process !== 'undefined' && process.versions?.node && typeof require !== 'undefined') {
      try {
        const fs = require('fs');
        const path = require('path');
        const uploadDir = path.resolve(process.cwd(), 'public/uploads');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        const filePath = path.join(uploadDir, cleanFilename);
        const rawBase64 = dataBase64.replace(/^data:image\/\w+;base64,/, '');
        fs.writeFileSync(filePath, Buffer.from(rawBase64, 'base64'));
        publicUrl = `/uploads/${cleanFilename}`;
      } catch (e) {
        console.warn('[CoreApi Media] Node disk write skipped:', e);
      }
    }

    const mediaItem: MediaRecord = {
      id: 'med-' + Date.now(),
      filename: cleanFilename,
      url: publicUrl,
      size: dataBase64.length,
      mimeType: mimeType || 'image/jpeg',
      altText: altText || filename,
      uploadedAt: new Date().toISOString(),
    };

    db.media.unshift(mediaItem);
    await saveDatabase(db, env);
    return json({ success: true, media: mediaItem }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: DELETE /api/media/:id
  // ----------------------------------------------------
  const mediaDetailMatch = pathname.match(/^\/api\/media\/([^/]+)$/);
  if (mediaDetailMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = mediaDetailMatch[1];
    db.media = db.media.filter((m) => m.id !== id);
    await saveDatabase(db, env);
    return json({ success: true, message: 'رسانه با موفقیت حذف شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/stats
  // ----------------------------------------------------
  if (pathname === '/api/stats' && method === 'GET') {
    const activeBusinesses = db.businesses.filter((b) => !b.isDeleted);
    return json({
      success: true,
      stats: {
        totalBusinesses: activeBusinesses.length,
        pendingCount: activeBusinesses.filter((b) => b.status === 'pending').length,
        verifiedCount: activeBusinesses.filter((b) => b.isVerified).length,
        totalCategories: db.categories.filter((c) => !c.isDeleted).length,
        totalAttractions: db.attractions.filter((a) => !a.isDeleted).length,
        totalPages: db.pages.length,
        totalMedia: db.media.length,
        lastUpdated: db.lastUpdated,
      },
    });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/audit-logs
  // ----------------------------------------------------
  if (pathname === '/api/audit-logs' && method === 'GET') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const limit = parseInt(url.searchParams.get('limit') || '50', 10);
    return json({ success: true, logs: db.auditLogs.slice(0, limit) });
  }

  // ----------------------------------------------------
  // Unknown /api route
  // ----------------------------------------------------
  return errorJson(`مسیر API مورد نظر یافت نشد: ${method} ${pathname}`, 404);
}
