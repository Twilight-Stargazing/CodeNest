# CodeNest — Cấu trúc dự án & Hướng dẫn bảo trì

> Tài liệu này là **nguồn tham chiếu duy nhất** về cấu trúc CodeNest. Đọc file này trước khi sửa bất cứ thứ gì. Cập nhật lại mỗi khi thay đổi cấu trúc lớn.

---

## 1. CodeNest là gì

Ứng dụng desktop học lập trình (Python / C++) với lộ trình theo bài, trắc nghiệm chấm điểm phía server, bài tập thực hành, XP, chuỗi ngày học (streak), huy hiệu và bảng xếp hạng.

**Kiến trúc 3 lớp:**

| Lớp | Công nghệ | Vai trò |
|---|---|---|
| Giao diện (UI) | React 19 + TypeScript + Vite + Tailwind v4 | Toàn bộ màn hình, chạy trong trình duyệt/webview |
| Backend | Supabase (PostgreSQL + Auth + RLS + RPC) | Dữ liệu, xác thực, **chấm điểm và cộng XP** |
| Desktop | Tauri v2 (Rust) — `src-tauri/` | Đóng gói UI thành app Windows, tự cập nhật |

> **Vỏ app:** dùng Tauri (Rust). UI React gọi qua cầu nối `window.electronAPI`, được `src-tauri/bridge.js` tái tạo trên nền Tauri nên mã React không đổi. (Vỏ Electron cũ đã gỡ bỏ.)

**Nguyên tắc bảo mật cốt lõi:** Đáp án đúng của trắc nghiệm **không bao giờ** gửi về client trước khi nộp. Việc chấm điểm, tính XP, cộng streak đều thực hiện trong hàm PostgreSQL `submit_quiz_answers` (chống hack điểm).

---

## 2. Cây thư mục

```
CodeNest/
├── src/                      # GIAO DIỆN (React)
│   ├── main.tsx              #   Điểm khởi động React (+ ErrorBoundary chống trắng màn hình)
│   ├── App.tsx               #   Router (HashRouter) + phân quyền route
│   ├── index.css             #   Tailwind + biến theme
│   ├── vite-env.d.ts         #   Kiểu biến môi trường + window.electronAPI
│   ├── pages/                #   9 màn hình chính (mỗi màn 1 file)
│   │   ├── HomePage.tsx          #   Dashboard: tiến độ, streak, XP, bài tiếp theo
│   │   ├── LearnPage.tsx         #   Cây bài học (skill tree) theo lộ trình
│   │   ├── LessonDetailPage.tsx  #   Đọc lý thuyết (render Markdown)
│   │   ├── QuizPage.tsx          #   Trắc nghiệm: chọn đáp án → nộp → chấm server
│   │   ├── ExercisePage.tsx      #   Bài tập code: gõ, chạy thử, xem gợi ý/lời giải
│   │   ├── LeaderboardPage.tsx   #   Bảng xếp hạng tuần / tháng / tổng
│   │   ├── ProfilePage.tsx       #   Hồ sơ: thống kê + bộ sưu tập huy hiệu
│   │   ├── SettingsPage.tsx      #   Cài đặt: theme, tên, mật khẩu
│   │   └── ResetPasswordPage.tsx #   Đặt lại mật khẩu từ link email (recovery)
│   ├── components/
│   │   ├── ui/index.tsx          #   Component nền tảng: Button, Card, Input, Label
│   │   ├── auth/                 #   LoginForm, RegisterForm, ForgotPasswordForm
│   │   ├── layout/               #   Navbar, BottomNav, AppLayout, UpdateNotifier
│   │   ├── learn/MarkdownRenderer.tsx  # Render nội dung .md bài học
│   │   └── onboarding/OnboardingFlow.tsx  # Khảo sát người mới (chọn ngôn ngữ, mục tiêu)
│   ├── contexts/
│   │   ├── AuthContext.tsx       #   Trạng thái đăng nhập + profile + Google OAuth
│   │   ├── LearnContext.tsx      #   Cache lộ trình/bài học dùng chung (Home ↔ Learn)
│   │   └── ThemeContext.tsx      #   Sáng/tối, lưu localStorage
│   ├── lib/
│   │   ├── supabase.ts           #   Khởi tạo Supabase client (đã gắn kiểu Database)
│   │   ├── session.ts            #   getSavedSession() đọc session từ localStorage (app + test dùng chung)
│   │   ├── leaderboard.ts        #   Dữ liệu dự phòng + xếp hạng BXH (hàm thuần, test được)
│   │   └── utils.ts              #   cn() gộp class Tailwind
│   └── types/database.ts         #   Kiểu TypeScript mô tả schema + kết quả RPC
│
├── supabase/migrations/
│   └── 000_all_in_one.sql        #   TOÀN BỘ backend: bảng, RLS, hàm, seed
│
├── src-tauri/                # DESKTOP (Tauri v2 — vỏ app hiện tại)
│   ├── src/main.rs           #   Điểm khởi động binary
│   ├── src/lib.rs            #   Lệnh Rust: phiên bản, cập nhật, OAuth loopback, open_external
│   ├── bridge.js             #   Tái tạo window.electronAPI trên nền Tauri (UI không đổi)
│   ├── tauri.conf.json       #   Cấu hình app, cửa sổ, đóng gói (NSIS)
│   ├── Cargo.toml            #   Phụ thuộc Rust
│   └── icons/                #   icon.ico cho bộ cài
│
├── scripts/                  # CÔNG CỤ BUILD
│   ├── sync-version.mjs              # Đồng bộ VERSION → package.json, tauri.conf.json, Cargo.toml
│   ├── generate-release-manifest.mjs # Sinh release/latest.json (SHA-256)
│   └── seed-content.mjs              # Đọc content/* → ghi seed vào SQL
│
├── content/{python,cpp}/      # NỘI DUNG BÀI HỌC (*.md + *.json) — 4 lộ trình/ngôn ngữ
├── assets/                    # icon.ico, icon.png
├── public/                    # favicon.svg, icons.svg
├── tests/
│   ├── auth-flow-check.mjs    # Kiểm tra luồng auth + hàm getSavedSession thật
│   └── leaderboard-check.mjs  # Kiểm tra logic xếp hạng dự phòng
├── .github/workflows/ci.yml   # CI: typecheck + build + test (có tác dụng sau khi đẩy lên GitHub)
├── build.bat                  # Build 1-click (Tauri → bộ cài + latest.json)
├── VERSION                    # Phiên bản app (nguồn duy nhất — sửa ở đây)
├── index.html                 # Template HTML gốc
├── vite.config.ts             # Cấu hình Vite (base './' bắt buộc cho app desktop Tauri)
└── tsconfig.json              # Cấu hình TypeScript
```

