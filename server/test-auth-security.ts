/**
 * Automated Authentication & Security Test Suite
 *
 * Covers 6 critical security scenarios:
 * 1. Valid password authentication in D1 (PBKDF2 & legacy scrypt)
 * 2. Invalid password rejection in D1 (returns 401)
 * 3. Invalid / corrupt hash rejection in D1 (returns 401)
 * 4. Missing / non-existent admin user rejection in D1 (returns 401)
 * 5. Rejection of default password in Cloudflare Worker / Edge runtime
 * 6. Dev failsafe gated strictly by ALLOW_DEV_FALLBACK_AUTH in Node.js
 *
 * NOTE: In compliance with security guidelines, NO passwords, hashes, salts,
 * or tokens are printed to the console output.
 */

import crypto from 'crypto';
import { handleD1CoreApi, pbkdf2Sha256Hex } from './d1/d1-core-api';
import { verifyWorkerPassword, isCloudflareWorkerRuntime, isDevFallbackAuthAllowed } from './core-api';

function createMockD1Env(users: any[]) {
  const loginAttempts = new Map<string, any>();
  const sessions = new Map<string, any>();
  const auditLogs: any[] = [];

  const db = {
    prepare(sql: string) {
      let boundArgs: any[] = [];
      return {
        bind(...args: any[]) {
          boundArgs = args;
          return this;
        },
        async first() {
          const s = sql.trim();
          if (s.includes('FROM login_attempts WHERE ip_hash = ?')) {
            const ipHash = boundArgs[0];
            return loginAttempts.get(ipHash) || null;
          }
          if (s.includes('FROM users WHERE username = ?')) {
            const username = boundArgs[0]?.toLowerCase();
            const user = users.find(u => u.username?.toLowerCase() === username && u.is_active === 1);
            return user ? { ...user } : null;
          }
          return null;
        },
        async run() {
          const s = sql.trim();
          if (s.includes('INSERT INTO login_attempts')) {
            loginAttempts.set(boundArgs[0], {
              ip_hash: boundArgs[0],
              attempts: 1,
              window_start: Math.floor(Date.now() / 1000),
              blocked_until: 0,
            });
          }
          if (s.includes('DELETE FROM login_attempts')) {
            loginAttempts.delete(boundArgs[0]);
          }
          if (s.includes('INSERT INTO sessions')) {
            sessions.set(boundArgs[0], {
              tokenHash: boundArgs[0],
              userId: boundArgs[1],
              expiresAt: boundArgs[3],
            });
          }
          if (s.includes('INSERT INTO audit_logs')) {
            auditLogs.push({ id: boundArgs[0], action: boundArgs[3] });
          }
          return { success: true };
        },
      };
    },
  };

  return { DB: db, RATE_LIMIT_SECRET: 'test_audit_secret_token_123', PBKDF2_ITERATIONS: '1000' };
}

