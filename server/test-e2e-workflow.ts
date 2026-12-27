async function runE2ETest() {
  const baseUrl = 'http://localhost:3000/api';
  console.log('--- STARTING CMS END-TO-END WORKFLOW INTEGRATION TEST ---');

  // 1. Authenticate
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Meshgin1405@Admin' }),
  });
  const loginData = await loginRes.json();
  if (!loginData.success || !loginData.token) {
    throw new Error('Admin login failed: ' + JSON.stringify(loginData));
  }
  const token = loginData.token;
  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
  console.log('✓ 1. Admin authenticated successfully:', loginData.user.name);

  // 2. Create business
  const createBizRes = await fetch(`${baseUrl}/businesses`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      name: 'کافه بستنی سنتی ساوالان آزمایشی',
      categoryId: 'cat-2',
      categoryName: 'کافه و کافی‌شاپ',
      managerName: 'آقای صادقی',
      phone: '04532529999',
      address: 'مشگین‌شهر، خیابان امام، جنب پارک شهر',
      neighborhood: 'مرکز شهر',
      description: 'بستنی سنتی تازه با شیر گوسفندی سبلان',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
      workingHours: '۱۰:۰۰ الی ۲۳:۰۰',
      lat: 38.3989,
      lng: 47.6750,
      features: ['فضای باز', 'کارت‌خوان'],
      status: 'approved',
      isVerified: true,
    }),
  });
  const createBizData = await createBizRes.json();
  if (!createBizData.success || !createBizData.business) {
    throw new Error('Failed to create business: ' + JSON.stringify(createBizData));
  }
  const testBizId = createBizData.business.id;
  console.log('✓ 2. Created business via API:', createBizData.business.name, 'ID:', testBizId);

  // 3. Update Coordinates on Map
  const coordRes = await fetch(`${baseUrl}/businesses/${testBizId}/coordinates`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({ lat: 38.3992, lng: 47.6761 }),
  });
  const coordData = await coordRes.json();
  if (!coordData.success || coordData.business.lat !== 38.3992) {
    throw new Error('Failed to update coordinates: ' + JSON.stringify(coordData));
  }
  console.log('✓ 3. Updated business GPS coordinates to (38.3992, 47.6761)');

  // 4. Create Category
  const catRes = await fetch(`${baseUrl}/categories`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      name: 'هنر و صنایع دستی سبلان',
      slug: 'crafts-test',
      iconName: 'Sparkles',
      description: 'گلیم‌بافی و جاجیم اصیل شاهسون مشگین‌شهر',
      sortOrder: 25,
    }),
  });
  const catData = await catRes.json();
  if (!catData.success || !catData.category) {
    throw new Error('Failed to create category');
  }
  console.log('✓ 4. Created new category via API:', catData.category.name);

  // 5. Upload Media
  // 1x1 transparent PNG in base64
  const testBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const mediaRes = await fetch(`${baseUrl}/media/upload`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      filename: 'test-icon.png',
      mimeType: 'image/png',
      dataBase64: testBase64,
      altText: 'آیکون آزمایشی',
    }),
  });
  const mediaData = await mediaRes.json();
  if (!mediaData.success || !mediaData.media) {
    throw new Error('Failed to upload media: ' + JSON.stringify(mediaData));
  }
  console.log('✓ 5. Uploaded image to Media Library:', mediaData.media.url);

  // 6. Create CMS Page
  const pageRes = await fetch(`${baseUrl}/pages`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      title: 'راهنمای صعود به قله ساوالان',
      slug: 'savalan-guide-test',
      content: 'راهنمای جامع کوهنوردی به قله ۴۸۱۱ متری سبلان از مبدأ قطورسویی و پناهگاه شرقی.',
      seoTitle: 'راهنمای صعود به سبلان | مشگین‌باما',
      seoDescription: 'نکات ضروری، تجهیزات موردنیاز و بهترین فصل صعود به سبلان.',
      isPublished: true,
    }),
  });
  const pageData = await pageRes.json();
  if (!pageData.success || !pageData.page) {
    throw new Error('Failed to create CMS page');
  }
  console.log('✓ 6. Created CMS Page:', pageData.page.title, 'at /' + pageData.page.slug);

  // 7. Check Audit Logs
  const logsRes = await fetch(`${baseUrl}/audit-logs`, {
    headers: authHeaders,
  });
  const logsData = await logsRes.json();
  if (!logsData.success || logsData.logs.length === 0) {
    throw new Error('Audit logs empty');
  }
  console.log(`✓ 7. Verified ${logsData.logs.length} Audit Trail events recorded.`);

  // 8. Soft Delete and Cleanup Test Business
  const delRes = await fetch(`${baseUrl}/businesses/${testBizId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  const delData = await delRes.json();
  if (!delData.success) throw new Error('Soft delete failed');
  console.log('✓ 8. Soft-deleted test business to trash.');

  // 9. Restore Business from Trash
  const restoreRes = await fetch(`${baseUrl}/businesses/${testBizId}/restore`, {
    method: 'POST',
    headers: authHeaders,
  });
  const restoreData = await restoreRes.json();
  if (!restoreData.success) throw new Error('Restore failed');
  console.log('✓ 9. Restored business from trash successfully.');

  // Final cleanup of test business to leave production db clean
  await fetch(`${baseUrl}/businesses/${testBizId}`, {
    method: 'DELETE',
    headers: authHeaders,
  });

  console.log('====================================================');
  console.log('>>> ALL 9 END-TO-END CMS & API TESTS PASSED 100%! <<<');
  console.log('====================================================');
}

runE2ETest().catch((err) => {
  console.error('E2E Test Failed:', err);
  process.exit(1);
});
