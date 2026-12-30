/**
 * Secure Standalone Superadmin Provisioning Tool for Cloudflare D1
 *
 * Features:
 * 1. Zero hardcoded passwords in code or Git.
 * 2. Uses PBKDF2-SHA256 with 600,000 iterations and a 16-byte cryptographically secure random salt.
 * 3. Idempotent: If 'admin' user already exists, it aborts safely without altering or resetting the existing password.
 * 4. Requires explicit execution by the project administrator via ADMIN_INITIAL_PASSWORD env var.
 */

import { getNodeD1Database } from './node-d1-binding';
import crypto from 'crypto';

export async function provisionSecureSuperadmin(customDbPath?: string) {
  console.log('====================================================');
  console.log('MeshginBama Secure Superadmin Provisioning Utility');
  console.log('====================================================');

  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (!adminPassword || typeof adminPassword !== 'string' || adminPassword.trim() === '') {
    console.error('\n[ERROR] متغیر محیطی ADMIN_INITIAL_PASSWORD تنظیم نشده است.');
    console.error('لطفاً قبل از اجرای این ابزار، رمز عبور مورد نظر را در محیط خود ست کنید:');
    console.error('مثال (Linux/Mac): ADMIN_INITIAL_PASSWORD="YourSecurePassword123" npx tsx server/d1/create-admin-tool.ts');
    console.error('مثال (Windows PowerShell): $env:ADMIN_INITIAL_PASSWORD="YourSecurePassword123"; npx tsx server/d1/create-admin-tool.ts\n');
    process.exit(1);
  }

  const db = getNodeD1Database(customDbPath);

  // 1. Check if 'admin' user already exists
  const existingAdmin = await db.prepare(`
    SELECT id, username, role FROM users WHERE username = 'admin' COLLATE NOCASE LIMIT 1;
  `).first<{ id: string; username: string; role: string }>();

  if (existingAdmin) {
    console.log(`\n[حفاظت از حساب موجود] حساب کاربری مدیر ('admin') با شناسه ${existingAdmin.id} از قبل در دیتابیس موجود است.`);
    console.log('رمز عبور و تنظیمات حساب موجود دست‌نخورده باقی ماند و هیچ بازنویسی انجام نشد.\n');
    return { success: true, action: 'SKIPPED_EXISTS', adminId: existingAdmin.id };
  }

  // 2. Generate secure PBKDF2-SHA256 hash with random salt
  const saltBytes = new Uint8Array(16);
  crypto.getRandomValues(saltBytes);
  const saltHex = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const iterations = 600000;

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

  // 3. Insert secure superadmin
  await db.prepare(`
    INSERT INTO users (id, username, name, email, role, password_hash, salt, hash_algorithm, created_at, is_active)
    VALUES (?, 'admin', 'مدیر ارشد پورتال', 'admin@meshginbama.ir', 'superadmin', ?, ?, 'pbkdf2_sha256', ?, 1);
  `).bind(adminId, passwordHashHex, saltHex, nowIso).run();

  console.log(`\n[موفقیت] حساب کاربری مدیر ارشد ('admin') با موفقیت در دیتابیس ایجاد شد.`);
  console.log(`- شناسه: ${adminId}`);
  console.log(`- الگوریتم هش: PBKDF2-SHA256 (600k iterations)`);
  console.log(`- تاریخ ایجاد: ${nowIso}\n`);

  return { success: true, action: 'CREATED', adminId };
}

// Allow direct CLI execution
if (process.argv[1]?.endsWith('create-admin-tool.ts') || process.argv[1]?.endsWith('create-admin-tool.js')) {
  provisionSecureSuperadmin().catch(err => {
    console.error('Fatal Admin Provisioning Error:', err);
    process.exit(1);
  });
}
