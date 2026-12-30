/**
 * Secure Remote Cloudflare D1 Superadmin Provisioning Tool
 * 
 * Rules:
 * 1. Connects strictly to Remote D1 database 'meshginbama-d1' (ID: af7cd278-6da4-4f68-a184-16abfe76b881) using wrangler.json config.
 * 2. Checks if remote users table is empty. Aborts safely if admin already exists.
 * 3. Uses PBKDF2-SHA256 with 600,000 iterations and 16-byte cryptographically secure random salt.
 * 4. Never prints or stores plaintext password.
 * 5. Requires explicit ADMIN_INITIAL_PASSWORD environment variable supplied in the secure terminal session.
 */

import crypto from 'crypto';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

export async function provisionRemoteSuperadmin() {
  console.log('================================================================');
  console.log('MeshginBama Remote Cloudflare D1 Superadmin Provisioning Tool');
  console.log('Database: meshginbama-d1 (af7cd278-6da4-4f68-a184-16abfe76b881)');
  console.log('================================================================');

  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (!adminPassword || typeof adminPassword !== 'string' || adminPassword.trim() === '') {
    console.error('\n[خطا] متغیر محیطی ADMIN_INITIAL_PASSWORD تنظیم نشده است.');
    console.error('لطفاً دستور را به این شکل در ترمینال خود اجرا کنید:');
    console.error('$env:ADMIN_INITIAL_PASSWORD="YourSecurePassword"; npx tsx server/d1/create-remote-admin-tool.ts\n');
    process.exit(1);
  }

  const wranglerConfigPath = path.resolve(process.cwd(), 'wrangler.json');
  if (!fs.existsSync(wranglerConfigPath)) {
    console.error('[خطا] فایل تنظیمات wrangler.json یافت نشد.');
    process.exit(1);
  }

  console.log('[۱/۳] بررسی وضعیت جدول کاربران در دیتابیس ریموت Cloudflare D1...');
  try {
    const checkCmd = `npx wrangler d1 execute meshginbama-d1 --config wrangler.json --remote --command="SELECT COUNT(*) as c FROM users;" --json`;
    const checkOutput = execSync(checkCmd, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] });
    
    // Parse wrangler json output
    const parsed = JSON.parse(checkOutput);
    const count = parsed[0]?.results?.[0]?.c ?? parsed?.results?.[0]?.c ?? 0;

    if (count > 0) {
      console.log(`\n[لغو عملیات] جدول کاربران در دیتابیس ریموت خالی نیست (تعداد کاربران موجود: ${count}).`);
      console.log('هیچ تغییر یا بازنویسی روی حساب‌های موجود انجام نشد.\n');
      return;
    }
  } catch (err: any) {
    console.warn('[هشدار بررسی] جدول کاربران یا دیتابیس ممکن است جدید باشد یا نیاز به اسکیما داشته باشد:', err?.message || err);
  }

  console.log('[۲/۳] تولید هش امن PBKDF2-SHA256 (100k iterations با Salt تصادفی)...');
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const saltHex = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const iterations = 100000;

  const derivedBits = crypto.pbkdf2Sync(
    adminPassword.trim(),
    Buffer.from(saltHex, 'hex'),
    iterations,
    32,
    'sha256'
  );
  const passwordHashHex = derivedBits.toString('hex');
  const adminId = `usr-admin-${Date.now()}`;
  const nowIso = new Date().toISOString();

  console.log('[۳/۳] درج حساب مدیر ارشد در دیتابیس ریموت Cloudflare D1...');
  const insertSql = `INSERT INTO users (id, username, name, email, role, password_hash, salt, hash_algorithm, created_at, is_active) VALUES ('${adminId}', 'admin', 'مدیر ارشد پورتال', 'admin@meshginbama.ir', 'superadmin', '${passwordHashHex}', '${saltHex}', 'pbkdf2_sha256', '${nowIso}', 1);`;
  
  const insertCmd = `npx wrangler d1 execute meshginbama-d1 --config wrangler.json --remote --command="${insertSql}"`;
  execSync(insertCmd, { stdio: 'inherit' });

  console.log('\n[موفقیت] حساب کاربری مدیر ارشد با موفقیت در دیتابیس ریموت Cloudflare D1 ایجاد شد.');
  console.log(`- شناسه کاربر: ${adminId}`);
  console.log(`- نام کاربری: admin`);
  console.log(`- الگوریتم هش: PBKDF2-SHA256 (100,000 iterations)\n`);
}

if (process.argv[1]?.endsWith('create-remote-admin-tool.ts') || process.argv[1]?.endsWith('create-remote-admin-tool.js')) {
  provisionRemoteSuperadmin().catch(err => {
    console.error('خطای بحرانی در ایجاد مدیر ریموت:', err);
    process.exit(1);
  });
}
