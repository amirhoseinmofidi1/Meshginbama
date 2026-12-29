import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Business, Category, Attraction } from '../src/types';
import { INITIAL_BUSINESSES } from '../src/data/businesses';
import { CATEGORIES } from '../src/data/categories';
import { ATTRACTIONS } from '../src/data/attractions';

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

export interface StoredBusiness extends Business {
  isDeleted?: boolean;
  updatedAt?: string;
}

export interface StoredCategory extends Category {
  sortOrder?: number;
  imageUrl?: string;
  isFeatured?: boolean;
  isDeleted?: boolean;
  updatedAt?: string;
}

export interface StoredAttraction extends Attraction {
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
  entityType: 'business' | 'category' | 'attraction' | 'page' | 'media' | 'user' | 'auth';
  entityId?: string;
  details: string;
  ip?: string;
  timestamp: string;
}

export interface DatabaseSchema {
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

const DATA_DIR = path.resolve(process.cwd(), 'server/data');
const DB_FILE = path.resolve(DATA_DIR, 'database.json');
const BACKUP_FILE = path.resolve(DATA_DIR, 'database.backup.json');

// Password security helper functions
export function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  try {
    if (!hash || !salt || typeof hash !== 'string' || typeof salt !== 'string') {
      return false;
    }
    const verifyHash = crypto.scryptSync(password, salt, 64).toString('hex');
    const hashBuf = Buffer.from(hash, 'hex');
    const verifyBuf = Buffer.from(verifyHash, 'hex');
    if (hashBuf.length !== verifyBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(hashBuf, verifyBuf);
  } catch {
    return false;
  }
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

class DatabaseManager {
  private data: DatabaseSchema;
  private isSaving = false;
  private savePending = false;

  constructor() {
    this.ensureDirectoryExists();
    this.data = this.loadDatabase();
  }

  private ensureDirectoryExists() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadDatabase(): DatabaseSchema {
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        console.log(`[Database] Loaded persistent database with ${parsed.businesses?.length || 0} businesses.`);
        return parsed;
      } catch (err) {
        console.error('[Database] Error reading database.json, attempting backup recovery...', err);
        if (fs.existsSync(BACKUP_FILE)) {
          const rawBackup = fs.readFileSync(BACKUP_FILE, 'utf-8');
          return JSON.parse(rawBackup);
        }
      }
    }

    console.log('[Database] Database file not found or empty. Initializing new database with seed data...');
    const initialDb = this.createInitialDatabase();
    this.writeSync(initialDb);
    return initialDb;
  }

