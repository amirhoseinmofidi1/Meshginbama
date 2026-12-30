import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { handleD1CoreApi } from './server/d1/d1-core-api';
import { getNodeD1Database } from './server/d1/node-d1-binding';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize persistent Node.js D1 binding for development/AI Studio runtime
const nodeD1Db = getNodeD1Database();
const nodeEnv = {
  DB: nodeD1Db,
  RATE_LIMIT_SECRET: process.env.RATE_LIMIT_SECRET || 'meshgin_auth_ratelimit_secret_1405',
  PBKDF2_ITERATIONS: process.env.PBKDF2_ITERATIONS || '100000',
  ALLOW_DEV_FALLBACK_AUTH: process.env.ALLOW_DEV_FALLBACK_AUTH || 'true',
  NODE_ENV: process.env.NODE_ENV || 'development',
};

async function handleExpressApi(req: express.Request, res: express.Response) {
  try {
    const fullUrl = `${req.protocol}://${req.get('host') || 'localhost'}${req.originalUrl}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
    }
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const body = hasBody && req.body && Object.keys(req.body).length > 0 ? JSON.stringify(req.body) : undefined;
    const webReq = new Request(fullUrl, {
      method: req.method,
      headers,
      body,
    });
    const webRes = await handleD1CoreApi(webReq, nodeEnv);
    res.status(webRes.status);
    webRes.headers.forEach((val, key) => res.setHeader(key, val));
    const text = await webRes.text();
    res.send(text);
  } catch (err: any) {
    console.error('[MeshginBama Server] API Error:', err);
    res.status(500).json({ success: false, error: 'خطای داخلی سرور' });
  }
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  // Request parsers with 15MB limit for images
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Ensure upload directory exists and is statically served
  const uploadsDir = path.resolve(__dirname, 'public/uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // Mount Universal Core API handler under /api
  app.all('/api', handleExpressApi);
  app.all('/api/*', handleExpressApi);

  // Vite middleware in dev or static files in prod
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Transform and serve index.html for all non-API navigation (e.g. /, /admin)
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api') || url.startsWith('/uploads')) {
        return next();
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        if (vite.ssrFixStacktrace) {
          vite.ssrFixStacktrace(e);
        }
        next(e);
      }
    });

    console.log('[MeshginBama Server] Running in Development mode with Vite middleware & attached HMR server.');
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
    console.log('[MeshginBama Server] Running in Production mode serving dist.');
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[MeshginBama Server] Server ready on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[MeshginBama Server] Failed to start server:', err);
  process.exit(1);
});
