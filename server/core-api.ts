/**
 * MeshginBama Core API Router (D1 Delegate)
 * 
 * Delegates all /api/* requests to handleD1CoreApi with persistent D1 storage.
 * Eliminates all in-memory mock state and prevents any seed data overwrite.
 */

import { handleD1CoreApi } from './d1/d1-core-api';
import { getNodeD1Database } from './d1/node-d1-binding';

// Shared Types
export interface UserRecord {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin' | 'editor';
  passwordHash: string;
  salt: string;
  createdAt: string;
  lastLoginAt: string | null;
  isActive: boolean;
}

export interface SessionRecord {
  token: string;
  userId: string;
  username: string;
  role: 'superadmin' | 'admin' | 'editor';
  createdAt: string;
  expiresAt: string;
  ip?: string;
  userAgent?: string;
}

export interface StoredBusiness {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  categorySlug?: string;
  phone: string;
  address: string;
  description: string;
  rating?: number;
  reviewCount?: number;
  isVerified?: boolean;
  status: 'approved' | 'pending' | 'rejected';
  lat?: number;
  lng?: number;
  isOpenNow?: boolean;
  workingHours?: string;
  image?: string;
  gallery?: string[];
  features?: string[];
  isSampleData?: boolean;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StoredCategory {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  count: number;
  description?: string;
  sortOrder?: number;
  imageUrl?: string;
  isFeatured?: boolean;
  isDeleted?: boolean;
  updatedAt?: string;
}

export interface StoredAttraction {
  id: string;
  name: string;
  slug: string;
  description: string;
  lat: number;
  lng: number;
  image?: string;
  category?: string;
  rating?: number;
  features?: string[];
  gallery?: string[];
  isDeleted?: boolean;
  updatedAt?: string;
}

export interface PageRecord {
  id: string;
  slug: string;
  title: string;
  content: string;
  categorySlug?: string;
  seoTitle?: string;
  seoDescription?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaRecord {
  id: string;
  filename: string;
  url: string;
  size: number;
  mimeType: string;
  altText?: string;
  uploadedAt: string;
}

export interface AuditLogRecord {
  id: string;
  userId: string;
  username: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  ip?: string;
  timestamp: string;
}

/**
 * Universal Core API Entrypoint
 * Always delegates to handleD1CoreApi. In Node.js environment where env is not supplied,
 * automatically binds to the persistent Node.js D1 database adapter.
 */
export async function handleCoreApi(request: Request, env?: any): Promise<Response> {
  const d1Env = (env && env.DB) ? env : {
    DB: getNodeD1Database(),
    RATE_LIMIT_SECRET: process.env.RATE_LIMIT_SECRET || 'meshgin_auth_ratelimit_secret_1405',
    PBKDF2_ITERATIONS: process.env.PBKDF2_ITERATIONS || '600000',
  };

  return handleD1CoreApi(request, d1Env);
}
