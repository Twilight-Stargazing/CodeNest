import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// 1. Đọc biến môi trường từ .env
function loadEnv() {
  const envPath = path.join(rootDir, '.env');
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      env[trimmed.substring(0, idx).trim()] = trimmed.substring(idx + 1).trim();
    }
  }
  return env;
}

// 2. Parse Markdown Frontmatter
function parseMarkdown(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    throw new Error(`File ${filePath} không đúng định dạng Frontmatter (---)`);
  }

  const metaStr = match[1];
  const markdownBody = match[2].trim();

  const metadata = {};
  for (const line of metaStr.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...vals] = trimmed.split(':');
    if (key && vals.length > 0) {
      const val = vals.join(':').trim();
      metadata[key.trim()] = isNaN(Number(val)) ? val : Number(val);
    }
  }

  return { metadata, markdownBody };
}

// 3. Quét tất cả file .md trong thư mục content
function getMarkdownFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getMarkdownFiles(fullPath));
    } else if (file.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

async function main() {
  console.log('🚀 Bắt đầu quét và nhập nội dung học vào Supabase...\n');

  const contentDir = path.join(rootDir, 'content');
  if (!fs.existsSync(contentDir)) {
    console.error('❌ Thư mục /content không tồn tại!');
    process.exit(1);
  }

  const mdFiles = getMarkdownFiles(contentDir);
  console.log(`📁 Tìm thấy ${mdFiles.length} bài học Markdown trong /content.\n`);

  const env = loadEnv();
  const supabaseUrl = env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey =
    env.SUPABASE_SERVICE_ROLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  let supabase = null;
  const isSupabaseConfigured =
    supabaseUrl &&
    supabaseKey &&
    !supabaseUrl.includes('your-project') &&
    !supabaseKey.includes('your-anon-key');

  if (isSupabaseConfigured) {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log(`🔗 Đã kết nối Supabase: ${supabaseUrl}`);
  } else {
    console.log(
      '⚠️ Chưa cấu hình URL/Key thực tế trong .env. Script sẽ tạo file SQL chứa toàn bộ nội dung để bạn chạy trên Supabase SQL Editor.'
    );
  }

  const allLessonsData = [];

  for (const mdFile of mdFiles) {
    const { metadata, markdownBody } = parseMarkdown(mdFile);
    const jsonFile = mdFile.replace(/\.md$/, '.json');

    let extraData = { quizzes: [], exercises: [] };
    if (fs.existsSync(jsonFile)) {
      try {
        extraData = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));
      } catch (e) {
        console.error(`❌ Lỗi đọc file JSON ${jsonFile}:`, e.message);
      }
    }

    const lessonPayload = {
      id: metadata.id,
      title: metadata.title,
      difficulty: metadata.difficulty || 1,
      order: metadata.order || 1,
      language: metadata.language || 'python',
      track: metadata.track || 'Cơ bản',
      content_md: markdownBody,
      quizzes: extraData.quizzes || [],
      exercises: extraData.exercises || [],
    };

    allLessonsData.push(lessonPayload);

    // Đẩy lên Supabase nếu có client
    if (supabase) {
      console.log(`⏳ Đang tải lên bài: [${lessonPayload.id}] ${lessonPayload.title}...`);
      const { data, error } = await supabase.rpc('seed_lesson_data', {
        p_data: lessonPayload,
      });

      if (error) {
        console.error(`❌ Lỗi tải bài ${lessonPayload.id}:`, error.message);
      } else {
        console.log(`✅ Hoàn tất bài: ${lessonPayload.id}`);
      }
    }
  }

  // Ghi phần seed vào cuối file backend gộp (000_all_in_one.sql), sau marker.
  const seedBody = allLessonsData
    .map((lesson) => {
      const escapedJson = JSON.stringify(lesson).replace(/'/g, "''");
      return `SELECT public.seed_lesson_data('${escapedJson}'::jsonb);`;
    })
    .join('\n\n');

  const sqlOutPath = path.join(
    rootDir,
    'supabase',
    'migrations',
    '000_all_in_one.sql'
  );
  const marker = '-- SEED_CONTENT_BEGIN';
  const current = fs.readFileSync(sqlOutPath, 'utf-8');
  const markerIdx = current.indexOf(marker);
  if (markerIdx === -1) {
    console.error(`❌ Không tìm thấy marker "${marker}" trong ${sqlOutPath}`);
    process.exit(1);
  }
  const merged =
    current.slice(0, markerIdx + marker.length) + '\n' + seedBody + '\n';
  fs.writeFileSync(sqlOutPath, merged, 'utf-8');
  console.log(`\n📄 Đã ghi nội dung seed vào: supabase/migrations/000_all_in_one.sql`);

  console.log('\n🎉 Hoàn thành xử lý nội dung!');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
