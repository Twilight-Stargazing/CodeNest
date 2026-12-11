import type { Session } from '@supabase/supabase-js';

// Đọc session đã lưu trong localStorage. Tách riêng để app và test dùng chung một hàm.
export function getSavedSession(): Session | null {
  try {
    const raw = localStorage.getItem('codenest-auth');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
