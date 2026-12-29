/**
 * MeshginBama Cloudflare D1 & R2 Production Core API Handler
 * Full-featured, hardened implementation with PBKDF2-600K lazy migration,
 * atomic HMAC-SHA256 rate limiting, numeric Unix sessions, and business_media SSOT.
 */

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

    const iterations = parseInt(env.PBKDF2_ITERATIONS || '600000', 10) || 600000;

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

    const formatted = (results || []).map((row: any) => ({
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
      features: JSON.parse(row.features_json || '[]'),
      instagram: row.instagram || undefined,
      website: row.website || undefined,
      isSampleData: Boolean(row.is_sample_data),
      isDeleted: Boolean(row.is_deleted),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    return json({ success: true, count: formatted.length, businesses: formatted });
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/businesses/:id
  // ----------------------------------------------------
  const bizDetailMatch = pathname.match(/^\/api\/businesses\/([^/]+)$/);
  if (bizDetailMatch && method === 'GET') {
    const id = bizDetailMatch[1];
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
      WHERE b.id = ? LIMIT 1;
    `).bind(id).first();

    if (!row) return errorJson('کسب‌وکار مورد نظر یافت نشد.', 404);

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
      features: JSON.parse(row.features_json || '[]'),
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
    const slug = body.slug || body.name.toLowerCase().replace(/[\s\W]+/g, '-');
    const nowIso = new Date().toISOString();
    const featuresJson = JSON.stringify(Array.isArray(body.features) ? body.features : []);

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
        const r2Key = urlStr.startsWith('/media/') ? urlStr.replace(/^\/media\//, '') : null;
        await env.DB.prepare(`
          INSERT INTO business_media (id, business_id, r2_key, url, sort_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?);
        `).bind(`bm-${newId}-${i + 1}`, newId, r2Key, urlStr, i + 1, nowIso).run();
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
        business: { id: newId, name: body.name, ...body, status: assignedStatus },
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

    const featuresJson = body.features ? JSON.stringify(body.features) : existing.features_json;

    await env.DB.prepare(`
      UPDATE businesses SET
        name = COALESCE(?, name),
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
      // Fetch old media
      const { results: oldMedia } = await env.DB.prepare(`SELECT * FROM business_media WHERE business_id = ?;`).bind(id).all();
      const newUrls = new Set(body.gallery);

      // Delete removed images from R2
      if (env.MEDIA_BUCKET && oldMedia) {
        for (const item of oldMedia) {
          if (!newUrls.has(item.url) && item.r2_key) {
            try {
              await env.MEDIA_BUCKET.delete(item.r2_key);
            } catch (delErr) {
              // Log into pending_media_deletions for retry
              await env.DB.prepare(`
                INSERT INTO pending_media_deletions (id, r2_key, created_at, retry_count, last_error)
                VALUES (?, ?, unixepoch(), 1, ?);
              `).bind(`pmd-${Date.now()}`, item.r2_key, String(delErr)).run();
            }
          }
        }
      }

      // Re-insert business_media
      await env.DB.prepare(`DELETE FROM business_media WHERE business_id = ?;`).bind(id).run();
      for (let i = 0; i < body.gallery.length; i++) {
        const urlStr = body.gallery[i];
        const r2Key = urlStr.startsWith('/media/') ? urlStr.replace(/^\/media\//, '') : null;
        await env.DB.prepare(`
          INSERT INTO business_media (id, business_id, r2_key, url, sort_order, created_at)
          VALUES (?, ?, ?, ?, ?, ?);
        `).bind(`bm-${id}-${i + 1}`, id, r2Key, urlStr, i + 1, nowIso).run();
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
  // ROUTE: GET /api/pages
  // ----------------------------------------------------
  if (pathname === '/api/pages' && method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM pages WHERE is_published = 1;`).all();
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
  // ROUTE: GET /api/media
  // ----------------------------------------------------
  if (pathname === '/api/media' && method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM media ORDER BY uploaded_at DESC;`).all();
    const media = (results || []).map((r: any) => ({
      id: r.id,
      filename: r.filename,
      url: r.url,
      size: r.size,
      mimeType: r.mime_type,
      altText: r.alt_text || undefined,
      uploadedAt: r.uploaded_at,
    }));
    return json({ success: true, media });
  }

  // ----------------------------------------------------
  // ROUTE: POST /api/media/upload (R2 Direct Upload with Compensating Cleanup)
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
    const r2Key = `uploads/${cleanFilename}`;
    const base64Data = dataBase64.replace(/^data:[^;]+;base64,/, '');
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    const mime = mimeType || 'image/jpeg';
    let publicUrl = `/media/${r2Key}`;

    // Upload to R2 if bound
    if (env.MEDIA_BUCKET && typeof env.MEDIA_BUCKET.put === 'function') {
      try {
        await env.MEDIA_BUCKET.put(r2Key, binaryData, {
          httpMetadata: {
            contentType: mime,
            cacheControl: 'public, max-age=31536000, immutable',
          },
        });
        if (env.PUBLIC_MEDIA_URL) {
          publicUrl = `${env.PUBLIC_MEDIA_URL.replace(/\/+$/, '')}/${r2Key}`;
        }
      } catch (r2Err) {
        return errorJson('خطا در ذخیره‌سازی فایل در باکت R2.', 500);
      }
    }

    // Insert to D1 with Compensating Rollback on Failure
    const mediaId = `med-${Date.now()}`;
    const nowIso = new Date().toISOString();

    try {
      await env.DB.prepare(`
        INSERT INTO media (id, filename, r2_key, url, size, mime_type, alt_text, uploaded_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?);
      `).bind(
        mediaId,
        cleanFilename,
        r2Key,
        publicUrl,
        binaryData.length,
        mime,
        altText || filename,
        nowIso
      ).run();
    } catch (d1Err) {
      // Compensating action: Delete from R2 to prevent orphan file
      if (env.MEDIA_BUCKET) {
        try {
          await env.MEDIA_BUCKET.delete(r2Key);
        } catch {}
      }
      return errorJson('خطا در ثبت فراداده رسانه در پایگاه داده.', 500);
    }

    const mediaItem = {
      id: mediaId,
      filename: cleanFilename,
      url: publicUrl,
      size: binaryData.length,
      mimeType: mime,
      altText: altText || filename,
      uploadedAt: nowIso,
    };

    return json({ success: true, media: mediaItem }, 201);
  }

  // ----------------------------------------------------
  // ROUTE: GET /api/stats
  // ----------------------------------------------------
  if (pathname === '/api/stats' && method === 'GET') {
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
      success: true,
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
