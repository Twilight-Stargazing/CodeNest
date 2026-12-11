import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function main() {
  const version = fs.readFileSync(path.join(rootDir, 'VERSION'), 'utf-8').trim();
  const setupFile = path.join(rootDir, 'release', `CodeNest-Setup-${version}.exe`);

  if (!fs.existsSync(setupFile)) {
    console.error(`❌ Không tìm thấy file bộ cài: ${setupFile}`);
    process.exit(1);
  }

  console.log(`🔐 Đang tính toán mã băm SHA-256 cho: ${path.basename(setupFile)}...`);

  const fileBuffer = fs.readFileSync(setupFile);
  const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex').toLowerCase();

  console.log(`🔑 SHA-256: ${hash}`);

  const manifest = {
    version: version,
    releaseDate: new Date().toISOString().split('T')[0],
    releaseNotes: `Bản phát hành CodeNest v${version}`,
    downloadUrl: `https://github.com/Twilight-Stargazing/CodeNest/releases/download/v${version}/CodeNest-Setup-${version}.exe`,
    sha256: hash,
  };

  const manifestPath = path.join(rootDir, 'release', 'latest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  console.log(`✅ Đã tạo file thông tin phiên bản: release/latest.json\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
