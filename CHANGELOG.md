# Changelog — CodeNest

<!-- Ghi thay đổi mới ở TRÊN CÙNG (mới nhất trước). Đăng update xong thì xoá hết nội dung, để lại khung này. -->

## [Chưa phát hành]

### 2026-12-11 — Đổi biểu tượng + sửa link cập nhật + đẩy mã nguồn lên GitHub

- **Biểu tượng mới:** thay `assets/icon.png`, `assets/icon.ico`, `src-tauri/icons/icon.ico` bằng biểu tượng mới (chỉ giữ ô vuông bo góc, đã bỏ chữ và nền). Thêm `public/icon.ico` + `public/icon.png` để favicon (`index.html` trỏ `/icon.ico`) và logo ở trang đặt lại mật khẩu hiển thị đúng (trước đây thiếu file).
- **Sửa link cập nhật:** `DEFAULT_UPDATE_URL` (`src-tauri/src/lib.rs`), `scripts/generate-release-manifest.mjs` và `release/latest.json` trỏ repo sai (`codenest-app/codenest`) → đổi về `Twilight-Stargazing/CodeNest`.
- **`.gitignore`:** đổi `release/` thành `release/*` + `!release/latest.json` để bộ cài vẫn bị bỏ qua nhưng `release/latest.json` (dùng cho tự cập nhật) được đẩy lên GitHub.
- **Đẩy mã nguồn lên GitHub** (`Twilight-Stargazing/CodeNest`, nhánh `main`).

### 2026-12-11 — Gỡ vỏ Electron, build 1-click theo Tauri, quản lý version 1 chỗ

- **Gỡ hẳn Electron**: xoá `electron/`, `scripts/package-electron.mjs`, `installer.iss`, các artifact cũ trong `release/`; bỏ `electron`/`electron-packager` và script `package`/`electron` khỏi `package.json` (app đang chạy bằng Tauri nên không ảnh hưởng UI).
- **Một nguồn version**: thêm file `VERSION` + `scripts/sync-version.mjs` đồng bộ sang `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`.
- **`build.bat` (Tauri-only)**: sync version → `npx tauri build` → copy bộ cài NSIS → `release\CodeNest-Setup-<ver>.exe` → tính SHA-256 → ghi `release\latest.json`.
- **`generate-release-manifest.mjs`** đọc version từ `VERSION`.
- Thêm `README.md`; cập nhật `DEVELOPER_GUIDE.md` và `.gitignore`.

### 2026-12-10 — Lộ trình học đầy đủ cho Python & C++ + ngân hàng trắc nghiệm

- **Thêm lộ trình đầy đủ 4 hướng cho cả 2 ngôn ngữ** (65 bài mới, mỗi bài `.md` + `.json`):
  - Python: Cơ bản `py-101…112`, Web `py-201…208`, Game `py-301…306`, Khoa học dữ liệu `py-401…408` (34 bài).
  - C++: Cơ bản `cpp-101…112`, Web `cpp-201…206`, Game `cpp-301…307`, Khoa học dữ liệu `cpp-401…406` (31 bài).
- **Ngân hàng trắc nghiệm**: ~20 câu/bài, tổng **1300 câu**; mỗi lượt làm bài server chỉ rút **5 câu ngẫu nhiên** (`get_quiz_questions_for_lesson`) để tránh học vẹt. Sửa `submit_quiz_answers` để chấm theo bài nộp.
- Mỗi bài kèm **1 bài tập thực hành** (test case + gợi ý + lời giải).
- Sửa 3 lỗi nội dung C++ phát hiện khi **biên dịch/chạy thật** toàn bộ lời giải: `cpp-110` (định dạng điểm `9.0`), `cpp-302` (test case điểm trên đường tròn + lỗi gõ).
- Cập nhật seed trong `supabase/migrations/000_all_in_one.sql` (65 bài) và `DEVELOPER_GUIDE.md` (mục mô tả lộ trình).
- **Đã áp lên Supabase** (project `wvstsqjgtntilevagbfh`): 2 hàm chấm/rút câu hỏi + seed 65 bài → remote hiện có 65 bài / 1300 câu / 8 lộ trình.
- Sửa `000_all_in_one.sql` để **chạy lại được**: thêm `DROP POLICY IF EXISTS "Người dùng truy cập tiến độ của mình"` (trước đây chạy lại file bị lỗi `policy already exists`).
- Kiểm chứng: `tsc` + `npm test` pass; **119/119** test case C++ và **131/131** test case Python chạy đúng (đã cài pandas/scikit-learn/matplotlib để chạy thật).

