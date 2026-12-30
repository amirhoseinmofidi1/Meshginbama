import { handleD1CoreApi } from './d1/d1-core-api';

export interface Env {
  ASSETS?: {
    fetch: (request: Request) => Promise<Response>;
  };
  DB?: any; // Cloudflare D1Database binding
  RATE_LIMIT_SECRET?: string;
  PBKDF2_ITERATIONS?: string;
}

export default {
  async fetch(request: Request, env: Env, ctx: any): Promise<Response> {
    const url = new URL(request.url);

    // 1. Intercept all /api/ requests with Universal D1 Core API Router
    if (url.pathname.startsWith('/api')) {
      if (!env.DB || typeof env.DB.prepare !== 'function') {
        return new Response(JSON.stringify({
          success: false,
          error: 'خطای اتصال به دیتابیس D1: اتصال پایگاه داده ابری D1 در Cloudflare Worker پیکربندی نشده است.',
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
      }
      return handleD1CoreApi(request, env);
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