  private createInitialDatabase(): DatabaseSchema {
    // Initial super admin credentials
    // Security: Default password fallback is only permitted in local development
    const isProduction = process.env.NODE_ENV === 'production';
    const isExplicitDevAllowed = process.env.ALLOW_DEV_FALLBACK_AUTH === 'true' || !isProduction;

    let adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
    if (!adminPassword) {
      if (isExplicitDevAllowed) {
        adminPassword = process.env.DEV_ADMIN_PASSWORD || 'Meshgin1405@Admin';
      } else {
        adminPassword = crypto.randomBytes(32).toString('hex');
        console.warn('[Database] Initializing production database without ADMIN_INITIAL_PASSWORD. Generated random unguessable password.');
      }
    }
    const { hash, salt } = hashPassword(adminPassword);

    const initialAdmin: UserRecord = {
      id: 'usr-admin-1',
      username: 'admin',
      name: 'امیرحسین مفیدی (مدیر ارشد پورتال)',
      email: 'admin@meshginbama.ir',
      role: 'superadmin',
      passwordHash: hash,
      salt: salt,
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      isActive: true,
    };

    const initialPages: PageRecord[] = [
      {
        id: 'page-about',
        slug: 'about',
        title: 'درباره مشگین‌باما',
        content: 'پورتال جامع مشگین‌باما با هدف معرفی شفاف و دیجیتال اصناف، خدمات رفاهی و پتانسیل‌های بی‌نظیر طبیعی و تاریخی شهرستان مشگین‌شهر بنیان‌گذاری شده است.',
        seoTitle: 'درباره پورتال مشگین‌باما | مرجع اطلاعات شهری مشگین‌شهر',
        seoDescription: 'آشنایی با رسالت، تیم مدیریت و اهداف پورتال مشگین‌باما در حمایت از اصناف و گردشگری سبلان.',
        isPublished: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'page-terms',
        slug: 'terms',
        title: 'قوانین و شرایط استفاده',
        content: 'تمامی اطلاعات کسب‌وکارهای نشان‌دار توسط تیم میدانی مشگین‌باما راستی‌آزمایی شده و هرگونه سوءاستفاده یا انتشار اطلاعات خلاف واقع پیگرد قانونی دارد.',
        seoTitle: 'قوانین و شرایط ثبت کسب‌وکار در مشگین‌باما',
        seoDescription: 'ضوابط احراز هویت مشاغل و دستورالعمل‌های عمومی سایت مشگین‌باما.',
        isPublished: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'page-contact',
        slug: 'contact',
        title: 'تماس با مدیریت',
        content: 'جهت پشتیبانی، ثبت تبلیغات بنری و هماهنگی‌های مدیریتی با شماره ۰۹۳۰۷۷۰۵۴۱۵ تماس حاصل فرمایید.',
        seoTitle: 'تماس با ما | پشتیبانی پورتال مشگین‌باما',
        seoDescription: 'شماره تماس مستقیم مدیریت و راه‌های ارتباطی با پشتیبانی سایت مشگین‌باما.',
        isPublished: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ];

    // Map existing categories with sortOrder
    const storedCategories: StoredCategory[] = CATEGORIES.map((cat, index) => ({
      ...cat,
      sortOrder: index + 1,
      isFeatured: index < 8,
      isDeleted: false,
      updatedAt: new Date().toISOString(),
    }));

    // Map existing businesses with isDeleted: false
    const storedBusinesses: StoredBusiness[] = INITIAL_BUSINESSES.map((b) => ({
      ...b,
      isDeleted: false,
      updatedAt: new Date().toISOString(),
    }));

    // Map attractions with isDeleted: false
    const storedAttractions: StoredAttraction[] = ATTRACTIONS.map((a) => ({
      ...a,
      gallery: [a.image],
      isDeleted: false,
      updatedAt: new Date().toISOString(),
    }));

    return {
      version: 1,
      lastUpdated: new Date().toISOString(),
      users: [initialAdmin],
      sessions: [],
      businesses: storedBusinesses,
      categories: storedCategories,
      attractions: storedAttractions,
      pages: initialPages,
      media: [],
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          userId: 'system',
          username: 'سیستم',
          action: 'DB_INITIALIZED',
          entityType: 'auth',
          details: 'پایگاه داده اولیه مشگین‌باما با موفقیت راه‌اندازی و اطلاعات پایه بارگذاری شدند.',
          timestamp: new Date().toISOString(),
        }
      ],
    };
  }

  // Atomic write to prevent file corruption
  private writeSync(data: DatabaseSchema) {
    this.ensureDirectoryExists();
    const tempFile = `${DB_FILE}.${Date.now()}.tmp`;
    const json = JSON.stringify(data, null, 2);
    
    fs.writeFileSync(tempFile, json, 'utf-8');
    fs.renameSync(tempFile, DB_FILE);

    // Also update periodic backup
    try {
      fs.writeFileSync(BACKUP_FILE, json, 'utf-8');
    } catch (e) {
      // Ignore backup error if temporary disk lock
    }
  }

  private persist() {
    this.data.lastUpdated = new Date().toISOString();
    if (this.isSaving) {
      this.savePending = true;
      return;
    }

    this.isSaving = true;
    try {
      this.writeSync(this.data);
    } catch (err) {
      console.error('[Database] Failed to write database:', err);
    } finally {
      this.isSaving = false;
      if (this.savePending) {
        this.savePending = false;
        this.persist();
      }
    }
  }

  // ==================== AUTH & USERS ====================
  public findUserByUsername(username: string): UserRecord | undefined {
    return this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase().trim());
  }

  public findUserById(id: string): UserRecord | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public getAllUsers(): Omit<UserRecord, 'passwordHash' | 'salt'>[] {
    return this.data.users.map(({ passwordHash, salt, ...safeUser }) => safeUser);
  }

  public updateUserPassword(userId: string, newPassword: string): boolean {
    const user = this.data.users.find(u => u.id === userId);
    if (!user) return false;
    const { hash, salt } = hashPassword(newPassword);
    user.passwordHash = hash;
    user.salt = salt;
    this.persist();
    return true;
  }

  public updateUserLastLogin(userId: string) {
    const user = this.data.users.find(u => u.id === userId);
    if (user) {
      user.lastLoginAt = new Date().toISOString();
      this.persist();
    }
  }

  public createUser(userData: {
    username: string;
    name: string;
    email: string;
    role: 'superadmin' | 'admin' | 'editor';
    password: string;
  }): Omit<UserRecord, 'passwordHash' | 'salt'> {
    const { hash, salt } = hashPassword(userData.password);
    const newUser: UserRecord = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      username: userData.username.toLowerCase().trim(),
      name: userData.name.trim(),
      email: userData.email.trim(),
      role: userData.role,
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      isActive: true,
    };
    this.data.users.push(newUser);
    this.persist();

    const { passwordHash, salt: _, ...safeUser } = newUser;
    return safeUser;
  }

  // ==================== SESSIONS ====================
  public createSession(userId: string, ip?: string, userAgent?: string): SessionRecord | null {
    const user = this.findUserById(userId);
    if (!user || !user.isActive) return null;

    // Session duration: 7 days
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const token = generateToken();

    const session: SessionRecord = {
      token,
      userId: user.id,
      username: user.username,
      role: user.role,
      createdAt: new Date().toISOString(),
      expiresAt,
      ip,
      userAgent,
    };

    // Clean up expired sessions for this user
    this.data.sessions = this.data.sessions.filter(s => 
      s.userId !== user.id || new Date(s.expiresAt) > new Date()
    );

    this.data.sessions.push(session);
    this.persist();
    return session;
  }

  public getSession(token: string): (SessionRecord & { user: Omit<UserRecord, 'passwordHash' | 'salt'> }) | null {
    const session = this.data.sessions.find(s => s.token === token);
    if (!session) return null;

    if (new Date(session.expiresAt) < new Date()) {
      this.removeSession(token);
      return null;
    }

    const user = this.findUserById(session.userId);
    if (!user || !user.isActive) {
      this.removeSession(token);
      return null;
    }

    const { passwordHash, salt, ...safeUser } = user;
    return { ...session, user: safeUser };
  }

  public removeSession(token: string) {
    this.data.sessions = this.data.sessions.filter(s => s.token !== token);
    this.persist();
  }

  // ==================== BUSINESSES ====================
  public getBusinesses(options: { 
    includeDeleted?: boolean; 
    status?: string; 
    category?: string; 
    search?: string;
  } = {}): StoredBusiness[] {
    let list = this.data.businesses;

    if (!options.includeDeleted) {
      list = list.filter(b => !b.isDeleted);
    }

    if (options.status) {
      list = list.filter(b => b.status === options.status);
    }

    if (options.category && options.category !== 'all') {
      list = list.filter(b => b.categoryId === options.category);
    }

    if (options.search) {
      const q = options.search.toLowerCase().trim();
      list = list.filter(b => 
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.neighborhood.toLowerCase().includes(q)
      );
    }

    return list;
  }

  public getBusinessById(id: string): StoredBusiness | undefined {
    return this.data.businesses.find(b => b.id === id);
  }

  public addBusiness(biz: Omit<StoredBusiness, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): StoredBusiness {
    const now = new Date().toISOString();
    const newBiz: StoredBusiness = {
      ...biz,
      id: biz.id || `biz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
      isDeleted: false,
    };

    this.data.businesses.unshift(newBiz);
    this.updateCategoryCount(newBiz.categoryId);
    this.persist();
    return newBiz;
  }

  public updateBusiness(id: string, updates: Partial<StoredBusiness>): StoredBusiness | null {
    const index = this.data.businesses.findIndex(b => b.id === id);
    if (index === -1) return null;

    const oldCat = this.data.businesses[index].categoryId;
    const updated: StoredBusiness = {
      ...this.data.businesses[index],
      ...updates,
      id, // Preserve id
      updatedAt: new Date().toISOString(),
    };

    this.data.businesses[index] = updated;

    if (updates.categoryId && updates.categoryId !== oldCat) {
      this.updateCategoryCount(oldCat);
      this.updateCategoryCount(updates.categoryId);
    }

    this.persist();
    return updated;
  }

  public softDeleteBusiness(id: string): boolean {
    const biz = this.data.businesses.find(b => b.id === id);
    if (!biz) return false;
    biz.isDeleted = true;
    biz.updatedAt = new Date().toISOString();
    this.updateCategoryCount(biz.categoryId);
    this.persist();
    return true;
  }

  public restoreBusiness(id: string): boolean {
    const biz = this.data.businesses.find(b => b.id === id);
    if (!biz) return false;
    biz.isDeleted = false;
    biz.updatedAt = new Date().toISOString();
    this.updateCategoryCount(biz.categoryId);
    this.persist();
    return true;
  }

  public permanentDeleteBusiness(id: string): boolean {
    const index = this.data.businesses.findIndex(b => b.id === id);
    if (index === -1) return false;
    const catId = this.data.businesses[index].categoryId;
    this.data.businesses.splice(index, 1);
    this.updateCategoryCount(catId);
    this.persist();
    return true;
  }

  private updateCategoryCount(catId: string) {
    const count = this.data.businesses.filter(b => b.categoryId === catId && !b.isDeleted && b.status === 'approved').length;
    const cat = this.data.categories.find(c => c.id === catId);
    if (cat) {
      cat.count = count;
    }
  }

  // ==================== CATEGORIES ====================
  public getCategories(includeDeleted = false): StoredCategory[] {
    const cats = includeDeleted ? this.data.categories : this.data.categories.filter(c => !c.isDeleted);
    return [...cats].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }

  public getCategoryById(id: string): StoredCategory | undefined {
    return this.data.categories.find(c => c.id === id);
  }

  public addCategory(cat: Omit<StoredCategory, 'id'> & { id?: string }): StoredCategory {
    const newCat: StoredCategory = {
      ...cat,
      id: cat.id || `cat-${Date.now()}`,
      count: 0,
      sortOrder: cat.sortOrder ?? (this.data.categories.length + 1),
      isDeleted: false,
      updatedAt: new Date().toISOString(),
    };
    this.data.categories.push(newCat);
    this.persist();
    return newCat;
  }

  public updateCategory(id: string, updates: Partial<StoredCategory>): StoredCategory | null {
    const index = this.data.categories.findIndex(c => c.id === id);
    if (index === -1) return null;
    this.data.categories[index] = {
      ...this.data.categories[index],
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return this.data.categories[index];
  }

  // ==================== ATTRACTIONS ====================
  public getAttractions(includeDeleted = false): StoredAttraction[] {
    return includeDeleted ? this.data.attractions : this.data.attractions.filter(a => !a.isDeleted);
  }

  public getAttractionById(id: string): StoredAttraction | undefined {
    return this.data.attractions.find(a => a.id === id);
  }

  public addAttraction(attr: Omit<StoredAttraction, 'id'> & { id?: string }): StoredAttraction {
    const newAttr: StoredAttraction = {
      ...attr,
      id: attr.id || `attr-${Date.now()}`,
      gallery: attr.gallery || [attr.image],
      isDeleted: false,
      updatedAt: new Date().toISOString(),
    };
    this.data.attractions.push(newAttr);
    this.persist();
    return newAttr;
  }

  public updateAttraction(id: string, updates: Partial<StoredAttraction>): StoredAttraction | null {
    const index = this.data.attractions.findIndex(a => a.id === id);
    if (index === -1) return null;
    this.data.attractions[index] = {
      ...this.data.attractions[index],
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return this.data.attractions[index];
  }

  public deleteAttraction(id: string): boolean {
    const attr = this.data.attractions.find(a => a.id === id);
    if (!attr) return false;
    attr.isDeleted = true;
    attr.updatedAt = new Date().toISOString();
    this.persist();
    return true;
  }

  // ==================== PAGES ====================
  public getPages(): PageRecord[] {
    return this.data.pages;
  }

  public getPageBySlug(slug: string): PageRecord | undefined {
    return this.data.pages.find(p => p.slug === slug);
  }

  public addPage(page: Omit<PageRecord, 'id' | 'createdAt' | 'updatedAt'>): PageRecord {
    const now = new Date().toISOString();
    const newPage: PageRecord = {
      ...page,
      id: `page-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    this.data.pages.push(newPage);
    this.persist();
    return newPage;
  }

  public updatePage(id: string, updates: Partial<PageRecord>): PageRecord | null {
    const index = this.data.pages.findIndex(p => p.id === id);
    if (index === -1) return null;
    this.data.pages[index] = {
      ...this.data.pages[index],
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return this.data.pages[index];
  }

  // ==================== MEDIA ====================
  public getMedia(): MediaRecord[] {
    return [...this.data.media].sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  }

  public addMedia(media: Omit<MediaRecord, 'id' | 'uploadedAt'>): MediaRecord {
    const newMedia: MediaRecord = {
      ...media,
      id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      uploadedAt: new Date().toISOString(),
    };
    this.data.media.unshift(newMedia);
    this.persist();
    return newMedia;
  }

  public deleteMedia(id: string): boolean {
    const index = this.data.media.findIndex(m => m.id === id);
    if (index === -1) return false;
    this.data.media.splice(index, 1);
    this.persist();
    return true;
  }

  // ==================== AUDIT LOGS ====================
  public addAuditLog(entry: Omit<AuditLogRecord, 'id' | 'timestamp'>) {
    const log: AuditLogRecord = {
      ...entry,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    this.data.auditLogs.unshift(log);
    // Keep max 500 audit logs
    if (this.data.auditLogs.length > 500) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 500);
    }
    this.persist();
  }

  public getAuditLogs(limit = 100): AuditLogRecord[] {
    return this.data.auditLogs.slice(0, limit);
  }

  // ==================== STATS ====================
  public getStats() {
    const activeBusinesses = this.data.businesses.filter(b => !b.isDeleted && b.status === 'approved');
    const pendingBusinesses = this.data.businesses.filter(b => !b.isDeleted && b.status === 'pending');
    const verifiedBusinesses = activeBusinesses.filter(b => b.isVerified);

    return {
      totalBusinesses: activeBusinesses.length,
      pendingCount: pendingBusinesses.length,
      verifiedCount: verifiedBusinesses.length,
      totalCategories: this.data.categories.filter(c => !c.isDeleted).length,
      totalAttractions: this.data.attractions.filter(a => !a.isDeleted).length,
      totalPages: this.data.pages.length,
      totalMedia: this.data.media.length,
      lastUpdated: this.data.lastUpdated,
    };
  }
}

export const db = new DatabaseManager();
