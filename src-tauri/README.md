# src-tauri — Vỏ app desktop HIỆN TẠI (Tauri v2 / Rust)

> Đây là vỏ app đang dùng. UI React (`../src/`) không đổi.
> Nếu AI/dev muốn sửa phần "vỏ" (cửa sổ, cập nhật, OAuth, đóng gói) — sửa trong thư mục này.

## Sửa gì ở file nào

| Muốn... | Sửa file |
|---|---|
| Thêm/sửa lệnh gọi từ UI (version, cập nhật, OAuth, open link, DevTools) | `src/lib.rs` |
| Đổi cửa sổ (kích thước, tiêu đề, nền, DevTools F12) | `src/lib.rs` → hàm `run()` |
| Đổi cầu nối `window.electronAPI` mà UI gọi | `bridge.js` |
| Đổi URL cập nhật / OAuth / thông tin app, bộ cài | `tauri.conf.json` |
| Thêm thư viện Rust | `Cargo.toml` |
| Đổi icon bộ cài | `icons/icon.ico` |

## Cấu trúc

```
src-tauri/
├── src/lib.rs        # Toàn bộ logic Rust: lệnh, cửa sổ, single-instance, DevTools
├── src/main.rs       # Điểm khởi động (chỉ gọi lib::run) — hiếm khi cần sửa
├── bridge.js         # Tái tạo window.electronAPI trên nền Tauri (UI không đổi)
├── tauri.conf.json   # Cấu hình app, cửa sổ, đóng gói NSIS
├── Cargo.toml        # Phụ thuộc Rust
└── icons/icon.ico     # Icon bộ cài
```

## Lệnh

```bash
npm run tauri:dev     # chạy dev (cần npm run dev ở cửa sổ khác hoặc tự mở)
npm run tauri:build   # đóng gói → src-tauri/target/release/bundle/nsis/
```

> Build lần đầu tốn RAM (biên dịch cả cây dependency Rust). Nếu máy yếu: `cargo build -j 2` trong `src-tauri/`.
