/**
 * Controlled Standalone Seed Tool for MeshginBama
 *
 * Rules:
 * 1. MUST NEVER run on server startup, build, deploy, or git sync.
 * 2. If the database already contains businesses or categories, it ABORTS immediately
 *    to protect all existing admin and user records.
 * 3. Only runs when explicitly executed by the technical admin.
 */

import { getNodeD1Database } from './node-d1-binding';
import { CATEGORIES } from '../../src/data/categories';
import { ATTRACTIONS } from '../../src/data/attractions';
import { INITIAL_BUSINESSES } from '../../src/data/businesses';

export async function runControlledSeed() {
  console.log('====================================================');
  console.log('MeshginBama Controlled D1 Seed Utility');
  console.log('====================================================');

  const db = getNodeD1Database();

  // 1. Strict Verification: Check if database already contains records
  const bizRow = await db.prepare('SELECT COUNT(*) as c FROM businesses;').first<{ c: number }>();
  const catRow = await db.prepare('SELECT COUNT(*) as c FROM categories;').first<{ c: number }>();
  const existingBiz = Number(bizRow?.c || 0);
  const existingCat = Number(catRow?.c || 0);

  if (existingBiz > 0 || existingCat > 0) {
    console.log(`\n[ABORTED] پایگاه داده از قبل حاوی اطلاعات است:`);
    console.log(`- تعداد کسب‌وکارها: ${existingBiz}`);
    console.log(`- تعداد دسته‌بندی‌ها: ${existingCat}`);
    console.log(`\n[حفاظت از داده‌ها] عملیات Seed به دلیل وجود اطلاعات متوقف شد. هیچ داده‌ای تغییر نکرد یا بازنویسی نشد.\n`);
    return { success: false, reason: 'DATABASE_NOT_EMPTY', existingBiz, existingCat };
  }

  console.log('\nپایگاه داده کاملاً خالی است. در حال بارگذاری اطلاعات اولیه پایه...');
  const nowIso = new Date().toISOString();

  // 2. Insert Categories
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    await db.prepare(`
      INSERT INTO categories (id, name, slug, icon_name, description, sort_order, image_url, is_featured, is_deleted, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?);
    `).bind(
      c.id,
      c.name,
      c.slug,
      c.iconName || 'Layers',
      c.description || '',
      i + 1,
      (c as any).imageUrl || null,
      i < 8 ? 1 : 0,
      nowIso
    ).run();
  }
  console.log(`- ${CATEGORIES.length} دسته‌بندی پایه با موفقیت درج شدند.`);

  // 3. Insert Attractions
  for (const a of ATTRACTIONS) {
    const galleryJson = JSON.stringify([a.image]);
    const highlightsJson = JSON.stringify(a.highlights || []);
    await db.prepare(`
      INSERT INTO attractions (id, name, slug, description, full_story, category, address, lat, lng, image, gallery_json, highlights_json, best_season, rating, is_deleted, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?);
    `).bind(
      a.id,
      a.name,
      a.id,
      a.description,
      a.fullStory || a.description,
      a.category || 'طبیعی',
      a.address || 'مشگین‌شهر، دامنه سبلان',
      a.lat,
      a.lng,
      a.image,
      galleryJson,
      highlightsJson,
      a.bestSeason || 'بهار و تابستان',
      4.8,
      nowIso
    ).run();
  }
  console.log(`- ${ATTRACTIONS.length} جاذبه گردشگری پایه با موفقیت درج شدند.`);

  // 4. Insert Initial Businesses
  for (const b of INITIAL_BUSINESSES) {
    const featuresJson = JSON.stringify(b.features || []);
    await db.prepare(`
      INSERT INTO businesses (
        id, name, slug, category_id, category_name, category_slug, manager_name, phone, secondary_phone,
        address, neighborhood, description, rating, review_count, is_verified, status, lat, lng,
        is_open_now, working_hours, image, features_json, instagram, website, is_sample_data, is_deleted,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    `).bind(
      b.id,
      b.name,
      b.id,
      b.categoryId,
      b.categoryName || '',
      b.categoryId,
      'مدیریت کسب‌وکار',
      b.phone,
      null,
      b.address,
      b.neighborhood || 'مرکز شهر',
      b.description || '',
      b.rating || 5.0,
      b.reviewCount || 1,
      b.isVerified ? 1 : 0,
      'approved',
      b.lat,
      b.lng,
      b.isOpenNow ? 1 : 0,
      b.workingHours || '۰۹:۰۰ الی ۲۱:۰۰',
      b.image,
      featuresJson,
      null,
      null,
      1,
      0,
      nowIso,
      nowIso
    ).run();

    if (b.image) {
      await db.prepare(`
        INSERT INTO business_media (id, business_id, r2_key, url, sort_order, created_at)
        VALUES (?, ?, null, ?, 1, ?);
      `).bind(`bm-${b.id}-1`, b.id, b.image, nowIso).run();
    }
  }
  console.log(`- ${INITIAL_BUSINESSES.length} کسب‌وکار اولیه با موفقیت درج شدند.`);

  // 5. Insert Default Pages
  const initialPages = [
    {
      id: 'page-about',
      slug: 'about',
      title: 'درباره مشگین‌باما',
      content: 'پورتال جامع مشگین‌باما با هدف معرفی شفاف و دیجیتال اصناف، خدمات رفاهی و پتانسیل‌های بی‌نظیر طبیعی و تاریخی شهرستان مشگین‌شهر بنیان‌گذاری شده است.',
      seoTitle: 'درباره پورتال مشگین‌باما | مرجع اطلاعات شهری مشگین‌شهر',
      seoDescription: 'آشنایی با رسالت، تیم مدیریت و اهداف پورتال مشگین‌باما در حمایت از اصناف و گردشگری سبلان.',
    },
    {
      id: 'page-terms',
      slug: 'terms',
      title: 'قوانین و شرایط استفاده',
      content: 'تمامی اطلاعات کسب‌وکارهای نشان‌دار توسط تیم میدانی مشگین‌باما راستی‌آزمایی شده و هرگونه سوءاستفاده یا انتشار اطلاعات خلاف واقع پیگرد قانونی دارد.',
      seoTitle: 'قوانین و شرایط ثبت کسب‌وکار در مشگین‌باما',
      seoDescription: 'ضوابط احراز هویت مشاغل و دستورالعمل‌های عمومی سایت مشگین‌باما.',
    },
    {
      id: 'page-contact',
      slug: 'contact',
      title: 'تماس با مدیریت',
      content: 'جهت پشتیبانی، ثبت تبلیغات بنری و هماهنگی‌های مدیریتی با شماره ۰۹۳۰۷۷۰۵۴۱۵ تماس حاصل فرمایید.',
      seoTitle: 'تماس با ما | پشتیبانی پورتال مشگین‌باما',
      seoDescription: 'شماره تماس مستقیم مدیریت و راه‌های ارتباطی با پشتیبانی سایت مشگین‌باما.',
    },
  ];

  for (const p of initialPages) {
    await db.prepare(`
      INSERT INTO pages (id, slug, title, content, seo_title, seo_description, is_published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?);
    `).bind(p.id, p.slug, p.title, p.content, p.seoTitle, p.seoDescription, nowIso, nowIso).run();
  }
  console.log(`- ${initialPages.length} صفحه پایه CMS با موفقیت درج شدند.`);

  console.log('\n[عملیات با موفقیت پایان یافت] پایگاه داده اولیه D1 راه‌اندازی شد.');
  return { success: true };
}

// Allow direct CLI execution
if (process.argv[1]?.endsWith('seed-tool.ts') || process.argv[1]?.endsWith('seed-tool.js')) {
  runControlledSeed().catch(err => {
    console.error('Fatal Seed Error:', err);
    process.exit(1);
  });
}
