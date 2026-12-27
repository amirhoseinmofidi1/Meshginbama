import { Router, Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { db, verifyPassword } from './db';

export const apiRouter = Router();

// Middleware: Extract user session from Authorization header
export interface AuthenticatedRequest extends Request {
  user?: any;
  sessionToken?: string;
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next();
  }

  const parts = authHeader.split(' ');
  if (parts.length === 2 && (parts[0] === 'Bearer' || parts[0] === 'Token')) {
    const token = parts[1];
    const sessionData = db.getSession(token);
    if (sessionData) {
      req.user = sessionData.user;
      req.sessionToken = token;
    }
  }

  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'احراز هویت انجام نشده است. لطفاً ابتدا وارد حساب کاربری مدیریت شوید.',
    });
  }
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'superadmin')) {
    return res.status(403).json({
      success: false,
      error: 'دسترسی غیرمجاز. شما مجوز انجام این عملیات را ندارید.',
    });
  }
  next();
}

export function requireSuperAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'superadmin') {
    return res.status(403).json({
      success: false,
      error: 'این عملیات منحصراً در اختیار مدیر ارشد سیستم است.',
    });
  }
  next();
}

// Attach auth middleware to all api routes
apiRouter.use(authMiddleware);

// ==========================================
// 1. HEALTH CHECK
// ==========================================
apiRouter.get('/health', (req: Request, res: Response) => {
  const stats = db.getStats();
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'meshginbama-cms-core',
    version: '1.0.0',
    database: {
      status: 'connected',
      stats,
    },
  });
});

// ==========================================
// 2. AUTHENTICATION & PROFILE
// ==========================================

// Login endpoint with rate-limiting safeguard
const loginAttempts = new Map<string, { count: number; blockedUntil: number }>();

apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { username, password } = req.body;
  const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'unknown';

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      error: 'نام کاربری و کلمه عبور الزامی هستند.',
    });
  }

  // Check login throttling
  const attemptInfo = loginAttempts.get(clientIp);
  if (attemptInfo && attemptInfo.blockedUntil > Date.now()) {
    const remainingSeconds = Math.ceil((attemptInfo.blockedUntil - Date.now()) / 1000);
    return res.status(429).json({
      success: false,
      error: `به دلیل تلاش‌های ناموفق متوالی، لطفاً ${remainingSeconds} ثانیه صبر کرده و مجدداً تلاش فرمایید.`,
    });
  }

  const user = db.findUserByUsername(username);
  if (!user || !user.isActive) {
    // Record failed attempt
    const count = (attemptInfo?.count || 0) + 1;
    const blockedUntil = count >= 5 ? Date.now() + 60 * 1000 : 0;
    loginAttempts.set(clientIp, { count, blockedUntil });

    return res.status(401).json({
      success: false,
      error: 'نام کاربری یا رمز عبور اشتباه است.',
    });
  }

  const isPasswordValid = verifyPassword(password, user.passwordHash, user.salt);
  if (!isPasswordValid) {
    const count = (attemptInfo?.count || 0) + 1;
    const blockedUntil = count >= 5 ? Date.now() + 60 * 1000 : 0;
    loginAttempts.set(clientIp, { count, blockedUntil });

    db.addAuditLog({
      userId: user.id,
      username: user.username,
      action: 'LOGIN_FAILED',
      entityType: 'auth',
      details: `تلاش ناموفق برای ورود به سیستم از IP: ${clientIp}`,
      ip: clientIp,
    });

    return res.status(401).json({
      success: false,
      error: 'نام کاربری یا رمز عبور اشتباه است.',
    });
  }

  // Successful login: reset attempts
  loginAttempts.delete(clientIp);

  const userAgent = req.headers['user-agent'] || 'unknown';
  const session = db.createSession(user.id, clientIp, userAgent);
  db.updateUserLastLogin(user.id);

  db.addAuditLog({
    userId: user.id,
    username: user.username,
    action: 'LOGIN_SUCCESS',
    entityType: 'auth',
    details: `ورود موفق به پنل مدیریت مشگین‌باما`,
    ip: clientIp,
  });

  const { passwordHash, salt, ...safeUser } = user;

  res.json({
    success: true,
    token: session?.token,
    user: safeUser,
    expiresAt: session?.expiresAt,
  });
});

apiRouter.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    user: req.user,
  });
});

