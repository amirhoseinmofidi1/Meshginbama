import { handleCoreApi } from './core-api';

export interface Env {
  ASSETS?: {
    fetch: (request: Request) => Promise<Response>;
  };
  DB?: any; // Cloudflare D1Database binding
  MEDIA_BUCKET?: any; // Cloudflare R2Bucket binding
  RATE_LIMIT_SECRET?: string;
  PBKDF2_ITERATIONS?: string;
  PUBLIC_MEDIA_URL?: string;
  MESHGIN_KV?: any;
  KV?: any;
}

export default {
  async fetch(request: Request, env: Env, ctx: any): Promise<Response> {
    const url = new URL(request.url);

    // 1. Intercept all /api/ requests with our Universal Core API Router
    if (url.pathname.startsWith('/api')) {
      return handleCoreApi(request, env);
    }

    // 2. Pass everything else to static assets (SPA router with index.html fallback)
    if (env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }

    // Fallback if ASSETS binding is missing
    return new Response('MeshginBama Asset Router Not Found. Please ensure ASSETS binding is configured in wrangler.json.', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  },
};