---

## 3. Backend — toàn bộ nằm trong `000_all_in_one.sql`

Một file SQL duy nhất, chia 7 phần. Chạy **một lần** trong Supabase SQL Editor (hoặc `supabase db push`). An toàn để chạy lại.

| Phần | Nội dung |
|---|---|
| 1 | Bảng `tracks`, `profiles` + trigger tự tạo profile khi đăng ký + RLS |
| 2 | Bảng `paths`, `lessons`, `quiz_questions`, `exercises`, `user_progress` + RPC đọc bài học |
| 3 | Chấm điểm: `submit_quiz_answers`, `mark_exercise_completed`, bảng `user_xp_logs` |
| 4 | Bảng xếp hạng `get_leaderboard_data`, hồ sơ `get_user_profile_summary` |
| 5 | Ghi log XP ban đầu cho user cũ |
| 6 | **Seed nội dung** (sinh tự động bởi `npm run seed`, nằm sau marker `-- SEED_CONTENT_BEGIN`) |
| 7 | **Phân quyền API (`GRANT`)** cho `anon`/`authenticated`/`service_role` + củng cố bảo mật (thu hồi EXECUTE của hàm trigger, `SET search_path`) |

> **Quan trọng:** Supabase mới **không tự cấp quyền DML** cho bảng trong `public`. Mọi bảng/hàm mới đều phải `GRANT` tường minh trong PHẦN 7, nếu không client sẽ báo `permission denied for table ...`.

### Nội dung bài học (`content/`)

Lộ trình = các bài học trong `content/{python,cpp}/`, mỗi bài gồm `<id>.md` (lý thuyết) + `<id>.json` (trắc nghiệm + bài tập). Cả 2 ngôn ngữ dùng **chung 4 track** (khớp tên trong bảng `tracks`): `Cơ bản`, `Web`, `Game`, `Khoa học dữ liệu`.

| Ngôn ngữ | Cơ bản | Web | Game | Khoa học dữ liệu | Tổng |
|---|---|---|---|---|---|
| Python | `py-101…112` (12) | `py-201…208` (8) | `py-301…306` (6) | `py-401…408` (8) | 34 |
| C++ | `cpp-101…112` (12) | `cpp-201…206` (6) | `cpp-301…307` (7) | `cpp-401…406` (6) | 31 |

- Quy ước id: `py/cpp` + số track (`1xx` Cơ bản, `2xx` Web, `3xx` Game, `4xx` Khoa học dữ liệu) + thứ tự bài.
- Frontmatter `.md` bắt buộc đúng 6 khóa: `id`, `title`, `difficulty` (1/2/3), `order` (duy nhất trong từng track), `language` (`python`/`cpp`), `track` (ghi **chính xác** tên track ở trên, sai sẽ rơi về `Cơ bản`).
- Mỗi `.json` có `quizzes` (~20 câu, mỗi câu **đúng 4 đáp án khác nhau** + `correct_index` 0–3) và **đúng 1** `exercises` (kèm `test_cases`, `hints`, `solution`).
- Khi làm trắc nghiệm, server rút **5 câu ngẫu nhiên** mỗi lượt (`get_quiz_questions_for_lesson`) — nhờ vậy ngân hàng nhiều câu mới tránh học vẹt.