apiRouter.post('/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (req.sessionToken) {
    db.removeSession(req.sessionToken);
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'LOGOUT',
    entityType: 'auth',
    details: 'خروج از حساب مدیریت',
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({
    success: true,
    message: 'با موفقیت خارج شدید.',
  });
});

apiRouter.post('/auth/change-password', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      error: 'کلمه عبور فعلی و جدید الزامی هستند.',
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'کلمه عبور جدید باید حداقل دارای ۶ کاراکتر باشد.',
    });
  }

  const user = db.findUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, error: 'کاربر یافت نشد.' });
  }

  const isCurrentValid = verifyPassword(currentPassword, user.passwordHash, user.salt);
  if (!isCurrentValid) {
    return res.status(400).json({
      success: false,
      error: 'کلمه عبور فعلی نامعتبر است.',
    });
  }

  db.updateUserPassword(user.id, newPassword);

  db.addAuditLog({
    userId: user.id,
    username: user.username,
    action: 'PASSWORD_CHANGED',
    entityType: 'user',
    details: 'تغییر موفقیت‌آمیز رمز عبور حساب کاربری',
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({
    success: true,
    message: 'رمز عبور با موفقیت به‌روزرسانی شد.',
  });
});

// Admin User Management (Super Admin)
apiRouter.get('/auth/users', requireSuperAdmin, (req: Request, res: Response) => {
  res.json({
    success: true,
    users: db.getAllUsers(),
  });
});

apiRouter.post('/auth/users', requireSuperAdmin, (req: AuthenticatedRequest, res: Response) => {
  const { username, name, email, role, password } = req.body;

  if (!username || !name || !email || !role || !password) {
    return res.status(400).json({
      success: false,
      error: 'تمامی فیلدها برای ساخت مدیر جدید الزامی هستند.',
    });
  }

  if (db.findUserByUsername(username)) {
    return res.status(400).json({
      success: false,
      error: 'این نام کاربری قبلاً ثبت شده است.',
    });
  }

  const newUser = db.createUser({ username, name, email, role, password });

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'CREATE_USER',
    entityType: 'user',
    entityId: newUser.id,
    details: `ایجاد حساب مدیر جدید (${newUser.name} - ${newUser.role})`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.status(201).json({
    success: true,
    user: newUser,
  });
});

// ==========================================
// 3. BUSINESSES API
// ==========================================

apiRouter.get('/businesses', (req: Request, res: Response) => {
  const { category, search, status, includeDeleted } = req.query;

  const businesses = db.getBusinesses({
    category: category as string,
    search: search as string,
    status: status as string,
    includeDeleted: includeDeleted === 'true',
  });

  res.json({
    success: true,
    count: businesses.length,
    businesses,
  });
});

apiRouter.get('/businesses/:id', (req: Request, res: Response) => {
  const biz = db.getBusinessById(req.params.id);
  if (!biz) {
    return res.status(404).json({ success: false, error: 'کسب‌وکار مورد نظر یافت نشد.' });
  }
  res.json({ success: true, business: biz });
});

// Create business (Public submission or Admin direct creation)
apiRouter.post('/businesses', (req: AuthenticatedRequest, res: Response) => {
  const body = req.body;

  if (!body.name || !body.phone || !body.address || !body.categoryId) {
    return res.status(400).json({
      success: false,
      error: 'نام کسب‌وکار، شماره تماس، آدرس و دسته‌بندی الزامی هستند.',
    });
  }

  const isAdmin = !!req.user;
  const status = isAdmin && body.status ? body.status : (isAdmin ? 'approved' : 'pending');

  const created = db.addBusiness({
    ...body,
    status,
    isVerified: isAdmin ? (body.isVerified ?? false) : false,
    rating: body.rating || 5.0,
    reviewCount: body.reviewCount || 1,
    isOpenNow: body.isOpenNow ?? true,
    isSampleData: false,
    features: Array.isArray(body.features) ? body.features : [],
  });

  if (isAdmin) {
    db.addAuditLog({
      userId: req.user.id,
      username: req.user.username,
      action: 'CREATE_BUSINESS',
      entityType: 'business',
      entityId: created.id,
      details: `ثبت کسب‌وکار جدید: ${created.name}`,
      ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
    });
  }

  res.status(201).json({
    success: true,
    business: created,
    message: isAdmin ? 'کسب‌وکار با موفقیت ثبت شد.' : 'درخواست ثبت کسب‌وکار شما با موفقیت دریافت شد و پس از بررسی منتشر خواهد شد.',
  });
});

