import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const outDir = path.join(root, 'android-app', 'app', 'src', 'main', 'assets', 'webapp');

if (!fs.existsSync(distDir)) {
  console.error('dist/ does not exist. Run npm run build first.');
  process.exit(1);
}

// Recreate assets/webapp cleanly without duplicating the 144 MB mushaf fonts
// (which already live in android-app/app/src/main/assets/mushaf/) or debug uploads.
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

function shouldSkip(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  if (norm === 'mushaf' || norm.startsWith('mushaf/')) return true;
  if (norm === 'assets/aistudio' || norm.startsWith('assets/aistudio/')) return true;
  if (norm === 'sw.js') return true;
  if (/^workbox-.*\.js$/.test(norm)) return true;
  return false;
}

function copyDir(src, relBase = '') {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (shouldSkip(rel)) continue;
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(outDir, rel);
    if (entry.isDirectory()) {
      fs.mkdirSync(dstPath, { recursive: true });
      copyDir(srcPath, rel);
    } else if (entry.isFile()) {
      fs.mkdirSync(path.dirname(dstPath), { recursive: true });
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

copyDir(distDir);
console.log('Synced dist/ -> android-app/app/src/main/assets/webapp/');
