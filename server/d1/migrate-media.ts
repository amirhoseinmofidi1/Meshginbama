import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');

export interface MediaMigrationItem {
  originalPath: string;
  filename: string;
  sizeBytes: number;
  mimeType: string;
  sha256: string;
  targetDestination: 'PUBLIC_ASSETS' | 'R2_BUCKET';
  r2Key?: string;
  publicUrl: string;
  usageContext: string;
}

export function generateMediaMigrationPlan() {
  console.log('===============================================================');
  console.log('MeshginBama Cloudflare R2 Media Migration Plan & Verification');
  console.log('===============================================================\n');

  const tarPath = path.resolve(rootDir, 'server/backups/snapshots/meshginbama-media-backup-2026-12-28.tar.gz');
  if (!fs.existsSync(tarPath)) {
    throw new Error('Media archive snapshot not found: ' + tarPath);
  }

  const items: MediaMigrationItem[] = [];

  function inspectFile(relPath: string, target: 'PUBLIC_ASSETS' | 'R2_BUCKET', r2KeyPrefix: string, context: string) {
    const absPath = path.resolve(rootDir, relPath);
    if (!fs.existsSync(absPath)) return;

    const stats = fs.statSync(absPath);
    const content = fs.readFileSync(absPath);
    const hash = crypto.createHash('sha256').update(content).digest('hex');
    const ext = path.extname(relPath).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'application/octet-stream';
    const filename = path.basename(relPath);

    const r2Key = target === 'R2_BUCKET' ? `${r2KeyPrefix}/${filename}` : undefined;
    const publicUrl = target === 'R2_BUCKET' ? `/media/${r2Key}` : `/${relPath.replace(/^public\//, '')}`;

    items.push({
      originalPath: relPath,
      filename,
      sizeBytes: stats.size,
      mimeType: mime,
      sha256: hash,
      targetDestination: target,
      r2Key,
      publicUrl,
      usageContext: context,
    });
  }

  // 1. Static branding logo
  inspectFile('public/images/logo.png', 'PUBLIC_ASSETS', '', 'Official portal logo (Static)');

  // 2. Active 3D category cards used in CategoriesSlider.tsx (IMG_1470 - IMG_1479)
  for (let i = 1470; i <= 1479; i++) {
    const dir = path.resolve(rootDir, 'public/assets/aistudio');
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir);
      const match = files.find(f => f.startsWith(`IMG_${i}_`));
      if (match) {
        inspectFile(`public/assets/aistudio/${match}`, 'PUBLIC_ASSETS', 'categories/3d-cards', `Category 3D Card IMG_${i} (CategoriesSlider.tsx)`);
      }
    }
  }

  // 3. Tourism attraction images (to R2)
  const attractionImages = [
    'src/assets/images/meshgin_hot_springs_1798249090282.jpg',
    'src/assets/images/meshgin_shahr_yeri_1798249090705.jpg',
    'src/assets/images/meshgin_sabalan_lake_1798249090000.jpg',
    'src/assets/images/meshgin_sheikh_heydar_1798249089768.jpg',
    'src/assets/images/meshgin_suspension_bridge_1798249089786.jpg',
  ];
  attractionImages.forEach(p => {
    inspectFile(p, 'R2_BUCKET', 'attractions/covers', 'Tourism Attraction Primary Photo');
  });

  // 4. Uploaded media items (to R2)
  const uploadFiles = [
    'public/uploads/1798371375632-test-icon.png',
    'public/uploads/1798371657357-test-icon.png',
  ];
  uploadFiles.forEach(p => {
    inspectFile(p, 'R2_BUCKET', 'uploads', 'Admin Media Library Upload');
  });

  // 5. Historical AI Studio asset variations
  const aiDir = path.resolve(rootDir, 'public/assets/aistudio');
  if (fs.existsSync(aiDir)) {
    const files = fs.readdirSync(aiDir);
    const existingOriginalPaths = new Set(items.map(it => it.originalPath));
    files.forEach(f => {
      const rel = `public/assets/aistudio/${f}`;
      if (!existingOriginalPaths.has(rel)) {
        inspectFile(rel, 'PUBLIC_ASSETS', 'archive', 'Historical Asset Variation');
      }
    });
  }

  console.log(`[Media Scan Summary]`);
  console.log(`- Total Files Verified: ${items.length} files`);
  console.log(`- Static Public Files: ${items.filter(i => i.targetDestination === 'PUBLIC_ASSETS').length} files`);
  console.log(`- Cloudflare R2 Upload Files: ${items.filter(i => i.targetDestination === 'R2_BUCKET').length} files\n`);

  console.log('Sample R2 Bucket Mapping:');
  items.filter(i => i.targetDestination === 'R2_BUCKET').forEach(i => {
    console.log(`  ${i.originalPath} -> r2://${i.r2Key} (${(i.sizeBytes / 1024).toFixed(1)} KB)`);
  });

  // Save JSON plan
  const planPath = path.resolve(__dirname, 'r2-migration-plan.json');
  fs.writeFileSync(planPath, JSON.stringify(items, null, 2), 'utf-8');
  console.log(`\n[Plan Saved] -> ${planPath}`);

  return items;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateMediaMigrationPlan();
}
