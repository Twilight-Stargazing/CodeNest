# CodeNest

Ứng dụng desktop học lập trình **Python / C++**: lộ trình theo bài, trắc nghiệm chấm điểm phía server, bài tập thực hành, XP, chuỗi ngày học (streak), huy hiệu và bảng xếp hạng.

- **UI**: React 19 + TypeScript + Vite + Tailwind v4
- **Backend**: Supabase (PostgreSQL + Auth + RLS + RPC)
- **Desktop**: Tauri v2 (Rust) — đóng gói app Windows + tự cập nhật (xác minh SHA-256)

> Chi tiết cấu trúc & bảo trì: xem [`DEVELOPER_GUIDE.md`](DEVELOPER_GUIDE.md).

## Yêu cầu

- [Node.js](https://nodejs.org/) 20+ (khuyến nghị 24)
- [Rust](https://rustup.rs/) + toolchain MSVC (để build app Tauri)
- Dự án Supabase đã chạy `supabase/migrations/000_all_in_one.sql`

## Cài đặt

```powershell
npm install
Copy-Item .env.example .env   # rồi điền VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
```

## Chạy dev

```powershell
npm run dev          # web tại http://localhost:5173
npm run tauri:dev    # app desktop (Tauri)
```

## Build & phát hành

Chỉ cần sửa version trong file **`VERSION`** rồi chạy:

```bat
build.bat
```

`build.bat` tự động:

1. Đồng bộ version từ `VERSION` → `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`
2. Build app Tauri (Rust + React) → bộ cài NSIS
3. Copy bộ cài thành `release\CodeNest-Setup-<version>.exe`
4. Tính SHA-256 → ghi `release\latest.json` (dùng cho tự cập nhật)

### Đổi version (1 bước)

Mở file `VERSION`, sửa dòng duy nhất (ví dụ `1.0.1`), lưu, rồi chạy `build.bat`.
Không cần sửa version ở đâu khác — `build.bat` tự đồng bộ và cập nhật `latest.json`.

## Lệnh khác

| Lệnh | Việc |
|---|---|
| `npm run build` | Build web → `dist/` |
| `npm run tauri:build` | Build bộ cài Tauri thô (không cập nhật `latest.json`) |
| `npm run version:sync` | Đồng bộ `VERSION` sang các file cấu hình |
| `npm run manifest` | Tính SHA-256 bộ cài → `release/latest.json` |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm test` | Chạy test trong `tests/` |
| `npm run seed` | Sinh seed bài học từ `content/*` vào SQL |

## Phát hành bản mới

1. Sửa `VERSION`, chạy `build.bat` → có `release\CodeNest-Setup-<version>.exe` và `release\latest.json`.
2. Tạo GitHub Release với tag `v<version>`, đính kèm file setup.
3. Đẩy `release/latest.json` lên nhánh `main` (app tự đọc từ GitHub để kiểm tra cập nhật).

## Cấu trúc (tóm tắt)

```
src/          # UI React
src-tauri/    # Vỏ app desktop (Tauri v2 / Rust)
supabase/     # Backend: schema, RLS, hàm chấm điểm (000_all_in_one.sql)
content/      # Nội dung bài học (.md + .json)
scripts/      # sync-version, generate-release-manifest, seed-content
VERSION       # Phiên bản app (nguồn duy nhất)
build.bat     # Build 1-click
```
