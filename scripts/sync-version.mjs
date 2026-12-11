// Nguồn version duy nhất là file VERSION (ở gốc dự án).
// Script này ghi version đó vào: package.json, src-tauri/tauri.conf.json, src-tauri/Cargo.toml.
// build.bat gọi script này trước khi build, nên chỉ cần sửa VERSION.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const version = fs.readFileSync(path.join(rootDir, 'VERSION'), 'utf-8').trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  console.error(`❌ VERSION không hợp lệ: "${version}" (cần dạng x.y.z, ví dụ 1.2.0)`);
  process.exit(1);
}

// package.json
const pkgPath = path.join(rootDir, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
pkg.version = version;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');

// src-tauri/tauri.conf.json (Tauri lấy version từ đây)
const tauriPath = path.join(rootDir, 'src-tauri', 'tauri.conf.json');
const tauri = JSON.parse(fs.readFileSync(tauriPath, 'utf-8'));
tauri.version = version;
fs.writeFileSync(tauriPath, JSON.stringify(tauri, null, 2) + '\n', 'utf-8');

// src-tauri/Cargo.toml (chỉ version trong [package])
const cargoPath = path.join(rootDir, 'src-tauri', 'Cargo.toml');
const cargo = fs
  .readFileSync(cargoPath, 'utf-8')
  .replace(/(\[package\][\s\S]*?\nversion = ")[^"]*(")/, `$1${version}$2`);
fs.writeFileSync(cargoPath, cargo, 'utf-8');

console.log(`✅ Đã đồng bộ version ${version} → package.json, tauri.conf.json, Cargo.toml`);