// Update business (Admin only)
apiRouter.put('/businesses/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updateBusiness(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'کسب‌وکار یافت نشد.' });
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'UPDATE_BUSINESS',
    entityType: 'business',
    entityId: updated.id,
    details: `ویرایش اطلاعات کسب‌وکار: ${updated.name}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({
    success: true,
    business: updated,
    message: 'اطلاعات با موفقیت به‌روزرسانی شد.',
  });
});

// Soft Delete (Admin only)
apiRouter.delete('/businesses/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const success = db.softDeleteBusiness(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: 'کسب‌وکار یافت نشد.' });
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'DELETE_BUSINESS',
    entityType: 'business',
    entityId: req.params.id,
    details: `حذف موقت کسب‌وکار شناسه: ${req.params.id}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({
    success: true,
    message: 'کسب‌وکار با موفقیت به سطل زباله منتقل شد و قابل بازیابی است.',
  });
});

// Restore Business (Admin only)
apiRouter.post('/businesses/:id/restore', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const success = db.restoreBusiness(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: 'کسب‌وکار یافت نشد.' });
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'RESTORE_BUSINESS',
    entityType: 'business',
    entityId: req.params.id,
    details: `بازیابی کسب‌وکار شناسه: ${req.params.id}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({
    success: true,
    message: 'کسب‌وکار با موفقیت بازیابی شد.',
  });
});

// Update Status (Admin only)
apiRouter.patch('/businesses/:id/status', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { status, isVerified } = req.body;
  const updates: any = {};
  if (status) updates.status = status;
  if (typeof isVerified === 'boolean') updates.isVerified = isVerified;

  const updated = db.updateBusiness(req.params.id, updates);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'کسب‌وکار یافت نشد.' });
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'UPDATE_STATUS',
    entityType: 'business',
    entityId: updated.id,
    details: `تغییر وضعیت کسب‌وکار ${updated.name} به ${status}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({
    success: true,
    business: updated,
  });
});

// Update Coordinates (Admin only)
apiRouter.patch('/businesses/:id/coordinates', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { lat, lng } = req.body;
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return res.status(400).json({ success: false, error: 'مختصات جغرافیایی نامعتبر است.' });
  }

  const updated = db.updateBusiness(req.params.id, { lat, lng });
  if (!updated) {
    return res.status(404).json({ success: false, error: 'کسب‌وکار یافت نشد.' });
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'UPDATE_COORDINATES',
    entityType: 'business',
    entityId: updated.id,
    details: `به‌روزرسانی موقعیت جغرافیایی ${updated.name} به (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({
    success: true,
    business: updated,
  });
});

// ==========================================
// 4. CATEGORIES API
// ==========================================

apiRouter.get('/categories', (req: Request, res: Response) => {
  const categories = db.getCategories();
  res.json({
    success: true,
    count: categories.length,
    categories,
  });
});

apiRouter.post('/categories', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { name, slug, iconName, description, sortOrder } = req.body;
  if (!name || !slug) {
    return res.status(400).json({ success: false, error: 'نام و شناسه دسته‌بندی الزامی هستند.' });
  }

  const created = db.addCategory({
    name,
    slug,
    iconName: iconName || 'Layers',
    description: description || '',
    sortOrder: sortOrder || 0,
    count: 0,
  });

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'CREATE_CATEGORY',
    entityType: 'category',
    entityId: created.id,
    details: `ایجاد دسته‌بندی جدید: ${created.name}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.status(201).json({ success: true, category: created });
});

apiRouter.put('/categories/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updateCategory(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'دسته‌بندی یافت نشد.' });
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'UPDATE_CATEGORY',
    entityType: 'category',
    entityId: updated.id,
    details: `ویرایش دسته‌بندی: ${updated.name}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({ success: true, category: updated });
});

// ==========================================
// 5. ATTRACTIONS API
// ==========================================

apiRouter.get('/attractions', (req: Request, res: Response) => {
  const attractions = db.getAttractions();
  res.json({
    success: true,
    count: attractions.length,
    attractions,
  });
});

apiRouter.post('/attractions', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const body = req.body;
  if (!body.name || !body.description || !body.lat || !body.lng) {
    return res.status(400).json({ success: false, error: 'اطلاعات جاذبه گردشگری ناقص است.' });
  }

  const created = db.addAttraction(body);

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'CREATE_ATTRACTION',
    entityType: 'attraction',
    entityId: created.id,
    details: `ثبت جاذبه گردشگری جدید: ${created.name}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.status(201).json({ success: true, attraction: created });
});

