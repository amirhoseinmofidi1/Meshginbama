import { db, verifyPassword, hashPassword } from './db';

console.log('--- STARTING DATABASE & AUTH VERIFICATION ---');

// 1. Verify DB stats
const stats = db.getStats();
console.log('Database Stats:', stats);

if (stats.totalBusinesses < 10) {
  throw new Error(`Businesses count too low: ${stats.totalBusinesses}`);
}
if (stats.totalCategories < 20) {
  throw new Error(`Categories count expected >= 20, got: ${stats.totalCategories}`);
}
if (stats.totalAttractions < 5) {
  throw new Error(`Attractions count expected >= 5, got: ${stats.totalAttractions}`);
}

// 2. Verify Super Admin User
const adminUser = db.findUserByUsername('admin');
if (!adminUser) {
  throw new Error('Initial super admin user not found!');
}
console.log('Found Admin User:', {
  id: adminUser.id,
  username: adminUser.username,
  name: adminUser.name,
  role: adminUser.role,
  hasHash: !!adminUser.passwordHash,
  hasSalt: !!adminUser.salt,
});

// 3. Verify Default Password
const isPasswordValid = verifyPassword('Meshgin1405@Admin', adminUser.passwordHash, adminUser.salt);
console.log('Admin password verification successfully validated:', isPasswordValid);
if (!isPasswordValid) {
  throw new Error('Default password verification failed!');
}

// 4. Verify Session Creation
const session = db.createSession(adminUser.id, '127.0.0.1', 'TestRunner');
if (!session || !session.token) {
  throw new Error('Session creation failed!');
}
console.log('Created Session Token:', session.token.slice(0, 16) + '...');

const retrievedSession = db.getSession(session.token);
if (!retrievedSession || retrievedSession.user.username !== 'admin') {
  throw new Error('Session retrieval failed!');
}
console.log('Retrieved Session successfully for user:', retrievedSession.user.name);

// Clean up test session
db.removeSession(session.token);

console.log('--- ALL VERIFICATIONS PASSED SUCCESSFULLY! ---');
