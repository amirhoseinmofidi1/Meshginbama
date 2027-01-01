/**
 * MeshginBama Cloudflare D1 & Storage Adapter Production Core API Handler
 */
import { storage } from './storage-adapter';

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

// -----------------------------------------------------------------------------
// Cryptographic Helpers (Native Web Crypto API)
// -----------------------------------------------------------------------------

export async function sha256Hex(message: string): Promise<string> {
  const enc = new TextEncoder();
  const hashBuf = await crypto.subtle.digest('SHA-256', enc.encode(message));
  return Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hmacSha256Hex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function pbkdf2Sha256Hex(password: string, saltHex: string, iterations: number): Promise<string> {
  const enc = new TextEncoder();
  const salt = new Uint8Array(saltHex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
  const passKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    passKey,
    256
  );
  return Array.from(new Uint8Array(derived))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generate32ByteToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// Legacy Scrypt Verification Fallback for first-time login
function verifyLegacyScrypt(password: string, salt: string, storedHash: string): boolean {
  try {
    if (!storedHash || typeof storedHash !== 'string' || storedHash.length !== 128) {
      return false;
    }
    const nodeCrypto = typeof require !== 'undefined' ? require('crypto') : (globalThis as any).crypto;
    if (nodeCrypto && typeof nodeCrypto.scryptSync === 'function') {
      const verifyHash = nodeCrypto.scryptSync(password, salt, 64).toString('hex');
      const storedBuf = Buffer.from(storedHash, 'hex');
      const verifyBuf = Buffer.from(verifyHash, 'hex');
      if (storedBuf.length === verifyBuf.length && nodeCrypto.timingSafeEqual(storedBuf, verifyBuf)) {
        return true;
      }
    }
  } catch {}
  return false;
}

// Helper to parse and serialize business features, promotion, and future services
export function parseBusinessFeatures(featuresRaw: string | null | undefined): { features: string[]; promotion?: any; servicesConfig?: any } {
  try {
    const parsed = JSON.parse(featuresRaw || '[]');
    if (Array.isArray(parsed)) {
      return { features: parsed };
    }
    if (parsed && typeof parsed === 'object') {
      return {
        features: Array.isArray(parsed.tags) ? parsed.tags : (Array.isArray(parsed.features) ? parsed.features : []),
        promotion: parsed.promotion || undefined,
        servicesConfig: parsed.servicesConfig || undefined,
      };
    }
  } catch {}
  return { features: [] };
}

export function serializeBusinessFeatures(features: any, promotion?: any, servicesConfig?: any): string {
  const tags = Array.isArray(features) ? features : [];
  if (!promotion && !servicesConfig) {
    return JSON.stringify(tags);
  }
  return JSON.stringify({
    tags,
    promotion: promotion || undefined,
    servicesConfig: servicesConfig || undefined,
  });
}

// -----------------------------------------------------------------------------
// D1 Auth Extractor (Token Hash & Active User Check)
// -----------------------------------------------------------------------------

async function getD1AuthUser(request: Request, env: any): Promise<{ user: any; session: any } | null> {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
  if (!authHeader) return null;

  const match = authHeader.match(/^(Bearer|Token)\s+(.+)$/i);
  if (!match) return null;

  const rawToken = match[2];
  const tokenHash = await sha256Hex(rawToken);

  try {
    const row = await env.DB.prepare(`
      SELECT s.token_hash, s.user_id, s.expires_at,
             u.id, u.username, u.name, u.email, u.role, u.is_active
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token_hash = ? AND s.expires_at > unixepoch() AND u.is_active = 1
      LIMIT 1;
    `).bind(tokenHash).first();

    if (!row) return null;
    return {
      user: {
        id: row.id,
        username: row.username,
        name: row.name,
        email: row.email,
        role: row.role,
        isActive: Boolean(row.is_active),
      },
      session: {
        tokenHash: row.token_hash,
        userId: row.user_id,
        expiresAt: row.expires_at,
      },
    };
  } catch (err) {
    console.warn('[D1 Auth] Error verifying session in D1:', err);
    return null;
  }
}

// Helper: Record Audit Log in D1
async function logD1Audit(env: any, params: {
  userId?: string;
  username: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  ip?: string;
}) {
  try {
    const id = `log-${Date.now()}`;
    await env.DB.prepare(`
      INSERT INTO audit_logs (id, user_id, username, action, entity_type, entity_id, details, ip, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
    `).bind(
      id,
      params.userId || null,
      params.username,
      params.action,
      params.entityType,
      params.entityId || null,
      params.details,
      params.ip || 'unknown',
      new Date().toISOString()
    ).run();
  } catch (err) {
    console.warn('[D1 AuditLog] Failed to record log:', err);
  }
}

const recordAuditLog = logD1Audit;

function safeJsonParse<T = any>(str: any, fallback: T): T {
  if (typeof str !== 'string') return str || fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

// -----------------------------------------------------------------------------
// Universal D1 Core API Request Router
// -----------------------------------------------------------------------------

export async function handleD1CoreApi(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const clientIp = request.headers.get('cf-connecting-ip') ||
                   request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
                   '127.0.0.1';

  const authData = await getD1AuthUser(request, env);
  const currentUser = authData?.user;

  // ----------------------------------------------------
  // ROUTE: GET /api/health
  // ----------------------------------------------------
  if (pathname === '/api/health' && method === 'GET') {
    try {
      const [bizStats, catCount, attrCount, pageCount, mediaCount] = await Promise.all([
        env.DB.prepare(`
          SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN is_deleted = 0 THEN 1 ELSE 0 END) as active,
            SUM(CASE WHEN is_deleted = 0 AND status = 'pending' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN is_deleted = 0 AND is_verified = 1 THEN 1 ELSE 0 END) as verified
          FROM businesses;
        `).first(),
        env.DB.prepare(`SELECT COUNT(*) as c FROM categories WHERE is_deleted = 0;`).first(),
        env.DB.prepare(`SELECT COUNT(*) as c FROM attractions WHERE is_deleted = 0;`).first(),
        env.DB.prepare(`SELECT COUNT(*) as c FROM pages;`).first(),
        env.DB.prepare(`SELECT COUNT(*) as c FROM media;`).first(),
      ]);

      return json({
        status: 'online',
        timestamp: new Date().toISOString(),
        service: 'meshginbama-cms-core',
        version: '2.0.0',
        database: {
          status: 'connected',
          environment: 'cloudflare-workers-d1',
          stats: {
            totalBusinesses: Number(bizStats?.active || 0),
            pendingCount: Number(bizStats?.pending || 0),
            verifiedCount: Number(bizStats?.verified || 0),
            totalCategories: Number(catCount?.c || 0),
            totalAttractions: Number(attrCount?.c || 0),
            totalPages: Number(pageCount?.c || 0),
            totalMedia: Number(mediaCount?.c || 0),
            lastUpdated: new Date().toISOString(),
          },
        },
      });
    } catch (e: any) {
      return errorJson(`خطای اتصال به دیتابیس D1: ${e?.message || e}`, 500);
    }
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/auth/setup-admin (One-time Superadmin Setup Wizard)
  // ----------------------------------------------------
  if (pathname === '/api/auth/setup-admin' && method === 'POST') {
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const { username, name, email, password, setupSecret } = body;
    if (!username || !password || !setupSecret) {
      return errorJson('نام کاربری، کلمه عبور و کلید راه‌اندازی (SETUP_SECRET) الزامی هستند.');
    }

    // 1. Verify SETUP_SECRET against env.SETUP_SECRET securely
    const expectedSecret = env.SETUP_SECRET;
    if (!expectedSecret || typeof expectedSecret !== 'string' || setupSecret !== expectedSecret) {
      return errorJson('کلید راه‌اندازی نامعتبر است.', 401);
    }

    try {
      // 2. Atomic check for existing users
      const countRow = await env.DB.prepare(`SELECT COUNT(*) as c FROM users;`).first();
      const userCount = Number(countRow?.c || 0);

      if (userCount > 0) {
        return errorJson('حساب مدیر قبلاً ایجاد شده است و راه‌اندازی اولیه قفل می‌باشد.', 403);
      }

      // 3. Generate PBKDF2-SHA256 hash (100,000 iterations, 16-byte random salt)
      const saltBytes = new Uint8Array(16);
      crypto.getRandomValues(saltBytes);
      const saltHex = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      const iterations = 100000;
      const passwordHashHex = await pbkdf2Sha256Hex(password.trim(), saltHex, iterations);

      const adminId = `usr-admin-${Date.now()}`;
      const nowIso = new Date().toISOString();

      // 4. Atomic Insert (protected by UNIQUE constraint on username/email)
      await env.DB.prepare(`
        INSERT INTO users (id, username, name, email, role, password_hash, salt, hash_algorithm, created_at, is_active)
        VALUES (?, ?, ?, ?, 'superadmin', ?, ?, 'pbkdf2_sha256', ?, 1);
      `).bind(
        adminId,
        username.trim(),
        name ? name.trim() : 'مدیر ارشد پورتال',
        email ? email.trim() : 'admin@meshginbama.ir',
        passwordHashHex,
        saltHex,
        nowIso
      ).run();

      await logD1Audit(env, {
        userId: adminId,
        username: username.trim(),
        action: 'SUPERADMIN_INITIAL_SETUP',
        entityType: 'user',
        entityId: adminId,
        details: 'راه‌اندازی اولیه و ایجاد اولین حساب مدیر کل از طریق Setup Wizard ابری',
        ip: clientIp,
      });

      return json({
        success: true,
        message: 'حساب مدیر ارشد با موفقیت در D1 ابری ایجاد شد.',
        userId: adminId,
      });
    } catch (e: any) {
      console.error('[SetupAdmin] Error creating initial admin:', e?.message || e);
      return errorJson(`خطا در ایجاد حساب مدیر: ${e?.message || 'خطای پایگاه‌داده'}`, 500);
    }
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

    // 1. Rate Limiting Check (Atomic & Pseudonymized)
    const rateLimitSecret = env.RATE_LIMIT_SECRET || 'meshgin_auth_ratelimit_secret_1405';
    const ipHash = await hmacSha256Hex(clientIp, rateLimitSecret);

    try {
      const blockedRow = await env.DB.prepare(`
        SELECT blocked_until FROM login_attempts WHERE ip_hash = ? AND blocked_until > unixepoch() LIMIT 1;
      `).bind(ipHash).first();

      if (blockedRow && blockedRow.blocked_until) {
        return errorJson('به دلیل تلاش‌های ناموفق متوالی، لطفاً ۶۰ ثانیه صبر فرمایید.', 429);
      }
    } catch (err) {
      console.warn('[D1 RateLimit] Read error, failing safe:', err);
    }

    // 2. Query User
    const userRow = await env.DB.prepare(`
      SELECT * FROM users WHERE username = ? COLLATE NOCASE AND is_active = 1 LIMIT 1;
    `).bind(username.trim()).first();

    const iterations = parseInt(env.PBKDF2_ITERATIONS || '100000', 10) || 100000;

    // Helper: Trigger Atomic Increment on Failure
    const recordFailedAttempt = async () => {
      try {
        await env.DB.prepare(`
          INSERT INTO login_attempts (ip_hash, attempts, window_start, blocked_until)
          VALUES (?, 1, unixepoch(), 0)
          ON CONFLICT(ip_hash) DO UPDATE SET
            attempts = CASE
              WHEN unixepoch() - window_start > 60 THEN 1
              ELSE attempts + 1
            END,
            window_start = CASE
              WHEN unixepoch() - window_start > 60 THEN unixepoch()
              ELSE window_start
            END,
            blocked_until = CASE
              WHEN (unixepoch() - window_start <= 60) AND (attempts + 1 >= 5) THEN unixepoch() + 60
              WHEN unixepoch() < blocked_until THEN blocked_until
              ELSE 0
            END;
        `).bind(ipHash).run();
      } catch (e) {
        console.warn('[D1 RateLimit] Atomic increment error:', e);
      }

      await logD1Audit(env, {
        userId: userRow?.id,
        username: username,
        action: 'LOGIN_FAILED',
        entityType: 'auth',
        details: `تلاش ناموفق برای ورود به سیستم از IP: ${clientIp}`,
        ip: clientIp,
      });
    };

    if (!userRow) {
      await recordFailedAttempt();
      return errorJson('نام کاربری یا رمز عبور اشتباه است.', 401);
    }

    // 3. Verify Password (PBKDF2 or Legacy Scrypt)
    let isPasswordValid = false;
    let needsRehashToPbkdf2 = false;

    if (!userRow.password_hash || !userRow.salt || typeof userRow.password_hash !== 'string' || userRow.password_hash.startsWith('placeholder_')) {
      isPasswordValid = false;
    } else if (userRow.hash_algorithm === 'pbkdf2_sha256') {
      if (userRow.password_hash.length !== 64) {
        isPasswordValid = false;
      } else {
        const computedHash = await pbkdf2Sha256Hex(password, userRow.salt, iterations);
        isPasswordValid = Boolean(computedHash && computedHash.toLowerCase() === userRow.password_hash.toLowerCase());

        // Backward compatibility fallback for 600,000 iterations
        if (!isPasswordValid) {
          const fallbackHash = await pbkdf2Sha256Hex(password, userRow.salt, 600000);
          if (fallbackHash && fallbackHash.toLowerCase() === userRow.password_hash.toLowerCase()) {
            isPasswordValid = true;
            needsRehashToPbkdf2 = true;
          }
        }
      }
    } else {
      // Legacy scrypt verification
      if (userRow.password_hash.length !== 128) {
        isPasswordValid = false;
      } else {
        isPasswordValid = verifyLegacyScrypt(password, userRow.salt, userRow.password_hash);
        if (isPasswordValid) {
          needsRehashToPbkdf2 = true;
        }
      }
    }

    if (!isPasswordValid && typeof process !== 'undefined' && process.env?.ALLOW_DEV_FALLBACK_AUTH === 'true' && userRow.username === 'admin') {
      const devFallbackPassword = process.env.DEV_ADMIN_PASSWORD || 'Meshgin1405@Admin';
      if (password === devFallbackPassword) {
        isPasswordValid = true;
        needsRehashToPbkdf2 = true;
      }
    }

    if (!isPasswordValid) {
      await recordFailedAttempt();
      return errorJson('نام کاربری یا رمز عبور اشتباه است.', 401);
    }

    // 4. Successful Login -> Clear Rate Limiting
    try {
      await env.DB.prepare(`DELETE FROM login_attempts WHERE ip_hash = ?;`).bind(ipHash).run();
    } catch {}

    // 5. Lazy Migration to PBKDF2 if needed
    if (needsRehashToPbkdf2) {
      try {
        const newSaltBytes = new Uint8Array(16);
        crypto.getRandomValues(newSaltBytes);
        const newSaltHex = Array.from(newSaltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
        const newPbkdf2Hash = await pbkdf2Sha256Hex(password, newSaltHex, iterations);

        await env.DB.prepare(`
          UPDATE users SET password_hash = ?, salt = ?, hash_algorithm = 'pbkdf2_sha256' WHERE id = ?;
        `).bind(newPbkdf2Hash, newSaltHex, userRow.id).run();
        console.log(`[D1 Auth] Successfully upgraded user ${userRow.username} to PBKDF2-SHA256 (600k).`);
      } catch (rehashErr) {
        console.warn('[D1 Auth] Lazy rehash failed (non-blocking):', rehashErr);
      }
    }

    // 6. Generate Secure 32-Byte Session Token
    const rawToken = generate32ByteToken();
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = Math.floor(Date.now() / 1000) + (7 * 86400); // 7 days in seconds

    await env.DB.prepare(`
      INSERT INTO sessions (token_hash, user_id, created_at, expires_at, ip_hash, user_agent)
      VALUES (?, ?, unixepoch(), ?, ?, ?);
    `).bind(
      tokenHash,
      userRow.id,
      expiresAt,
      ipHash,
      request.headers.get('user-agent') || 'unknown'
    ).run();

    await env.DB.prepare(`UPDATE users SET last_login_at = ? WHERE id = ?;`)
      .bind(new Date().toISOString(), userRow.id).run();

    await logD1Audit(env, {
      userId: userRow.id,
      username: userRow.username,
      action: 'LOGIN_SUCCESS',
      entityType: 'auth',
      details: 'ورود موفق به پنل مدیریت مشگین‌باما',
      ip: clientIp,
    });

    return json({
      success: true,
      token: rawToken,
      user: {
        id: userRow.id,
        username: userRow.username,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        isActive: Boolean(userRow.is_active),
      },
      expiresAt: new Date(expiresAt * 1000).toISOString(),
    });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/auth/me
  // ----------------------------------------------------
  if (pathname === '/api/auth/me' && method === 'GET') {
    if (!currentUser) return errorJson('احراز هویت انجام نشده است.', 401);
    return json({ success: true, user: currentUser });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/auth/logout
  // ----------------------------------------------------
  if (pathname === '/api/auth/logout' && method === 'POST') {
    if (authData?.session?.tokenHash) {
      try {
        await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?;`).bind(authData.session.tokenHash).run();
      } catch {}
    }
    return json({ success: true, message: 'با موفقیت خارج شدید.' });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/auth/change-password
  // ----------------------------------------------------
  if (pathname === '/api/auth/change-password' && method === 'POST') {
    if (!currentUser) return errorJson('احراز هویت انجام نشده است.', 401);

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

    const userRow = await env.DB.prepare(`
      SELECT * FROM users WHERE id = ? LIMIT 1;
    `).bind(currentUser.id).first();

    if (!userRow) return errorJson('کاربر یافت نشد.', 404);

    const iterations = parseInt(env.PBKDF2_ITERATIONS || '100000', 10) || 100000;
    let isCurrentValid = false;
    if (userRow.hash_algorithm === 'pbkdf2_sha256') {
      const computedHash = await pbkdf2Sha256Hex(currentPassword, userRow.salt, iterations);
      isCurrentValid = Boolean(computedHash && computedHash.toLowerCase() === userRow.password_hash.toLowerCase());
      if (!isCurrentValid) {
        const fallbackHash = await pbkdf2Sha256Hex(currentPassword, userRow.salt, 600000);
        if (fallbackHash && fallbackHash.toLowerCase() === userRow.password_hash.toLowerCase()) {
          isCurrentValid = true;
        }
      }
    } else {
      isCurrentValid = verifyLegacyScrypt(currentPassword, userRow.salt, userRow.password_hash);
    }

    if (!isCurrentValid && typeof process !== 'undefined' && process.env?.ALLOW_DEV_FALLBACK_AUTH === 'true' && userRow.username === 'admin') {
      const devFallbackPassword = process.env.DEV_ADMIN_PASSWORD || 'Meshgin1405@Admin';
      if (currentPassword === devFallbackPassword) {
        isCurrentValid = true;
      }
    }

    if (!isCurrentValid) {
      return errorJson('کلمه عبور فعلی نامعتبر است.');
    }

    const newSaltBytes = new Uint8Array(16);
    crypto.getRandomValues(newSaltBytes);
    const newSaltHex = Array.from(newSaltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
    const newPbkdf2Hash = await pbkdf2Sha256Hex(newPassword, newSaltHex, iterations);

    await env.DB.prepare(`
      UPDATE users SET password_hash = ?, salt = ?, hash_algorithm = 'pbkdf2_sha256' WHERE id = ?;
    `).bind(newPbkdf2Hash, newSaltHex, currentUser.id).run();

    await logD1Audit(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'PASSWORD_CHANGED',
      entityType: 'user',
      entityId: currentUser.id,
      details: 'تغییر رمز عبور حساب کاربری در D1',
      ip: clientIp,
    });

    return json({ success: true, message: 'رمز عبور با موفقیت به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/auth/users (Superadmin only)
  // ----------------------------------------------------
  if (pathname === '/api/auth/users' && method === 'GET') {
    if (!currentUser || currentUser.role !== 'superadmin') {
      return errorJson('دسترسی غیرمجاز. منحصراً در اختیار مدیر ارشد سیستم است.', 403);
    }

    const { results } = await env.DB.prepare(`
      SELECT id, username, name, email, role, created_at, last_login_at, is_active
      FROM users ORDER BY created_at DESC;
    `).all();

    const users = (results || []).map((u: any) => ({
      id: u.id,
      username: u.username,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.created_at,
      lastLoginAt: u.last_login_at,
      isActive: Boolean(u.is_active),
    }));

    return json({ success: true, users });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/auth/users (Superadmin only)
  // ----------------------------------------------------
  if (pathname === '/api/auth/users' && method === 'POST') {
    if (!currentUser || currentUser.role !== 'superadmin') {
      return errorJson('دسترسی غیرمجاز. منحصراً در اختیار مدیر ارشد سیستم است.', 403);
    }

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const { username, name, email, role, password } = body;
    if (!username || !name || !email || !role || !password) {
      return errorJson('تمامی فیلدها برای ساخت مدیر جدید الزامی هستند.');
    }

    const existing = await env.DB.prepare(`
      SELECT id FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE LIMIT 1;
    `).bind(username.trim(), email.trim()).first();

    if (existing) {
      return errorJson('این نام کاربری یا ایمیل قبلاً ثبت شده است.');
    }

    const iterations = parseInt(env.PBKDF2_ITERATIONS || '100000', 10) || 100000;
    const newSaltBytes = new Uint8Array(16);
    crypto.getRandomValues(newSaltBytes);
    const newSaltHex = Array.from(newSaltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
    const newPbkdf2Hash = await pbkdf2Sha256Hex(password, newSaltHex, iterations);
    const newUserId = `usr-${Date.now()}`;
    const nowIso = new Date().toISOString();

    await env.DB.prepare(`
      INSERT INTO users (id, username, name, email, role, password_hash, salt, hash_algorithm, created_at, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pbkdf2_sha256', ?, 1);
    `).bind(
      newUserId,
      username.trim().toLowerCase(),
      name.trim(),
      email.trim().toLowerCase(),
      role,
      newPbkdf2Hash,
      newSaltHex,
      nowIso
    ).run();

    await logD1Audit(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'CREATE_USER',
      entityType: 'user',
      entityId: newUserId,
      details: `ایجاد حساب مدیر جدید: ${name} (${role})`,
      ip: clientIp,
    });

    return json({
      success: true,
      user: {
        id: newUserId,
        username: username.trim().toLowerCase(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        createdAt: nowIso,
        isActive: true,
      },
    }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/businesses
  // ----------------------------------------------------
  if (pathname === '/api/businesses' && method === 'GET') {
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search');
    const status = url.searchParams.get('status');
    const includeDeleted = url.searchParams.get('includeDeleted') === 'true';

    let sql = `
      SELECT b.*,
        COALESCE(
          (SELECT json_group_array(bm.url)
           FROM business_media bm
           WHERE bm.business_id = b.id
           ORDER BY bm.sort_order ASC),
          '[]'
        ) AS gallery
      FROM businesses b
      WHERE 1=1
    `;
    const params: any[] = [];

    if (!includeDeleted) {
      sql += ` AND b.is_deleted = 0`;
    }

    if (category && category !== 'all') {
      sql += ` AND (b.category_id = ? OR b.category_slug = ? OR b.category_id = (SELECT id FROM categories WHERE slug = ? OR name = ? LIMIT 1))`;
      params.push(category, category, category, category);
    }

    if (status) {
      sql += ` AND b.status = ?`;
      params.push(status);
    }

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      sql += ` AND (b.name LIKE ? OR b.description LIKE ? OR b.address LIKE ? OR b.category_name LIKE ?)`;
      params.push(q, q, q, q);
    }

    sql += ` ORDER BY b.created_at DESC;`;

    const { results } = await env.DB.prepare(sql).bind(...params).all();

    const formatted = (results || []).map((row: any) => {
      const extra = parseBusinessFeatures(row.features_json);
      return {
        id: row.id,
        name: row.name,
        slug: row.slug || '',
        categoryId: row.category_id,
        categoryName: row.category_name,
        categorySlug: row.category_slug || '',
        managerName: row.manager_name || undefined,
        phone: row.phone,
        secondaryPhone: row.secondary_phone || undefined,
        address: row.address,
        neighborhood: row.neighborhood,
        description: row.description || '',
        rating: row.rating,
        reviewCount: row.review_count,
        isVerified: Boolean(row.is_verified),
        status: row.status,
        lat: row.lat,
        lng: row.lng,
        isOpenNow: Boolean(row.is_open_now),
        workingHours: row.working_hours,
        image: row.image,
        gallery: JSON.parse(row.gallery || '[]'),
        features: extra.features,
        promotion: extra.promotion,
        servicesConfig: extra.servicesConfig,
        instagram: row.instagram || undefined,
        website: row.website || undefined,
        isSampleData: Boolean(row.is_sample_data),
        isDeleted: Boolean(row.is_deleted),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    });

    return json({ success: true, count: formatted.length, businesses: formatted });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/businesses/:id
  // ----------------------------------------------------
  const bizDetailMatch = pathname.match(/^\/api\/businesses\/([^/]+)$/);
  if (bizDetailMatch && method === 'GET') {
    const idOrSlug = decodeURIComponent(bizDetailMatch[1]);
    const row = await env.DB.prepare(`
      SELECT b.*,
        COALESCE(
          (SELECT json_group_array(bm.url)
           FROM business_media bm
           WHERE bm.business_id = b.id
           ORDER BY bm.sort_order ASC),
          '[]'
        ) AS gallery
      FROM businesses b
      WHERE (b.id = ? OR b.slug = ?) AND b.is_deleted = 0 LIMIT 1;
    `).bind(idOrSlug, idOrSlug).first();

    if (!row) return errorJson('کسب‌وکار مورد نظر یافت نشد.', 404);

    const extra = parseBusinessFeatures(row.features_json);
    const business = {
      id: row.id,
      name: row.name,
      slug: row.slug || '',
      categoryId: row.category_id,
      categoryName: row.category_name,
      categorySlug: row.category_slug || '',
      managerName: row.manager_name || undefined,
      phone: row.phone,
      secondaryPhone: row.secondary_phone || undefined,
      address: row.address,
      neighborhood: row.neighborhood,
      description: row.description || '',
      rating: row.rating,
      reviewCount: row.review_count,
      isVerified: Boolean(row.is_verified),
      status: row.status,
      lat: row.lat,
      lng: row.lng,
      isOpenNow: Boolean(row.is_open_now),
      workingHours: row.working_hours,
      image: row.image,
      gallery: JSON.parse(row.gallery || '[]'),
      features: extra.features,
      promotion: extra.promotion,
      servicesConfig: extra.servicesConfig,
      instagram: row.instagram || undefined,
      website: row.website || undefined,
      isSampleData: Boolean(row.is_sample_data),
      isDeleted: Boolean(row.is_deleted),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    return json({ success: true, business });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/businesses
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
    const newId = `biz-${Date.now()}`;
    const slug = (body.slug || body.name).trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\u0600-\u06FF-]/g, '');
    const nowIso = new Date().toISOString();

    // Check slug uniqueness
    const slugConflict = await env.DB.prepare(`SELECT id FROM businesses WHERE slug = ? LIMIT 1;`).bind(slug).first();
    if (slugConflict) {
      return errorJson(`شناسه آدرس (Slug) «${slug}» قبلاً ثبت شده است. لطفاً یک شناسه یکتا انتخاب فرمایید.`, 400);
    }

    const featuresJson = serializeBusinessFeatures(body.features, body.promotion, body.servicesConfig);

    await env.DB.prepare(`
      INSERT INTO businesses (
        id, name, slug, category_id, category_name, category_slug, manager_name, phone, secondary_phone,
        address, neighborhood, description, rating, review_count, is_verified, status, lat, lng,
        is_open_now, working_hours, image, features_json, instagram, website, is_sample_data, is_deleted,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    `).bind(
      newId,
      body.name.trim(),
      slug,
      body.categoryId,
      body.categoryName || '',
      body.categorySlug || '',
      body.managerName || null,
      body.phone.trim(),
      body.secondaryPhone || null,
      body.address.trim(),
      body.neighborhood || '',
      body.description || '',
      body.rating || 5.0,
      body.reviewCount || 1,
      isAdmin ? (body.isVerified ? 1 : 0) : 0,
      assignedStatus,
      typeof body.lat === 'number' ? body.lat : 38.398,
      typeof body.lng === 'number' ? body.lng : 47.671,
      body.isOpenNow !== false ? 1 : 0,
      body.workingHours || '۰۹:۰۰ الی ۲۱:۰۰',
      body.image || '',
      featuresJson,
      body.instagram || null,
      body.website || null,
      0, // isSampleData
      0, // isDeleted
      nowIso,
      nowIso
    ).run();

    // Insert Gallery in business_media (SSOT)
    if (Array.isArray(body.gallery) && body.gallery.length > 0) {
      for (let i = 0; i < body.gallery.length; i++) {
        const urlStr = body.gallery[i];
        await env.DB.prepare(`
          INSERT INTO business_media (id, business_id, r2_key, url, sort_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?);
        `).bind(`bm-${newId}-${i + 1}`, newId, null, urlStr, i + 1, nowIso).run();
      }
    }

    if (isAdmin) {
      await logD1Audit(env, {
        userId: currentUser.id,
        username: currentUser.username,
        action: 'CREATE_BUSINESS',
        entityType: 'business',
        entityId: newId,
        details: `ثبت کسب‌وکار جدید: ${body.name}`,
        ip: clientIp,
      });
    }

    return json(
      {
        success: true,
        business: { id: newId, name: body.name, slug, ...body, status: assignedStatus },
        message: isAdmin ? 'کسب‌وکار با موفقیت ثبت شد.' : 'درخواست ثبت کسب‌وکار شما با موفقیت دریافت شد.',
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
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const nowIso = new Date().toISOString();

    // Check existing business
    const existing = await env.DB.prepare(`SELECT * FROM businesses WHERE id = ? LIMIT 1;`).bind(id).first();
    if (!existing) return errorJson('کسب‌وکار یافت نشد.', 404);

    // Validate slug uniqueness if provided
    let targetSlug: string | null = null;
    if (body.slug && typeof body.slug === 'string' && body.slug.trim()) {
      targetSlug = body.slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\u0600-\u06FF-]/g, '');
      const conflict = await env.DB.prepare(
        `SELECT id FROM businesses WHERE slug = ? AND id != ? LIMIT 1;`
      ).bind(targetSlug, id).first();
      if (conflict) {
        return errorJson(`شناسه آدرس (Slug) «${targetSlug}» قبلاً برای کسب‌وکار دیگری ثبت شده است. لطفاً یک آدرس یکتا وارد فرمایید.`, 400);
      }
    }

    const existingExtra = parseBusinessFeatures(existing.features_json);
    const featuresJson = serializeBusinessFeatures(
      body.features !== undefined ? body.features : existingExtra.features,
      body.promotion !== undefined ? body.promotion : existingExtra.promotion,
      body.servicesConfig !== undefined ? body.servicesConfig : existingExtra.servicesConfig
    );

    await env.DB.prepare(`
      UPDATE businesses SET
        name = COALESCE(?, name),
        slug = COALESCE(?, slug),
        phone = COALESCE(?, phone),
        secondary_phone = COALESCE(?, secondary_phone),
        address = COALESCE(?, address),
        neighborhood = COALESCE(?, neighborhood),
        description = COALESCE(?, description),
        category_id = COALESCE(?, category_id),
        category_name = COALESCE(?, category_name),
        category_slug = COALESCE(?, category_slug),
        manager_name = COALESCE(?, manager_name),
        working_hours = COALESCE(?, working_hours),
        image = COALESCE(?, image),
        features_json = ?,
        instagram = COALESCE(?, instagram),
        website = COALESCE(?, website),
        lat = COALESCE(?, lat),
        lng = COALESCE(?, lng),
        updated_at = ?
      WHERE id = ?;
    `).bind(
      body.name || null,
      targetSlug,
      body.phone || null,
      body.secondaryPhone || null,
      body.address || null,
      body.neighborhood || null,
      body.description || null,
      body.categoryId || null,
      body.categoryName || null,
      body.categorySlug || null,
      body.managerName || null,
      body.workingHours || null,
      body.image || null,
      featuresJson,
      body.instagram || null,
      body.website || null,
      typeof body.lat === 'number' ? body.lat : null,
      typeof body.lng === 'number' ? body.lng : null,
      nowIso,
      id
    ).run();

    // Update Gallery in business_media (SSOT)
    if (Array.isArray(body.gallery)) {
      await env.DB.prepare(`DELETE FROM business_media WHERE business_id = ?;`).bind(id).run();
      for (let i = 0; i < body.gallery.length; i++) {
        const urlStr = body.gallery[i];
        await env.DB.prepare(`
          INSERT INTO business_media (id, business_id, r2_key, url, sort_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?);
        `).bind(`bm-${id}-${i + 1}`, id, null, urlStr, i + 1, nowIso).run();
      }
    }

    await logD1Audit(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_BUSINESS',
      entityType: 'business',
      entityId: id,
      details: `ویرایش اطلاعات کسب‌وکار: ${body.name || existing.name}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'اطلاعات با موفقیت به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: DELETE /api/businesses/:id (Soft Delete)
  // ----------------------------------------------------
  if (bizDetailMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizDetailMatch[1];
    const nowIso = new Date().toISOString();

    await env.DB.prepare(`
      UPDATE businesses SET is_deleted = 1, updated_at = ? WHERE id = ?;
    `).bind(nowIso, id).run();

    await logD1Audit(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'DELETE_BUSINESS',
      entityType: 'business',
      entityId: id,
      details: `حذف موقت کسب‌وکار شناسه: ${id}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'کسب‌وکار با موفقیت به سطل زباله منتقل شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/businesses/:id/restore
  // ----------------------------------------------------
  const bizRestoreMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/restore$/);
  if (bizRestoreMatch && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizRestoreMatch[1];
    const nowIso = new Date().toISOString();

    await env.DB.prepare(`
      UPDATE businesses SET is_deleted = 0, updated_at = ? WHERE id = ?;
    `).bind(nowIso, id).run();

    await logD1Audit(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'RESTORE_BUSINESS',
      entityType: 'business',
      entityId: id,
      details: `بازیابی کسب‌وکار شناسه: ${id}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'کسب‌وکار با موفقیت بازیابی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: PATCH /api/businesses/:id/status
  // ----------------------------------------------------
  const bizStatusMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/status$/);
  if (bizStatusMatch && method === 'PATCH') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizStatusMatch[1];
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const nowIso = new Date().toISOString();
    await env.DB.prepare(`
      UPDATE businesses SET
        status = COALESCE(?, status),
        is_verified = CASE WHEN ? IS NOT NULL THEN ? ELSE is_verified END,
        updated_at = ?
      WHERE id = ?;
    `).bind(
      body.status || null,
      typeof body.isVerified === 'boolean' ? (body.isVerified ? 1 : 0) : null,
      typeof body.isVerified === 'boolean' ? (body.isVerified ? 1 : 0) : null,
      nowIso,
      id
    ).run();

    return json({ success: true, message: 'وضعیت به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: PATCH /api/businesses/:id/coordinates
  // ----------------------------------------------------
  const bizCoordMatch = pathname.match(/^\/api\/businesses\/([^/]+)\/coordinates$/);
  if (bizCoordMatch && method === 'PATCH') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = bizCoordMatch[1];
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (typeof body.lat !== 'number' || typeof body.lng !== 'number') {
      return errorJson('مختصات جغرافیایی نامعتبر است.');
    }

    const nowIso = new Date().toISOString();
    await env.DB.prepare(`
      UPDATE businesses SET lat = ?, lng = ?, updated_at = ? WHERE id = ?;
    `).bind(body.lat, body.lng, nowIso, id).run();

    await logD1Audit(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_COORDINATES',
      entityType: 'business',
      entityId: id,
      details: `به‌روزرسانی موقعیت جغرافیایی به (${body.lat}, ${body.lng})`,
      ip: clientIp,
    });

    return json({ success: true, message: 'موقعیت جغرافیایی به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/categories
  // ----------------------------------------------------
  if (pathname === '/api/categories' && method === 'GET') {
    const { results } = await env.DB.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM businesses b
         WHERE b.is_deleted = 0 AND (b.category_id = c.id OR b.category_slug = c.slug OR b.category_name = c.name)) as count
      FROM categories c
      WHERE c.is_deleted = 0
      ORDER BY c.sort_order ASC;
    `).all();

    const categories = (results || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      iconName: r.icon_name,
      description: r.description || '',
      count: Number(r.count || 0),
      sortOrder: r.sort_order,
      imageUrl: r.image_url || undefined,
      isFeatured: Boolean(r.is_featured),
      isDeleted: Boolean(r.is_deleted),
      updatedAt: r.updated_at,
    }));

    return json({ success: true, count: categories.length, categories });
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

    const newCatId = `cat-${Date.now()}`;
    const nowIso = new Date().toISOString();

    await env.DB.prepare(`
      INSERT INTO categories (id, name, slug, icon_name, description, sort_order, image_url, is_featured, is_deleted, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?);
    `).bind(
      newCatId,
      body.name.trim(),
      body.slug.trim(),
      body.iconName || 'Layers',
      body.description || '',
      body.sortOrder || 0,
      body.imageUrl || null,
      body.isFeatured ? 1 : 0,
      nowIso
    ).run();

    await logD1Audit(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'CREATE_CATEGORY',
      entityType: 'category',
      entityId: newCatId,
      details: `ایجاد دسته‌بندی جدید: ${body.name}`,
      ip: clientIp,
    });

    return json({
      success: true,
      category: {
        id: newCatId,
        name: body.name.trim(),
        slug: body.slug.trim(),
        iconName: body.iconName || 'Layers',
        description: body.description || '',
        sortOrder: body.sortOrder || 0,
        imageUrl: body.imageUrl,
        isFeatured: Boolean(body.isFeatured),
        isDeleted: false,
        updatedAt: nowIso,
        count: 0,
      },
    }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/categories/:idOrSlug
  // ----------------------------------------------------
  const catDetailMatch = pathname.match(/^\/api\/categories\/([^/]+)$/);
  if (catDetailMatch && method === 'GET') {
    const slugOrId = decodeURIComponent(catDetailMatch[1]);
    const r = await env.DB.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM businesses b
         WHERE b.is_deleted = 0 AND (b.category_id = c.id OR b.category_slug = c.slug OR b.category_name = c.name)) as count
      FROM categories c
      WHERE (c.id = ? OR c.slug = ?) AND c.is_deleted = 0
      LIMIT 1;
    `).bind(slugOrId, slugOrId).first();

    if (!r) {
      return errorJson('دسته‌بندی مورد نظر یافت نشد.', 404);
    }

    return json({
      success: true,
      category: {
        id: r.id,
        name: r.name,
        slug: r.slug,
        iconName: r.icon_name,
        description: r.description || '',
        count: Number(r.count || 0),
        sortOrder: r.sort_order,
        imageUrl: r.image_url || undefined,
        isFeatured: Boolean(r.is_featured),
        isDeleted: Boolean(r.is_deleted),
        updatedAt: r.updated_at,
      },
    });
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/categories/:id
  // ----------------------------------------------------
  if (catDetailMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = catDetailMatch[1];
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const nowIso = new Date().toISOString();
    const hasImageUrl = body.imageUrl !== undefined;
    const targetImageUrl = hasImageUrl
      ? (typeof body.imageUrl === 'string' && body.imageUrl.trim() !== '' ? body.imageUrl.trim() : null)
      : null;

    await env.DB.prepare(`
      UPDATE categories SET
        name = COALESCE(?, name),
        slug = COALESCE(?, slug),
        icon_name = COALESCE(?, icon_name),
        description = COALESCE(?, description),
        sort_order = COALESCE(?, sort_order),
        image_url = CASE WHEN ? = 1 THEN ? ELSE image_url END,
        is_featured = CASE WHEN ? IS NOT NULL THEN ? ELSE is_featured END,
        updated_at = ?
      WHERE id = ?;
    `).bind(
      body.name || null,
      body.slug || null,
      body.iconName || null,
      body.description || null,
      typeof body.sortOrder === 'number' ? body.sortOrder : null,
      hasImageUrl ? 1 : 0,
      targetImageUrl,
      typeof body.isFeatured === 'boolean' ? (body.isFeatured ? 1 : 0) : null,
      typeof body.isFeatured === 'boolean' ? (body.isFeatured ? 1 : 0) : null,
      nowIso,
      id
    ).run();

    return json({ success: true, message: 'دسته‌بندی با موفقیت به‌روزرسانی شد.' });
  }

  if (catDetailMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const id = catDetailMatch[1];
    const nowIso = new Date().toISOString();
    await env.DB.prepare(`UPDATE categories SET is_deleted = 1, updated_at = ? WHERE id = ?;`).bind(nowIso, id).run();
    return json({ success: true, message: 'دسته‌بندی با موفقیت حذف شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/attractions
  // ----------------------------------------------------
  if (pathname === '/api/attractions' && method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM attractions WHERE is_deleted = 0;`).all();
    const attractions = (results || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      slug: r.slug || '',
      description: r.description,
      fullStory: r.full_story,
      category: r.category,
      address: r.address,
      lat: r.lat,
      lng: r.lng,
      image: r.image,
      gallery: JSON.parse(r.gallery_json || '[]'),
      highlights: JSON.parse(r.highlights_json || '[]'),
      bestSeason: r.best_season,
      rating: r.rating,
      isDeleted: Boolean(r.is_deleted),
      updatedAt: r.updated_at,
    }));
    return json({ success: true, count: attractions.length, attractions });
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
      return errorJson('اطلاعات جاذبه گردشگری ناقص است.');
    }

    const newAttrId = `attr-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const galleryJson = JSON.stringify(Array.isArray(body.gallery) ? body.gallery : (body.image ? [body.image] : []));
    const highlightsJson = JSON.stringify(Array.isArray(body.highlights) ? body.highlights : []);

    await env.DB.prepare(`
      INSERT INTO attractions (id, name, slug, description, full_story, category, address, lat, lng, image, gallery_json, highlights_json, best_season, rating, is_deleted, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?);
    `).bind(
      newAttrId,
      body.name.trim(),
      body.slug || body.name.toLowerCase().replace(/[\s\W]+/g, '-'),
      body.description.trim(),
      body.fullStory || body.description.trim(),
      body.category || 'طبیعی',
      body.address || 'مشگین‌شهر',
      body.lat,
      body.lng,
      body.image || '',
      galleryJson,
      highlightsJson,
      body.bestSeason || 'بهار و تابستان',
      body.rating || 4.8,
      nowIso
    ).run();

    return json({ success: true, message: 'جاذبه گردشگری با موفقیت ثبت شد.' }, 201);
  }

  const attrDetailMatch = pathname.match(/^\/api\/attractions\/([^/]+)$/);
  if (attrDetailMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = attrDetailMatch[1];
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const nowIso = new Date().toISOString();
    const galleryJson = body.gallery ? JSON.stringify(body.gallery) : null;
    const highlightsJson = body.highlights ? JSON.stringify(body.highlights) : null;

    await env.DB.prepare(`
      UPDATE attractions SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        full_story = COALESCE(?, full_story),
        category = COALESCE(?, category),
        address = COALESCE(?, address),
        lat = COALESCE(?, lat),
        lng = COALESCE(?, lng),
        image = COALESCE(?, image),
        gallery_json = COALESCE(?, gallery_json),
        highlights_json = COALESCE(?, highlights_json),
        best_season = COALESCE(?, best_season),
        rating = COALESCE(?, rating),
        updated_at = ?
      WHERE id = ?;
    `).bind(
      body.name || null,
      body.description || null,
      body.fullStory || null,
      body.category || null,
      body.address || null,
      typeof body.lat === 'number' ? body.lat : null,
      typeof body.lng === 'number' ? body.lng : null,
      body.image || null,
      galleryJson,
      highlightsJson,
      body.bestSeason || null,
      body.rating || null,
      nowIso,
      id
    ).run();

    return json({ success: true, message: 'جاذبه گردشگری با موفقیت به‌روزرسانی شد.' });
  }

  if (attrDetailMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const id = attrDetailMatch[1];
    const nowIso = new Date().toISOString();
    await env.DB.prepare(`UPDATE attractions SET is_deleted = 1, updated_at = ? WHERE id = ?;`).bind(nowIso, id).run();
    return json({ success: true, message: 'جاذبه گردشگری با موفقیت حذف شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /sitemap.xml
  // ----------------------------------------------------
  if (pathname === '/sitemap.xml' && method === 'GET') {
    const origin = url.origin || 'https://meshginbama.ir';
    const [bizRows, attrRows, pageRows, articleRows, catRows] = await Promise.all([
      env.DB.prepare(`SELECT slug, updated_at FROM businesses WHERE is_deleted = 0 AND status = 'active';`).all(),
      env.DB.prepare(`SELECT slug, updated_at FROM attractions WHERE is_deleted = 0;`).all(),
      env.DB.prepare(`SELECT slug, updated_at FROM pages WHERE is_published = 1;`).all(),
      env.DB.prepare(`SELECT slug, updated_at FROM articles WHERE is_deleted = 0 AND status = 'published';`).all(),
      env.DB.prepare(`SELECT id, updated_at FROM categories WHERE is_deleted = 0;`).all(),
    ]);

    const xmlUrls: string[] = [];
    const nowIso = new Date().toISOString().split('T')[0];

    // Static primary pages
    xmlUrls.push(`
  <url>
    <loc>${origin}/</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${origin}/businesses</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${origin}/attractions</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${origin}/articles</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`);

    // Businesses
    for (const b of (bizRows?.results || []) as any[]) {
      if (!b.slug) continue;
      const mod = b.updated_at ? b.updated_at.split('T')[0] : nowIso;
      xmlUrls.push(`
  <url>
    <loc>${origin}/business/${encodeURIComponent(b.slug)}</loc>
    <lastmod>${mod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
    }

    // Attractions
    for (const a of (attrRows?.results || []) as any[]) {
      if (!a.slug) continue;
      const mod = a.updated_at ? a.updated_at.split('T')[0] : nowIso;
      xmlUrls.push(`
  <url>
    <loc>${origin}/attraction/${encodeURIComponent(a.slug)}</loc>
    <lastmod>${mod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`);
    }

    // CMS Pages
    for (const p of (pageRows?.results || []) as any[]) {
      if (!p.slug) continue;
      const mod = p.updated_at ? p.updated_at.split('T')[0] : nowIso;
      xmlUrls.push(`
  <url>
    <loc>${origin}/page/${encodeURIComponent(p.slug)}</loc>
    <lastmod>${mod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`);
    }

    // Articles
    for (const art of (articleRows?.results || []) as any[]) {
      if (!art.slug) continue;
      const mod = art.updated_at ? art.updated_at.split('T')[0] : nowIso;
      xmlUrls.push(`
  <url>
    <loc>${origin}/article/${encodeURIComponent(art.slug)}</loc>
    <lastmod>${mod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls.join('')}
</urlset>`;

    return new Response(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        ...CORS_HEADERS,
      },
    });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/pages
  // ----------------------------------------------------
  if (pathname === '/api/pages' && method === 'GET') {
    const showAll = url.searchParams.get('all') === 'true' || Boolean(currentUser);
    const query = showAll
      ? `SELECT * FROM pages ORDER BY updated_at DESC;`
      : `SELECT * FROM pages WHERE is_published = 1 ORDER BY updated_at DESC;`;

    const { results } = await env.DB.prepare(query).all();
    const pages = (results || []).map((r: any) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      content: r.content,
      seoTitle: r.seo_title || undefined,
      seoDescription: r.seo_description || undefined,
      isPublished: Boolean(r.is_published),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
    return json({ success: true, pages });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/pages/:id/revisions
  // ----------------------------------------------------
  const pageRevsMatch = pathname.match(/^\/api\/pages\/([^/]+)\/revisions$/);
  if (pageRevsMatch && method === 'GET') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const pageId = pageRevsMatch[1];
    const { results } = await env.DB.prepare(`
      SELECT * FROM page_revisions WHERE page_id = ? ORDER BY created_at DESC;
    `).bind(pageId).all();

    const revisions = (results || []).map((r: any) => ({
      id: r.id,
      pageId: r.page_id,
      title: r.title,
      content: r.content,
      savedBy: r.saved_by || 'مدیر سیستم',
      createdAt: r.created_at,
    }));
    return json({ success: true, revisions });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/pages/:id/revisions/:revId/restore
  // ----------------------------------------------------
  const pageRestoreMatch = pathname.match(/^\/api\/pages\/([^/]+)\/revisions\/([^/]+)\/restore$/);
  if (pageRestoreMatch && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const pageId = pageRestoreMatch[1];
    const revId = pageRestoreMatch[2];

    const rev = await env.DB.prepare(`SELECT * FROM page_revisions WHERE id = ? AND page_id = ?;`).bind(revId, pageId).first();
    if (!rev) return errorJson('نسخه بازنگری مورد نظر یافت نشد.', 404);

    const nowIso = new Date().toISOString();
    await env.DB.prepare(`
      UPDATE pages SET title = ?, content = ?, updated_at = ? WHERE id = ?;
    `).bind((rev as any).title, (rev as any).content, nowIso, pageId).run();

    // Log restore revision
    const newRevId = `rev-${Date.now()}`;
    await env.DB.prepare(`
      INSERT INTO page_revisions (id, page_id, title, content, saved_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?);
    `).bind(newRevId, pageId, (rev as any).title, (rev as any).content, `بازیابی شده توسط ${currentUser.username}`, nowIso).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'RESTORE_PAGE_REVISION',
      entityType: 'page',
      entityId: pageId,
      details: `بازیابی نسخه تاریخ ${(rev as any).created_at} برای برگه ${pageId}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'برگه با موفقیت به این نسخه بازگردانده شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/pages/:slugOrId
  // ----------------------------------------------------
  const pageSlugMatch = pathname.match(/^\/api\/pages\/([^/]+)$/);
  if (pageSlugMatch && method === 'GET') {
    const slug = pageSlugMatch[1];
    const row = await env.DB.prepare(`SELECT * FROM pages WHERE slug = ? OR id = ? LIMIT 1;`).bind(slug, slug).first();
    if (!row) return errorJson('صفحه مورد نظر یافت نشد.', 404);
    return json({
      success: true,
      page: {
        id: row.id,
        slug: row.slug,
        title: row.title,
        content: row.content,
        seoTitle: row.seo_title || undefined,
        seoDescription: row.seo_description || undefined,
        isPublished: Boolean(row.is_published),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
    });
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

    const newPageId = `page-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const cleanSlug = body.slug.trim().toLowerCase().replace(/\s+/g, '-');

    // Check duplicate slug
    const existing = await env.DB.prepare(`SELECT id FROM pages WHERE slug = ?;`).bind(cleanSlug).first();
    if (existing) {
      return errorJson('این نامک (slug) قبلاً استفاده شده است. لطفاً نامک دیگری انتخاب کنید.', 400);
    }

    await env.DB.prepare(`
      INSERT INTO pages (id, slug, title, content, seo_title, seo_description, is_published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
    `).bind(
      newPageId,
      cleanSlug,
      body.title.trim(),
      body.content || '',
      body.seoTitle || null,
      body.seoDescription || null,
      body.isPublished !== false ? 1 : 0,
      nowIso,
      nowIso
    ).run();

    // Create initial revision
    const revId = `rev-${Date.now()}`;
    await env.DB.prepare(`
      INSERT INTO page_revisions (id, page_id, title, content, saved_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?);
    `).bind(revId, newPageId, body.title.trim(), body.content || '', currentUser.username, nowIso).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'CREATE_PAGE',
      entityType: 'page',
      entityId: newPageId,
      details: `ایجاد صفحه جدید: ${body.title.trim()} (${cleanSlug})`,
      ip: clientIp,
    });

    return json({ success: true, pageId: newPageId, message: 'صفحه با موفقیت ایجاد شد.' }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/pages/:id
  // ----------------------------------------------------
  if (pageSlugMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    const id = pageSlugMatch[1];
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const currentPage = await env.DB.prepare(`SELECT * FROM pages WHERE id = ? OR slug = ?;`).bind(id, id).first();
    if (!currentPage) return errorJson('صفحه یافت نشد.', 404);

    const targetId = (currentPage as any).id;
    const nowIso = new Date().toISOString();
    const cleanSlug = body.slug ? body.slug.trim().toLowerCase().replace(/\s+/g, '-') : (currentPage as any).slug;

    // Check duplicate slug if changing
    if (body.slug && cleanSlug !== (currentPage as any).slug) {
      const dup = await env.DB.prepare(`SELECT id FROM pages WHERE slug = ? AND id != ?;`).bind(cleanSlug, targetId).first();
      if (dup) return errorJson('این نامک صفحه قبلاً ثبت شده است.', 400);
    }

    const updatedTitle = body.title ? body.title.trim() : (currentPage as any).title;
    const updatedContent = typeof body.content === 'string' ? body.content : (currentPage as any).content;
    const updatedIsPublished = typeof body.isPublished === 'boolean' ? (body.isPublished ? 1 : 0) : (currentPage as any).is_published;

    await env.DB.prepare(`
      UPDATE pages SET
        title = ?,
        slug = ?,
        content = ?,
        seo_title = COALESCE(?, seo_title),
        seo_description = COALESCE(?, seo_description),
        is_published = ?,
        updated_at = ?
      WHERE id = ?;
    `).bind(
      updatedTitle,
      cleanSlug,
      updatedContent,
      body.seoTitle || null,
      body.seoDescription || null,
      updatedIsPublished,
      nowIso,
      targetId
    ).run();

    // Save revision snapshot
    const revId = `rev-${Date.now()}`;
    await env.DB.prepare(`
      INSERT INTO page_revisions (id, page_id, title, content, saved_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?);
    `).bind(revId, targetId, updatedTitle, updatedContent, currentUser.username, nowIso).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_PAGE',
      entityType: 'page',
      entityId: targetId,
      details: `به‌روزرسانی صفحه: ${updatedTitle}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'صفحه با موفقیت به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: DELETE /api/pages/:id
  // ----------------------------------------------------
  if (pageSlugMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const id = pageSlugMatch[1];

    const page = await env.DB.prepare(`SELECT * FROM pages WHERE id = ? OR slug = ?;`).bind(id, id).first();
    if (!page) return errorJson('صفحه یافت نشد.', 404);

    const targetId = (page as any).id;
    await env.DB.prepare(`DELETE FROM page_revisions WHERE page_id = ?;`).bind(targetId).run();
    await env.DB.prepare(`DELETE FROM pages WHERE id = ?;`).bind(targetId).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'DELETE_PAGE',
      entityType: 'page',
      entityId: targetId,
      details: `حذف دائمی صفحه: ${(page as any).title}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'صفحه با موفقیت حذف شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/articles
  // ----------------------------------------------------
  if (pathname === '/api/articles' && method === 'GET') {
    const search = url.searchParams.get('search');
    const category = url.searchParams.get('category');
    const status = url.searchParams.get('status');
    const tag = url.searchParams.get('tag');
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '50', 10), 100);
    const offset = parseInt(url.searchParams.get('offset') || '0', 10);

    let whereClauses = ['is_deleted = 0'];
    const params: any[] = [];

    if (!currentUser) {
      whereClauses.push("status = 'published'");
      whereClauses.push("(scheduled_at IS NULL OR scheduled_at <= datetime('now'))");
    } else if (status && status !== 'all') {
      whereClauses.push('status = ?');
      params.push(status);
    }

    if (category) {
      whereClauses.push('category = ?');
      params.push(category);
    }

    if (tag) {
      whereClauses.push('tags_json LIKE ?');
      params.push(`%"${tag}"%`);
    }

    if (search) {
      whereClauses.push('(title LIKE ? OR excerpt LIKE ? OR content LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
    const countRow = await env.DB.prepare(`SELECT COUNT(*) as total FROM articles ${whereSql};`).bind(...params).first();
    const total = Number((countRow as any)?.total || 0);

    const { results } = await env.DB.prepare(`
      SELECT * FROM articles
      ${whereSql}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?;
    `).bind(...params, limit, offset).all();

    const articles = (results || []).map((r: any) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt || '',
      content: r.content,
      featuredImage: r.featured_image || '',
      category: r.category || 'عمومی',
      tags: safeJsonParse(r.tags_json, []),
      authorName: r.author_name,
      authorId: r.author_id || undefined,
      status: r.status,
      scheduledAt: r.scheduled_at || undefined,
      viewsCount: Number(r.views_count || 0),
      seoTitle: r.seo_title || undefined,
      seoDescription: r.seo_description || undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    return json({ success: true, total, articles });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/articles/:slugOrId
  // ----------------------------------------------------
  const articleSlugMatch = pathname.match(/^\/api\/articles\/([^/]+)$/);
  if (articleSlugMatch && method === 'GET') {
    const slugOrId = articleSlugMatch[1];
    const row = await env.DB.prepare(`
      SELECT * FROM articles WHERE (slug = ? OR id = ?) AND is_deleted = 0 LIMIT 1;
    `).bind(slugOrId, slugOrId).first();

    if (!row) return errorJson('مقاله مورد نظر یافت نشد.', 404);

    // If caller is public user and article is published, increment views
    if (!currentUser && (row as any).status === 'published') {
      await env.DB.prepare(`UPDATE articles SET views_count = views_count + 1 WHERE id = ?;`).bind((row as any).id).run();
    }

    const article = {
      id: (row as any).id,
      title: (row as any).title,
      slug: (row as any).slug,
      excerpt: (row as any).excerpt || '',
      content: (row as any).content,
      featuredImage: (row as any).featured_image || '',
      category: (row as any).category || 'عمومی',
      tags: safeJsonParse((row as any).tags_json, []),
      authorName: (row as any).author_name,
      authorId: (row as any).author_id || undefined,
      status: (row as any).status,
      scheduledAt: (row as any).scheduled_at || undefined,
      viewsCount: Number((row as any).views_count || 0) + (!currentUser ? 1 : 0),
      seoTitle: (row as any).seo_title || undefined,
      seoDescription: (row as any).seo_description || undefined,
      createdAt: (row as any).created_at,
      updatedAt: (row as any).updated_at,
    };

    return json({ success: true, article });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/articles
  // ----------------------------------------------------
  if (pathname === '/api/articles' && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    if (!body.title) {
      return errorJson('عنوان مقاله الزامی است.', 400);
    }

    const id = `art-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();
    const rawSlug = body.slug || body.title;
    const cleanSlug = rawSlug.trim().toLowerCase().replace(/[\s\/\\]+/g, '-');

    // Duplicate slug check
    const existing = await env.DB.prepare(`SELECT id FROM articles WHERE slug = ? AND is_deleted = 0;`).bind(cleanSlug).first();
    const finalSlug = existing ? `${cleanSlug}-${Date.now().toString().slice(-4)}` : cleanSlug;

    await env.DB.prepare(`
      INSERT INTO articles (
        id, title, slug, excerpt, content, featured_image, category,
        tags_json, author_name, author_id, status, scheduled_at,
        views_count, seo_title, seo_description, is_deleted, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 0, ?, ?);
    `).bind(
      id,
      body.title.trim(),
      finalSlug,
      body.excerpt || null,
      body.content || '',
      body.featuredImage || null,
      body.category || 'اخبار شهری',
      JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
      body.authorName || currentUser.username,
      currentUser.id,
      body.status || 'published',
      body.scheduledAt || null,
      body.seoTitle || null,
      body.seoDescription || null,
      nowIso,
      nowIso
    ).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'CREATE_ARTICLE',
      entityType: 'article',
      entityId: id,
      details: `ایجاد مقاله: ${body.title.trim()} (${finalSlug})`,
      ip: clientIp,
    });

    return json({ success: true, articleId: id, slug: finalSlug, message: 'مقاله با موفقیت منتشر یا ذخیره شد.' }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/articles/:id
  // ----------------------------------------------------
  if (articleSlugMatch && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const id = articleSlugMatch[1];

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const currentArt = await env.DB.prepare(`SELECT * FROM articles WHERE id = ? AND is_deleted = 0;`).bind(id).first();
    if (!currentArt) return errorJson('مقاله یافت نشد.', 404);

    const nowIso = new Date().toISOString();
    let cleanSlug = (currentArt as any).slug;
    if (body.slug && body.slug.trim()) {
      cleanSlug = body.slug.trim().toLowerCase().replace(/[\s\/\\]+/g, '-');
      const dup = await env.DB.prepare(`SELECT id FROM articles WHERE slug = ? AND id != ? AND is_deleted = 0;`).bind(cleanSlug, id).first();
      if (dup) return errorJson('این نامک مقاله تکراری است.', 400);
    }

    await env.DB.prepare(`
      UPDATE articles SET
        title = COALESCE(?, title),
        slug = ?,
        excerpt = COALESCE(?, excerpt),
        content = COALESCE(?, content),
        featured_image = COALESCE(?, featured_image),
        category = COALESCE(?, category),
        tags_json = CASE WHEN ? IS NOT NULL THEN ? ELSE tags_json END,
        author_name = COALESCE(?, author_name),
        status = COALESCE(?, status),
        scheduled_at = CASE WHEN ? IS NOT NULL THEN ? ELSE scheduled_at END,
        seo_title = COALESCE(?, seo_title),
        seo_description = COALESCE(?, seo_description),
        updated_at = ?
      WHERE id = ?;
    `).bind(
      body.title ? body.title.trim() : null,
      cleanSlug,
      body.excerpt !== undefined ? body.excerpt : null,
      body.content !== undefined ? body.content : null,
      body.featuredImage !== undefined ? body.featuredImage : null,
      body.category || null,
      Array.isArray(body.tags) ? 1 : null,
      Array.isArray(body.tags) ? JSON.stringify(body.tags) : null,
      body.authorName || null,
      body.status || null,
      body.scheduledAt !== undefined ? 1 : null,
      body.scheduledAt || null,
      body.seoTitle || null,
      body.seoDescription || null,
      nowIso,
      id
    ).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_ARTICLE',
      entityType: 'article',
      entityId: id,
      details: `به‌روزرسانی مقاله: ${body.title || (currentArt as any).title}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'مقاله با موفقیت به‌روزرسانی شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: DELETE /api/articles/:id
  // ----------------------------------------------------
  if (articleSlugMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const id = articleSlugMatch[1];

    const currentArt = await env.DB.prepare(`SELECT * FROM articles WHERE id = ?;`).bind(id).first();
    if (!currentArt) return errorJson('مقاله یافت نشد.', 404);

    const nowIso = new Date().toISOString();
    await env.DB.prepare(`UPDATE articles SET is_deleted = 1, updated_at = ? WHERE id = ?;`).bind(nowIso, id).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'DELETE_ARTICLE',
      entityType: 'article',
      entityId: id,
      details: `حذف مقاله: ${(currentArt as any).title}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'مقاله با موفقیت حذف شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/settings
  // ----------------------------------------------------
  if (pathname === '/api/settings' && method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM site_settings;`).all();
    const settingsMap: Record<string, any> = {};

    for (const row of (results || []) as any[]) {
      settingsMap[row.key] = safeJsonParse(row.value_json, row.value_json);
    }

    // Smart default presets if not stored yet
    if (!settingsMap.header) {
      settingsMap.header = {
        title: 'مشگین‌باما',
        subtitle: 'پورتال جامع خدمات، گردشگری و کسب‌وکارهای مشگین‌شهر',
        logoUrl: '',
        topNotice: 'به پورتال جامع خدمات شهری مشگین‌باما خوش آمدید!',
        topNoticeEnabled: true,
        menuItems: [
          { id: 'm-home', title: 'صفحه اصلی', url: '/', target: '_self' },
          { id: 'm-biz', title: 'کسب‌وکارها', url: '/businesses', target: '_self' },
          { id: 'm-attract', title: 'جاذبه‌های گردشگری', url: '/attractions', target: '_self' },
          { id: 'm-articles', title: 'اخبار و رویدادها', url: '/articles', target: '_self' },
          { id: 'm-about', title: 'درباره مشگین‌شهر', url: '/page/about', target: '_self' },
          { id: 'm-contact', title: 'تماس با ما', url: '/page/contact', target: '_self' },
        ],
      };
    }

    if (!settingsMap.footer) {
      settingsMap.footer = {
        aboutText: 'مشگین‌باما کامل‌ترین پلتفرم معرفی و مدیریت کسب‌وکارها، مراکز تفریحی، گردشگری و خدمات شهری مشگین‌شهر با هدف توسعه گردشگری و ارتقای اقتصاد بومی منطقه خیاو است.',
        contactPhone: '۰۴۵-۳۲۵۲۰۰۰۰',
        contactEmail: 'info@meshginbama.ir',
        contactAddress: 'استان اردبیل، مشگین‌شهر، میدان جانبازان، پورتال مشگین‌باما',
        copyrightText: 'تمامی حقوق مادی و معنوی برای سامانه جامع مشگین‌باما محفوظ است.',
        links: [
          { id: 'f-1', title: 'ثبت کسب‌وکار', url: '/#register' },
          { id: 'f-2', title: 'جاذبه‌های طبیعی ساوالان', url: '/attractions' },
          { id: 'f-3', title: 'قوانین و مقررات', url: '/page/terms' },
          { id: 'f-4', title: 'حریم خصوصی', url: '/page/privacy' },
        ],
      };
    }

    if (!settingsMap.theme) {
      settingsMap.theme = {
        primaryColor: '#10264B',
        accentColor: '#FF8A00',
        fontFamily: 'Vazirmatn, sans-serif',
        borderRadius: 'rounded-xl',
      };
    }

    if (!settingsMap.seo) {
      settingsMap.seo = {
        siteName: 'مشگین‌باما',
        defaultTitle: 'مشگین‌باما | بانک اطلاعات شهری و گردشگری مشگین‌شهر',
        defaultDescription: 'راهنمای جامع اماکن گردشگری، کسب‌وکارها، هتل‌ها، رستوران‌ها و خدمات شهری مشگین‌شهر و کوهستان سبلان.',
        ogImage: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
        keywords: 'مشگین‌شهر, خیاو, سبلان, پل معلق, گردشگری مشگین‌شهر, کسب‌وکارهای مشگین‌شهر',
      };
    }

    return json({ success: true, settings: settingsMap });
  }

  // ----------------------------------------------------
  // ROUTE: PUT /api/settings
  // ----------------------------------------------------
  if (pathname === '/api/settings' && method === 'PUT') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);

    let body: any = {};
    try {
      body = await request.json();
    } catch {
      return errorJson('بدنه درخواست نامعتبر است.');
    }

    const nowIso = new Date().toISOString();

    for (const [key, val] of Object.entries(body)) {
      const valStr = typeof val === 'string' ? val : JSON.stringify(val);
      await env.DB.prepare(`
        INSERT INTO site_settings (key, value_json, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at;
      `).bind(key, valStr, nowIso).run();
    }

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'UPDATE_SETTINGS',
      entityType: 'settings',
      entityId: 'global',
      details: `به‌روزرسانی تنظیمات سایت: ${Object.keys(body).join(', ')}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'تنظیمات با موفقیت ذخیره شدند.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/media
  // ----------------------------------------------------
  if (pathname === '/api/media' && method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM media ORDER BY uploaded_at DESC;`).all();
    
    // Efficiently scan references to detect where media is used
    const [bizRows, catRows, attrRows, pageRows, artRows, settingRows] = await Promise.all([
      env.DB.prepare(`SELECT id, name, image, features_json FROM businesses WHERE is_deleted = 0;`).all(),
      env.DB.prepare(`SELECT id, name, image_url FROM categories WHERE is_deleted = 0;`).all(),
      env.DB.prepare(`SELECT id, name, image, gallery_json FROM attractions WHERE is_deleted = 0;`).all(),
      env.DB.prepare(`SELECT id, title, content FROM pages;`).all(),
      env.DB.prepare(`SELECT id, title, featured_image, content FROM articles WHERE is_deleted = 0;`).all(),
      env.DB.prepare(`SELECT key, value_json FROM site_settings;`).all(),
    ]);

    const mediaList = (results || []).map((r: any) => {
      const url = r.url;
      const usedIn: string[] = [];

      // Check businesses
      for (const b of (bizRows?.results || []) as any[]) {
        if (b.image === url || (b.features_json && b.features_json.includes(url))) {
          usedIn.push(`کسب‌وکار: ${b.name}`);
        }
      }
      // Check categories
      for (const c of (catRows?.results || []) as any[]) {
        if (c.image_url === url) {
          usedIn.push(`دسته‌بندی: ${c.name}`);
        }
      }
      // Check attractions
      for (const a of (attrRows?.results || []) as any[]) {
        if (a.image === url || (a.gallery_json && a.gallery_json.includes(url))) {
          usedIn.push(`جاذبه: ${a.name}`);
        }
      }
      // Check pages
      for (const p of (pageRows?.results || []) as any[]) {
        if (p.content && p.content.includes(url)) {
          usedIn.push(`برگه: ${p.title}`);
        }
      }
      // Check articles
      for (const art of (artRows?.results || []) as any[]) {
        if (art.featured_image === url || (art.content && art.content.includes(url))) {
          usedIn.push(`مقاله: ${art.title}`);
        }
      }
      // Check site settings
      for (const s of (settingRows?.results || []) as any[]) {
        if (s.value_json && s.value_json.includes(url)) {
          usedIn.push(`تنظیمات سایت: ${s.key}`);
        }
      }

      return {
        id: r.id,
        filename: r.filename,
        url: r.url,
        size: r.size,
        mimeType: r.mime_type,
        altText: r.alt_text || undefined,
        uploadedAt: r.uploaded_at,
        usageCount: usedIn.length,
        usedIn,
      };
    });

    return json({ success: true, media: mediaList });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/media/upload
  // ----------------------------------------------------
  if (pathname === '/api/media/upload' && method === 'POST') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    try {
      const body = await request.json() as any;
      const { filename, mimeType, dataBase64, altText } = body;

      if (!filename || !dataBase64) {
        return errorJson('نام فایل و داده تصویر الزامی است.', 400);
      }

      if (mimeType && !mimeType.startsWith('image/')) {
        return errorJson('فقط فایل‌های تصویری مجاز هستند.', 400);
      }

      const approxSize = Math.round(dataBase64.length * 0.75);
      if (approxSize > 10 * 1024 * 1024) {
        return errorJson('حجم فایل نباید بیش از ۱۰ مگابایت باشد.', 400);
      }

      const uploadResult = await storage.upload({
        filename,
        mimeType: mimeType || 'image/jpeg',
        dataBase64,
        size: approxSize,
      }, env);

      const id = `media_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const uploadedAt = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO media (id, filename, r2_key, url, size, mime_type, alt_text, uploaded_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?);
      `).bind(
        id,
        filename,
        uploadResult.publicId || null,
        uploadResult.url,
        uploadResult.size,
        mimeType || 'image/jpeg',
        altText || filename.split('.')[0],
        uploadedAt
      ).run();

      const newMediaItem = {
        id,
        filename,
        url: uploadResult.url,
        size: uploadResult.size,
        mimeType: mimeType || 'image/jpeg',
        altText: altText || filename.split('.')[0],
        uploadedAt,
        usageCount: 0,
        usedIn: [],
      };

      await recordAuditLog(env, {
        userId: currentUser.id,
        username: currentUser.username,
        action: 'UPLOAD_MEDIA',
        entityType: 'media',
        entityId: id,
        details: `بارگذاری تصویر: ${filename} (${uploadResult.url.substring(0, 40)}...)`,
        ip: clientIp,
      });

      return json({ success: true, media: newMediaItem });
    } catch (err: any) {
      return errorJson(err?.message || 'خطا در بارگذاری و ذخیره تصویر.', 500);
    }
  }

  // ----------------------------------------------------
  // ROUTE: DELETE /api/media/:id
  // ----------------------------------------------------
  const mediaDetailMatch = pathname.match(/^\/api\/media\/([^/]+)$/);
  if (mediaDetailMatch && method === 'DELETE') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const id = mediaDetailMatch[1];

    const mediaItem = await env.DB.prepare(`SELECT * FROM media WHERE id = ?;`).bind(id).first();
    if (!mediaItem) return errorJson('تصویر مورد نظر یافت نشد.', 404);

    const imageUrl = (mediaItem as any).url;
    const [bizRef, catRef, attrRef, pageRef, artRef] = await Promise.all([
      env.DB.prepare(`SELECT COUNT(*) as c FROM businesses WHERE image = ? OR features_json LIKE ?;`).bind(imageUrl, `%${imageUrl}%`).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM categories WHERE image_url = ?;`).bind(imageUrl).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM attractions WHERE image = ? OR gallery_json LIKE ?;`).bind(imageUrl, `%${imageUrl}%`).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM pages WHERE content LIKE ?;`).bind(`%${imageUrl}%`).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM articles WHERE (featured_image = ? OR content LIKE ?) AND is_deleted = 0;`).bind(imageUrl, `%${imageUrl}%`).first(),
    ]);

    const totalRefs = Number((bizRef as any)?.c || 0) +
                      Number((catRef as any)?.c || 0) +
                      Number((attrRef as any)?.c || 0) +
                      Number((pageRef as any)?.c || 0) +
                      Number((artRef as any)?.c || 0);

    if (totalRefs > 0) {
      return errorJson(`این تصویر در ${totalRefs} بخش از سایت (کسب‌وکارها، مقالات، برگه‌ها یا جاذبه‌ها) در حال استفاده است و برای حفظ یکپارچگی سایت قابل حذف نیست. ابتدا آن را از بخش‌های مربوطه خارج نمایید.`, 400);
    }

    await storage.delete((mediaItem as any).r2_key || id, env);
    await env.DB.prepare(`DELETE FROM media WHERE id = ?;`).bind(id).run();

    await recordAuditLog(env, {
      userId: currentUser.id,
      username: currentUser.username,
      action: 'DELETE_MEDIA',
      entityType: 'media',
      entityId: id,
      details: `حذف فایل رسانه: ${(mediaItem as any).filename}`,
      ip: clientIp,
    });

    return json({ success: true, message: 'رسانه با موفقیت حذف شد.' });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/stats
  // ----------------------------------------------------
  if (pathname === '/api/stats' && method === 'GET') {
    const [bizStats, catCount, attrCount, pageStats, artStats, mediaCount, auditCount, userCount] = await Promise.all([
      env.DB.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN is_deleted = 0 THEN 1 ELSE 0 END) as active,
          SUM(CASE WHEN is_deleted = 0 AND status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN is_deleted = 0 AND is_verified = 1 THEN 1 ELSE 0 END) as verified
        FROM businesses;
      `).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM categories WHERE is_deleted = 0;`).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM attractions WHERE is_deleted = 0;`).first(),
      env.DB.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END) as published,
          SUM(CASE WHEN is_published = 0 THEN 1 ELSE 0 END) as draft
        FROM pages;
      `).first(),
      env.DB.prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'published' AND is_deleted = 0 THEN 1 ELSE 0 END) as published,
          SUM(CASE WHEN status = 'draft' AND is_deleted = 0 THEN 1 ELSE 0 END) as draft,
          SUM(CASE WHEN status = 'scheduled' AND is_deleted = 0 THEN 1 ELSE 0 END) as scheduled
        FROM articles;
      `).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM media;`).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM audit_logs;`).first(),
      env.DB.prepare(`SELECT COUNT(*) as c FROM users;`).first(),
    ]);

    const isCloudinaryConfigured = Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_UPLOAD_PRESET);

    return json({
      success: true,
      stats: {
        totalBusinesses: Number(bizStats?.active || 0),
        pendingCount: Number(bizStats?.pending || 0),
        verifiedCount: Number(bizStats?.verified || 0),
        totalCategories: Number(catCount?.c || 0),
        totalAttractions: Number(attrCount?.c || 0),
        totalPages: Number(pageStats?.total || 0),
        publishedPages: Number(pageStats?.published || 0),
        draftPages: Number(pageStats?.draft || 0),
        totalArticles: Number(artStats?.total || 0),
        publishedArticles: Number(artStats?.published || 0),
        draftArticles: Number(artStats?.draft || 0),
        scheduledArticles: Number(artStats?.scheduled || 0),
        totalMedia: Number(mediaCount?.c || 0),
        totalAuditLogs: Number(auditCount?.c || 0),
        totalUsers: Number(userCount?.c || 0),
        systemHealth: 'optimal',
        storageProvider: isCloudinaryConfigured ? 'Cloudinary Cloud CDN' : 'Local Fallback Storage',
        lastUpdated: new Date().toISOString(),
      },
    });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/audit-logs
  // ----------------------------------------------------
  if (pathname === '/api/audit-logs' && method === 'GET') {
    if (!currentUser) return errorJson('دسترسی غیرمجاز.', 401);
    const limit = parseInt(url.searchParams.get('limit') || '50', 10);
    const { results } = await env.DB.prepare(`
      SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?;
    `).bind(limit).all();

    return json({ success: true, logs: results || [] });
  }

  return errorJson(`مسیر API مورد نظر در D1 یافت نشد: ${method} ${pathname}`, 404);
}