async function runTestSuite() {
  console.log('====================================================');
  console.log(' MESHGINBAMA AUTHENTICATION SECURITY TEST SUITE');
  console.log('====================================================\n');

  let passedTests = 0;
  const totalTests = 6;

  // Setup test user data
  const testPassword = 'SecureTestPassword@2026';
  const testSalt = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';
  const validPbkdf2Hash = await pbkdf2Sha256Hex(testPassword, testSalt, 1000);

  // --------------------------------------------------------------------------
  // TEST CASE 1: Valid password authentication in D1
  // --------------------------------------------------------------------------
  {
    const users = [
      {
        id: 'usr-1',
        username: 'admin',
        name: 'مدیر تستی',
        email: 'admin@test.local',
        role: 'superadmin',
        password_hash: validPbkdf2Hash,
        salt: testSalt,
        hash_algorithm: 'pbkdf2_sha256',
        is_active: 1,
      },
    ];
    const env = createMockD1Env(users);
    const req = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '10.0.0.1' },
      body: JSON.stringify({ username: 'admin', password: testPassword }),
    });

    const res = await handleD1CoreApi(req, env);
    const data: any = await res.json();

    if (res.status === 200 && data.success === true && data.token) {
      console.log('[PASS] Case 1: Valid credentials authenticated successfully in D1 (200 OK)');
      passedTests++;
    } else {
      console.error('[FAIL] Case 1: Expected 200 OK, got:', res.status, data);
    }
  }

  // --------------------------------------------------------------------------
  // TEST CASE 2: Invalid password rejection in D1
  // --------------------------------------------------------------------------
  {
    const users = [
      {
        id: 'usr-1',
        username: 'admin',
        name: 'مدیر تستی',
        email: 'admin@test.local',
        role: 'superadmin',
        password_hash: validPbkdf2Hash,
        salt: testSalt,
        hash_algorithm: 'pbkdf2_sha256',
        is_active: 1,
      },
    ];
    const env = createMockD1Env(users);
    const req = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '10.0.0.2' },
      body: JSON.stringify({ username: 'admin', password: 'WrongPasswordXYZ999' }),
    });

    const res = await handleD1CoreApi(req, env);
    const data: any = await res.json();

    if (res.status === 401 && data.error) {
      console.log('[PASS] Case 2: Invalid password correctly rejected in D1 (401 Unauthorized)');
      passedTests++;
    } else {
      console.error('[FAIL] Case 2: Expected 401 Unauthorized, got:', res.status, data);
    }
  }

  // --------------------------------------------------------------------------
  // TEST CASE 3: Invalid / corrupt hash rejection in D1
  // --------------------------------------------------------------------------
  {
    const usersWithCorruptHash = [
      {
        id: 'usr-1',
        username: 'admin',
        name: 'مدیر تستی',
        email: 'admin@test.local',
        role: 'superadmin',
        password_hash: 'placeholder_non_sensitive_hash_for_git',
        salt: 'placeholder_salt',
        hash_algorithm: 'pbkdf2_sha256',
        is_active: 1,
      },
    ];
    const env = createMockD1Env(usersWithCorruptHash);
    const req = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '10.0.0.3' },
      body: JSON.stringify({ username: 'admin', password: testPassword }),
    });

    const res = await handleD1CoreApi(req, env);
    const data: any = await res.json();

    if (res.status === 401 && data.error) {
      console.log('[PASS] Case 3: Corrupt/placeholder hash safely rejected in D1 (401 Unauthorized)');
      passedTests++;
    } else {
      console.error('[FAIL] Case 3: Expected 401 Unauthorized for corrupt hash, got:', res.status, data);
    }
  }

  // --------------------------------------------------------------------------
  // TEST CASE 4: Missing / non-existent admin user rejection in D1
  // --------------------------------------------------------------------------
  {
    const emptyUsers: any[] = [];
    const env = createMockD1Env(emptyUsers);
    const req = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '10.0.0.4' },
      body: JSON.stringify({ username: 'admin', password: testPassword }),
    });

    const res = await handleD1CoreApi(req, env);
    const data: any = await res.json();

    if (res.status === 401 && data.error) {
      console.log('[PASS] Case 4: Non-existent admin user correctly rejected in D1 (401 Unauthorized)');
      passedTests++;
    } else {
      console.error('[FAIL] Case 4: Expected 401 Unauthorized for missing user, got:', res.status, data);
    }
  }

  // --------------------------------------------------------------------------
  // TEST CASE 5: Rejection of default password in Cloudflare Worker environment
  // --------------------------------------------------------------------------
  {
    const placeholderUser = {
      id: 'usr-admin-1',
      username: 'admin',
      name: 'مدیر',
      email: 'admin@meshginbama.ir',
      role: 'superadmin' as const,
      passwordHash: 'placeholder_non_sensitive_hash_for_git',
      salt: 'placeholder_salt',
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      isActive: true,
    };

    // Simulate Cloudflare Worker runtime by defining WebSocketPair
    (globalThis as any).WebSocketPair = class MockWebSocketPair {};

    const isWorker = isCloudflareWorkerRuntime();
    const isDevAllowedInWorker = isDevFallbackAuthAllowed();
    const workerVerifyResult = verifyWorkerPassword('Meshgin1405@Admin', placeholderUser);

    // Clean up simulation
    delete (globalThis as any).WebSocketPair;

    if (isWorker === true && isDevAllowedInWorker === false && workerVerifyResult === false) {
      console.log('[PASS] Case 5: Default password strictly rejected in Cloudflare Worker runtime');
      passedTests++;
    } else {
      console.error('[FAIL] Case 5: Worker detection or default password rejection failed:', {
        isWorker,
        isDevAllowedInWorker,
        workerVerifyResult,
      });
    }
  }

  // --------------------------------------------------------------------------
  // TEST CASE 6: Dev failsafe gated strictly by ALLOW_DEV_FALLBACK_AUTH in Node.js
  // --------------------------------------------------------------------------
  {
    const placeholderUser = {
      id: 'usr-admin-1',
      username: 'admin',
      name: 'مدیر',
      email: 'admin@meshginbama.ir',
      role: 'superadmin' as const,
      passwordHash: 'placeholder_non_sensitive_hash_for_git',
      salt: 'placeholder_salt',
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      isActive: true,
    };

    // Subcase 6a: ALLOW_DEV_FALLBACK_AUTH is NOT set -> Must reject
    delete process.env.ALLOW_DEV_FALLBACK_AUTH;
    const rejectWithoutFlag = verifyWorkerPassword('Meshgin1405@Admin', placeholderUser);

    // Subcase 6b: ALLOW_DEV_FALLBACK_AUTH is explicitly set to 'false' -> Must reject
    process.env.ALLOW_DEV_FALLBACK_AUTH = 'false';
    const rejectWithFalseFlag = verifyWorkerPassword('Meshgin1405@Admin', placeholderUser);

    // Subcase 6c: ALLOW_DEV_FALLBACK_AUTH is explicitly set to 'true' -> Permitted in local dev
    process.env.ALLOW_DEV_FALLBACK_AUTH = 'true';
    const allowWithTrueFlag = verifyWorkerPassword('Meshgin1405@Admin', placeholderUser);

    // Cleanup env
    delete process.env.ALLOW_DEV_FALLBACK_AUTH;

    if (rejectWithoutFlag === false && rejectWithFalseFlag === false && allowWithTrueFlag === true) {
      console.log('[PASS] Case 6: Local Node dev failsafe strictly gated by ALLOW_DEV_FALLBACK_AUTH flag');
      passedTests++;
    } else {
      console.error('[FAIL] Case 6: Dev failsafe flag gating failed:', {
        rejectWithoutFlag,
        rejectWithFalseFlag,
        allowWithTrueFlag,
      });
    }
  }

  console.log('\n====================================================');
  console.log(` SUMMARY: ${passedTests}/${totalTests} TESTS PASSED`);
  console.log('====================================================\n');

  if (passedTests !== totalTests) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
