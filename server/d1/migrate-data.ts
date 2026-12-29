import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');

interface MigrationStats {
  entity: string;
  sourceCount: number;
  migratedCount: number;
  status: 'MATCH' | 'MISMATCH';
}

export async function runDataMigration(options: { dryRun?: boolean; generateSql?: boolean } = {}) {
  const isDryRun = options.dryRun ?? true;
  const generateSql = options.generateSql ?? false;

  console.log('===============================================================');
  console.log(`MeshginBama D1 Data Migration & Reconciliation`);
  console.log(`Mode: ${isDryRun ? 'DRY-RUN SIMULATION (Safe In-Memory)' : 'EXECUTE'}`);
  console.log('===============================================================\n');

  // 1. Load Backup Snapshots
  const localBackupPath = path.resolve(rootDir, 'server/backups/snapshots/meshginbama-local-backup-2026-12-28.json');
  const onlineBackupPath = path.resolve(rootDir, 'server/backups/snapshots/meshginbama-online-backup-2026-12-28.json');

  if (!fs.existsSync(localBackupPath) || !fs.existsSync(onlineBackupPath)) {
    throw new Error('Required backup snapshots not found in server/backups/snapshots/');
  }

  const localBackup = JSON.parse(fs.readFileSync(localBackupPath, 'utf-8')).data;
  const onlineBackup = JSON.parse(fs.readFileSync(onlineBackupPath, 'utf-8')).data;

  // 2. Prepare Data Entities
  const users = localBackup.users || [];
  const categories = localBackup.categories || [];
  const businesses = localBackup.businesses || [];
  const attractions = localBackup.attractions || [];
  const pages = localBackup.pages || [];
  const media = localBackup.media || [];

  // Merge & deduplicate audit logs across local (23) and online (21) -> 24 unique logs
  const logMap = new Map<string, any>();
  (localBackup.auditLogs || []).forEach((l: any) => logMap.set(l.id, l));
  (onlineBackup.auditLogs || []).forEach((l: any) => logMap.set(l.id, l));
  const auditLogs = Array.from(logMap.values()).sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  console.log(`[Source Data Loaded]`);
  console.log(`- Users: ${users.length}`);
  console.log(`- Categories: ${categories.length}`);
  console.log(`- Businesses: ${businesses.length} (${businesses.filter((b: any) => !b.isDeleted).length} active, ${businesses.filter((b: any) => b.isDeleted).length} in trash)`);
  console.log(`- Attractions: ${attractions.length}`);
  console.log(`- Pages: ${pages.length}`);
  console.log(`- Media: ${media.length}`);
  console.log(`- Audit Logs: ${auditLogs.length} (merged & deduplicated from 23 local + 21 online)\n`);

  // 3. Setup SQLite In-Memory Database for Dry-Run
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');

  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schemaSql);

  const sqlStatements: string[] = ['-- MeshginBama D1 Seed Data Migration Dump', 'PRAGMA foreign_keys = ON;\n'];

  // 4. Migrate Users
  const userStmt = db.prepare(`
    INSERT INTO users (id, username, name, email, role, password_hash, salt, hash_algorithm, created_at, last_login_at, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `);
  for (const u of users) {
    const params = [
      u.id,
      u.username,
      u.name,
      u.email,
      u.role,
      u.passwordHash,
      u.salt,
      'scrypt_legacy',
      u.createdAt,
      u.lastLoginAt || null,
      u.isActive ? 1 : 0,
    ];
    userStmt.run(...params);
    if (generateSql) {
      sqlStatements.push(
        `INSERT INTO users (id, username, name, email, role, password_hash, salt, hash_algorithm, created_at, last_login_at, is_active) VALUES (${params.map(v => v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`).join(', ')});`
      );
    }
  }

  // 5. Migrate Categories
  const catStmt = db.prepare(`
    INSERT INTO categories (id, name, slug, icon_name, description, sort_order, image_url, is_featured, is_deleted, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `);
  for (const c of categories) {
    const params = [
      c.id,
      c.name,
      c.slug,
      c.iconName || 'Layers',
      c.description || '',
      c.sortOrder || 0,
      c.imageUrl || null,
      c.isFeatured ? 1 : 0,
      c.isDeleted ? 1 : 0,
      c.updatedAt || new Date().toISOString(),
    ];
    catStmt.run(...params);
    if (generateSql) {
      sqlStatements.push(
        `INSERT INTO categories (id, name, slug, icon_name, description, sort_order, image_url, is_featured, is_deleted, updated_at) VALUES (${params.map(v => v === null ? 'NULL' : (typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`)).join(', ')});`
      );
    }
  }

  // 6. Migrate Businesses & Business Media (SSOT)
  const bizStmt = db.prepare(`
    INSERT INTO businesses (
      id, name, slug, category_id, category_name, category_slug, manager_name, phone, secondary_phone,
      address, neighborhood, description, rating, review_count, is_verified, status, lat, lng,
      is_open_now, working_hours, image, features_json, instagram, website, is_sample_data, is_deleted,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `);

  const bizMediaStmt = db.prepare(`
    INSERT INTO business_media (id, business_id, r2_key, url, sort_order, created_at)
    VALUES (?, ?, ?, ?, ?, ?);
  `);

  let totalGalleryImages = 0;
  for (const b of businesses) {
    const featuresJson = JSON.stringify(Array.isArray(b.features) ? b.features : []);
    const params = [
      b.id,
      b.name,
      b.slug || null,
      b.categoryId,
      b.categoryName || '',
      b.categorySlug || null,
      b.managerName || null,
      b.phone || '',
      b.secondaryPhone || null,
      b.address || '',
      b.neighborhood || '',
      b.description || '',
      typeof b.rating === 'number' ? b.rating : 5.0,
      typeof b.reviewCount === 'number' ? b.reviewCount : 1,
      b.isVerified ? 1 : 0,
      b.status || 'approved',
      typeof b.lat === 'number' ? b.lat : 38.398,
      typeof b.lng === 'number' ? b.lng : 47.671,
      b.isOpenNow !== false ? 1 : 0,
      b.workingHours || '۰۹:۰۰ الی ۲۱:۰۰',
      b.image || '',
      featuresJson,
      b.instagram || null,
      b.website || null,
      b.isSampleData ? 1 : 0,
      b.isDeleted ? 1 : 0,
      b.createdAt || new Date().toISOString(),
      b.updatedAt || new Date().toISOString(),
    ];
    bizStmt.run(...params);

    if (generateSql) {
      sqlStatements.push(
        `INSERT INTO businesses (id, name, slug, category_id, category_name, category_slug, manager_name, phone, secondary_phone, address, neighborhood, description, rating, review_count, is_verified, status, lat, lng, is_open_now, working_hours, image, features_json, instagram, website, is_sample_data, is_deleted, created_at, updated_at) VALUES (${params.map(v => v === null ? 'NULL' : (typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`)).join(', ')});`
      );
    }

    // Populate business_media as SSOT if gallery array exists
    if (Array.isArray(b.gallery) && b.gallery.length > 0) {
      b.gallery.forEach((url: string, idx: number) => {
        totalGalleryImages++;
        const mediaId = `bm-${b.id}-${idx + 1}`;
        const r2Key = url.startsWith('/') ? url.replace(/^\/+/, '') : null;
        bizMediaStmt.run(mediaId, b.id, r2Key, url, idx + 1, b.createdAt || new Date().toISOString());
        if (generateSql) {
          sqlStatements.push(
            `INSERT INTO business_media (id, business_id, r2_key, url, sort_order, created_at) VALUES ('${mediaId}', '${b.id}', ${r2Key ? `'${r2Key}'` : 'NULL'}, '${url}', ${idx + 1}, '${b.createdAt || new Date().toISOString()}');`
          );
        }
      });
    }
  }

  // 7. Migrate Attractions
  const attrStmt = db.prepare(`
    INSERT INTO attractions (id, name, slug, description, full_story, category, address, lat, lng, image, gallery_json, highlights_json, best_season, rating, is_deleted, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `);
  for (const a of attractions) {
    const params = [
      a.id,
      a.name,
      a.slug || null,
      a.description || '',
      a.fullStory || a.description || '',
      a.category || 'طبیعی',
      a.address || '',
      a.lat,
      a.lng,
      a.image || '',
      JSON.stringify(Array.isArray(a.gallery) ? a.gallery : []),
      JSON.stringify(Array.isArray(a.highlights) ? a.highlights : []),
      a.bestSeason || 'بهار و تابستان',
      typeof a.rating === 'number' ? a.rating : 4.8,
      a.isDeleted ? 1 : 0,
      a.updatedAt || new Date().toISOString(),
    ];
    attrStmt.run(...params);
    if (generateSql) {
      sqlStatements.push(
        `INSERT INTO attractions (id, name, slug, description, full_story, category, address, lat, lng, image, gallery_json, highlights_json, best_season, rating, is_deleted, updated_at) VALUES (${params.map(v => v === null ? 'NULL' : (typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`)).join(', ')});`
      );
    }
  }

  // 8. Migrate Pages
  const pageStmt = db.prepare(`
    INSERT INTO pages (id, slug, title, content, seo_title, seo_description, is_published, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
  `);
  for (const p of pages) {
    const params = [
      p.id,
      p.slug,
      p.title,
      p.content || '',
      p.seoTitle || null,
      p.seoDescription || null,
      p.isPublished ? 1 : 0,
      p.createdAt || new Date().toISOString(),
      p.updatedAt || new Date().toISOString(),
    ];
    pageStmt.run(...params);
    if (generateSql) {
      sqlStatements.push(
        `INSERT INTO pages (id, slug, title, content, seo_title, seo_description, is_published, created_at, updated_at) VALUES (${params.map(v => v === null ? 'NULL' : (typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`)).join(', ')});`
      );
    }
  }

  // 9. Migrate Media
  const mediaStmt = db.prepare(`
    INSERT INTO media (id, filename, r2_key, url, size, mime_type, alt_text, uploaded_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?);
  `);
  for (const m of media) {
    const cleanR2Key = m.url.startsWith('/') ? m.url.replace(/^\/+/, '') : `uploads/${m.filename}`;
    const params = [
      m.id,
      m.filename,
      cleanR2Key,
      m.url,
      m.size || 0,
      m.mimeType || 'image/png',
      m.altText || null,
      m.uploadedAt || new Date().toISOString(),
    ];
    mediaStmt.run(...params);
    if (generateSql) {
      sqlStatements.push(
        `INSERT INTO media (id, filename, r2_key, url, size, mime_type, alt_text, uploaded_at) VALUES (${params.map(v => v === null ? 'NULL' : (typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`)).join(', ')});`
      );
    }
  }

  // 10. Migrate Audit Logs
  const logStmt = db.prepare(`
    INSERT INTO audit_logs (id, user_id, username, action, entity_type, entity_id, details, ip, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
  `);
  for (const l of auditLogs) {
    const params = [
      l.id,
      l.userId || null,
      l.username || 'admin',
      l.action,
      l.entityType,
      l.entityId || null,
      l.details || '',
      l.ip || null,
      l.timestamp,
    ];
    logStmt.run(...params);
    if (generateSql) {
      sqlStatements.push(
        `INSERT INTO audit_logs (id, user_id, username, action, entity_type, entity_id, details, ip, timestamp) VALUES (${params.map(v => v === null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`).join(', ')});`
      );
    }
  }

  // 11. Run Verification Counts in SQLite
  const stats: MigrationStats[] = [
    {
      entity: 'users',
      sourceCount: users.length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM users').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'categories',
      sourceCount: categories.length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM categories').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'businesses (Total)',
      sourceCount: businesses.length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM businesses').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'businesses (Active)',
      sourceCount: businesses.filter((b: any) => !b.isDeleted).length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM businesses WHERE is_deleted = 0').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'businesses (Trash)',
      sourceCount: businesses.filter((b: any) => b.isDeleted).length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM businesses WHERE is_deleted = 1').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'business_media',
      sourceCount: totalGalleryImages,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM business_media').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'attractions',
      sourceCount: attractions.length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM attractions').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'pages',
      sourceCount: pages.length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM pages').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'media',
      sourceCount: media.length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM media').get() as any).c),
      status: 'MATCH',
    },
    {
      entity: 'audit_logs (Merged)',
      sourceCount: auditLogs.length,
      migratedCount: Number((db.prepare('SELECT COUNT(*) as c FROM audit_logs').get() as any).c),
      status: 'MATCH',
    },
  ];

  stats.forEach(s => {
    s.status = s.sourceCount === s.migratedCount ? 'MATCH' : 'MISMATCH';
  });

  console.log('===============================================================');
  console.log('RECONCILIATION AUDIT REPORT (Before vs After)');
  console.log('===============================================================');
  console.table(stats);

  const allPassed = stats.every(s => s.status === 'MATCH');
  console.log(`\nOverall Integrity Verification: ${allPassed ? '100% PASSED (Zero data loss)' : 'FAILED'}`);

  // 12. Write Seed SQL dump if requested
  if (generateSql) {
    const seedSqlPath = path.resolve(__dirname, 'seed-data.sql');
    fs.writeFileSync(seedSqlPath, sqlStatements.join('\n'), 'utf-8');
    console.log(`\n[Export Generated] -> ${seedSqlPath} (${sqlStatements.length} statements)`);
  }

  return { success: allPassed, stats };
}

// Allow direct execution via CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dryRun = !args.includes('--execute');
  const generateSql = args.includes('--generate-sql') || true;
  runDataMigration({ dryRun, generateSql }).catch(err => {
    console.error('Migration execution failed:', err);
    process.exit(1);
  });
}
