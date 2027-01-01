-- ==============================================================================
-- MeshginBama Cloudflare D1 Production Schema (R2-Free Architecture)
-- Designed and validated against real application data, backups, and API queries.
-- ==============================================================================

-- 1. Users Table (Admin accounts)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL COLLATE NOCASE,
  name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE,
  role TEXT NOT NULL CHECK(role IN ('superadmin', 'admin', 'editor')),
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  hash_algorithm TEXT NOT NULL DEFAULT 'pbkdf2_sha256',
  created_at TEXT NOT NULL,
  last_login_at TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT uk_users_username UNIQUE (username),
  CONSTRAINT uk_users_email UNIQUE (email)
);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- 2. Sessions Table (SHA-256 hashed tokens with numeric Unix timestamps)
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  ip_hash TEXT,
  user_agent TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

-- 3. Atomic Rate Limiting Table (IP pseudonymized with HMAC-SHA256)
CREATE TABLE IF NOT EXISTS login_attempts (
  ip_hash TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 1,
  window_start INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_window ON login_attempts(window_start);

-- 4. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'Layers',
  description TEXT DEFAULT '',
  sort_order INTEGER DEFAULT 0,
  image_url TEXT,
  is_featured INTEGER DEFAULT 0,
  is_deleted INTEGER DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_sort ON categories(sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_categories_deleted ON categories(is_deleted);

-- 5. Businesses Table
CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT,
  category_id TEXT NOT NULL,
  category_name TEXT NOT NULL,
  category_slug TEXT,
  manager_name TEXT,
  phone TEXT NOT NULL,
  secondary_phone TEXT,
  address TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  description TEXT DEFAULT '',
  rating REAL DEFAULT 5.0,
  review_count INTEGER DEFAULT 1,
  is_verified INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('approved', 'pending', 'rejected')),
  lat REAL NOT NULL DEFAULT 38.3980,
  lng REAL NOT NULL DEFAULT 47.6710,
  is_open_now INTEGER DEFAULT 1,
  working_hours TEXT DEFAULT '۰۹:۰۰ الی ۲۱:۰۰',
  image TEXT NOT NULL,
  features_json TEXT DEFAULT '[]',
  instagram TEXT,
  website TEXT,
  is_sample_data INTEGER DEFAULT 0,
  is_deleted INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_businesses_category_id ON businesses(category_id);
CREATE INDEX IF NOT EXISTS idx_businesses_status ON businesses(status);
CREATE INDEX IF NOT EXISTS idx_businesses_deleted ON businesses(is_deleted);
CREATE INDEX IF NOT EXISTS idx_businesses_coords ON businesses(lat, lng);

-- 6. Business Media Table (Single Source of Truth for Business Gallery)
CREATE TABLE IF NOT EXISTS business_media (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  r2_key TEXT,
  url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_business_media_biz ON business_media(business_id);

-- 7. Attractions Table
CREATE TABLE IF NOT EXISTS attractions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT,
  description TEXT NOT NULL,
  full_story TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'طبیعی',
  address TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  image TEXT NOT NULL,
  gallery_json TEXT DEFAULT '[]',
  highlights_json TEXT DEFAULT '[]',
  best_season TEXT NOT NULL,
  rating REAL DEFAULT 4.8,
  is_deleted INTEGER DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attractions_deleted ON attractions(is_deleted);

-- 8. CMS Pages Table
CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  seo_title TEXT,
  seo_description TEXT,
  is_published INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pages_slug ON pages(slug);

-- 9. Media Metadata Table (URL & Static Assets)
CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  r2_key TEXT,
  url TEXT NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
  alt_text TEXT,
  uploaded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_media_uploaded ON media(uploaded_at DESC);

-- 10. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  username TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details TEXT NOT NULL,
  ip TEXT,
  timestamp TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- 11. News & Articles Table (CMS Post System)
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  featured_image TEXT,
  category TEXT DEFAULT 'اخبار شهری',
  tags_json TEXT DEFAULT '[]',
  author_name TEXT NOT NULL,
  author_id TEXT,
  status TEXT NOT NULL DEFAULT 'published',
  scheduled_at TEXT,
  views_count INTEGER DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  is_deleted INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_created ON articles(created_at DESC);

-- 12. Site Appearance & General Settings Table
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 13. Page Revisions Table (Version history & undo)
CREATE TABLE IF NOT EXISTS page_revisions (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  saved_by TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (page_id) REFERENCES pages(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_revisions_page ON page_revisions(page_id);