apiRouter.put('/attractions/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updateAttraction(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'جاذبه گردشگری یافت نشد.' });
  }

  db.addAuditLog({
    userId: req.user.id,
    username: req.user.username,
    action: 'UPDATE_ATTRACTION',
    entityType: 'attraction',
    entityId: updated.id,
    details: `ویرایش جاذبه گردشگری: ${updated.name}`,
    ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
  });

  res.json({ success: true, attraction: updated });
});

apiRouter.delete('/attractions/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const success = db.deleteAttraction(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: 'جاذبه گردشگری یافت نشد.' });
  }

  res.json({ success: true, message: 'جاذبه گردشگری با موفقیت حذف شد.' });
});

// ==========================================
// 6. PAGES API (CMS Custom Pages)
// ==========================================

apiRouter.get('/pages', (req: Request, res: Response) => {
  const pages = db.getPages();
  res.json({ success: true, pages });
});

apiRouter.get('/pages/:slug', (req: Request, res: Response) => {
  const page = db.getPageBySlug(req.params.slug);
  if (!page) {
    return res.status(404).json({ success: false, error: 'صفحه مورد نظر یافت نشد.' });
  }
  res.json({ success: true, page });
});

apiRouter.post('/pages', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { title, slug, content, seoTitle, seoDescription, isPublished } = req.body;
  if (!title || !slug) {
    return res.status(400).json({ success: false, error: 'عنوان و آدرس صفحه الزامی هستند.' });
  }

  const created = db.addPage({
    title,
    slug,
    content: content || '',
    seoTitle,
    seoDescription,
    isPublished: isPublished ?? true,
  });

  res.status(201).json({ success: true, page: created });
});

apiRouter.put('/pages/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updatePage(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ success: false, error: 'صفحه یافت نشد.' });
  }
  res.json({ success: true, page: updated });
});

// ==========================================
// 7. MEDIA API (Media Library)
// ==========================================

apiRouter.get('/media', (req: Request, res: Response) => {
  res.json({
    success: true,
    media: db.getMedia(),
  });
});

// Upload base64 media
apiRouter.post('/media/upload', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { filename, dataBase64, mimeType, altText } = req.body;
  if (!dataBase64 || !filename) {
    return res.status(400).json({ success: false, error: 'اطلاعات فایل ارسالی نامعتبر است.' });
  }

  try {
    const uploadDir = path.resolve(process.cwd(), 'public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const cleanFilename = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const filePath = path.join(uploadDir, cleanFilename);

    // Strip data:image/...;base64, prefix if present
    const base64Data = dataBase64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${cleanFilename}`;
    const media = db.addMedia({
      filename: cleanFilename,
      url: publicUrl,
      size: buffer.length,
      mimeType: mimeType || 'image/jpeg',
      altText: altText || filename,
    });

    db.addAuditLog({
      userId: req.user.id,
      username: req.user.username,
      action: 'UPLOAD_MEDIA',
      entityType: 'media',
      entityId: media.id,
      details: `آپلود تصویر جدید در کتابخانه رسانه: ${media.filename}`,
      ip: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress,
    });

    res.status(201).json({
      success: true,
      media,
    });
  } catch (err: any) {
    console.error('[Media] Upload error:', err);
    res.status(500).json({ success: false, error: 'خطا در ذخیره‌سازی تصویر.' });
  }
});

apiRouter.delete('/media/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const success = db.deleteMedia(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, error: 'رسانه یافت نشد.' });
  }
  res.json({ success: true, message: 'رسانه با موفقیت حذف شد.' });
});

// ==========================================
// 8. DASHBOARD STATS & AUDIT LOGS
// ==========================================

apiRouter.get('/stats', (req: Request, res: Response) => {
  res.json({
    success: true,
    stats: db.getStats(),
  });
});

apiRouter.get('/audit-logs', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
  res.json({
    success: true,
    logs: db.getAuditLogs(limit),
  });
});