**Sửa logic chấm điểm / XP / streak:** sửa hàm trong phần 3, rồi chạy lại file SQL.
**Thêm nội dung bài học:** thêm `content/<lang>/*.md` + `.json`, chạy `npm run seed`, rồi chạy lại file SQL (hoặc chạy `SELECT public.seed_lesson_data(...)` nếu đã cấu hình `.env`).

**Bảng dữ liệu chính:** xem cuối `000_all_in_one.sql` hoặc `src/types/database.ts` (kiểu TypeScript tương ứng).

---

## 4. Quy trình build & phát hành

### Build 1-click
```bat
build.bat
```
Tự dò Node.js (trong PATH), đọc version từ `VERSION`, rồi chạy 3 bước: `npm run version:sync` → `npx tauri build` → copy bộ cài + `npm run manifest`.

### Chạy từng bước
```powershell
npm install              # hoặc npm ci để cài đúng theo package-lock
npm run version:sync     # đồng bộ VERSION → package.json, tauri.conf.json, Cargo.toml
npm run tauri:build      # build + đóng gói → src-tauri/target/release/bundle/nsis/
Copy-Item "src-tauri/target/release/bundle/nsis/CodeNest_<version>_x64-setup.exe" "release/CodeNest-Setup-<version>.exe"
npm run manifest         # → release/latest.json (kèm SHA-256)
```

### Lệnh khác
| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy web ở chế độ phát triển (http://localhost:5173) |
| `npm run tauri:dev` | Chạy app Tauri ở chế độ phát triển |
| `npm run tauri:build` | Đóng gói bộ cài Tauri (NSIS) → `src-tauri/target/release/bundle/` |
| `npm run version:sync` | Đồng bộ `VERSION` sang các file cấu hình |
| `npm run manifest` | Tính SHA-256 bộ cài → `release/latest.json` |
| `npm run typecheck` | Chỉ kiểm tra kiểu TypeScript |
| `npm test` | Chạy toàn bộ test trong `tests/` (auth + bảng xếp hạng) |
| `npm run seed` | Đọc `content/*` → ghi seed vào SQL |

Bộ cài hoàn chỉnh: `release/CodeNest-Setup-<version>.exe`. Phiên bản lấy từ file `VERSION`.

---

## 5. Cấu hình & lưu ý sống còn

- **`.env`** (copy từ `.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Các biến `VITE_*` được nhúng lúc build → **sửa `.env` phải build lại**.
- **`vite.config.ts` phải giữ `base: './'`.** Đổi thành `'/'` sẽ làm app desktop trắng màn hình (không nạp được asset qua `file:///`).
- **`App.tsx` phải dùng `<HashRouter>`**, không dùng `BrowserRouter` — vì app desktop chạy file local.
- **`src/types/database.ts` phải khớp dạng type của Supabase.** Mỗi bảng cần có `Row`/`Insert`/`Update` **và `Relationships`** (mảng, có thể rỗng). Thiếu `Relationships` thì `public` không thoả `GenericSchema` của supabase-js → `supabase.rpc()`/`.from()` bị suy ra `never` và phải cast `as any`. Tốt nhất sinh lại bằng `npx supabase gen types typescript`.
- **Danh sách API** expose cho UI (`window.electronAPI.*`) nằm ở `src-tauri/bridge.js`. Kiểu tương ứng ở `src/vite-env.d.ts`.

---

## 6. Bảng tra nhanh: sửa gì ở đâu

| Muốn... | Sửa file |
|---|---|
| Đổi URL/key Supabase | `.env` (rồi build lại) |
| Đổi phiên bản | `VERSION` (rồi chạy `build.bat`) |
| Thêm màn hình mới | `src/pages/` + đăng ký route ở `src/App.tsx` + `src/components/layout/BottomNav.tsx` |
| Đổi giao diện chung (header/footer) | `src/components/layout/` |
| Thêm component UI nền | `src/components/ui/index.tsx` |
| Đổi logic đăng nhập / profile | `src/contexts/AuthContext.tsx` |
| Đổi cấu trúc DB / công thức XP / streak | `supabase/migrations/000_all_in_one.sql` (phần 3) |
| Cập nhật kiểu DB cho khớp schema | `src/types/database.ts` (nhớ có `Relationships`) |
| Thêm bài học Python/C++ | `content/<lang>/` → `npm run seed` → chạy lại SQL |
| Đổi tên app / icon / bộ cài | `src-tauri/tauri.conf.json`, `src-tauri/icons/` |
| Đổi cửa sổ / phím tắt / lệnh Rust | `src-tauri/src/lib.rs` |
| Đổi cơ chế tự cập nhật | `src-tauri/src/lib.rs`, `scripts/generate-release-manifest.mjs` |
| Đổi luồng build | `build.bat` |

---

*Cập nhật file này khi cấu trúc thay đổi lớn.*
