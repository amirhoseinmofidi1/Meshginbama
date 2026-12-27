import express from 'express';
import { apiRouter } from './routes';
import http from 'http';

const app = express();
app.use(express.json());
app.use('/api', apiRouter);

const server = http.createServer(app);

server.listen(0, '127.0.0.1', async () => {
  const address = server.address() as any;
  const baseUrl = `http://127.0.0.1:${address.port}/api`;
  console.log(`[Test Server] Listening on ${baseUrl}`);

  try {
    // 1. Test /health
    const healthRes = await fetch(`${baseUrl}/health`);
    const health = await healthRes.json();
    console.log('1. Health check status:', health.status);
    if (health.status !== 'online') throw new Error('Health check failed');

    // 2. Test /businesses
    const bizRes = await fetch(`${baseUrl}/businesses`);
    const bizData = await bizRes.json();
    console.log(`2. Fetched ${bizData.count} businesses from /api/businesses`);
    if (bizData.count < 10) throw new Error('Business count failed');

    // 3. Test /categories
    const catRes = await fetch(`${baseUrl}/categories`);
    const catData = await catRes.json();
    console.log(`3. Fetched ${catData.count} categories from /api/categories`);
    if (catData.count !== 20) throw new Error('Category count failed');

    // 4. Test login with wrong password
    const failLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'wrongpassword' }),
    });
    console.log('4. Bad login status code:', failLoginRes.status);
    if (failLoginRes.status !== 401) throw new Error('Bad password did not return 401');

    // 5. Test login with correct password
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'Meshgin1405@Admin' }),
    });
    const loginData = await loginRes.json();
    console.log('5. Successful login:', loginData.success, 'Token prefix:', loginData.token?.slice(0, 10));
    if (!loginData.success || !loginData.token) throw new Error('Valid login failed');

    // 6. Test authenticated /auth/me
    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { 'Authorization': `Bearer ${loginData.token}` },
    });
    const meData = await meRes.json();
    console.log('6. Authenticated user:', meData.user?.name, 'Role:', meData.user?.role);
    if (!meData.success || meData.user.username !== 'admin') throw new Error('Auth/me failed');

    // 7. Test /stats
    const statsRes = await fetch(`${baseUrl}/stats`);
    const statsData = await statsRes.json();
    console.log('7. System Stats:', statsData.stats);
    if (!statsData.success) throw new Error('Stats API failed');

    console.log('>>> ALL 7 API ENDPOINTS TESTED AND VERIFIED SUCCESSFULLY! <<<');
  } catch (err) {
    console.error('API Test Error:', err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
