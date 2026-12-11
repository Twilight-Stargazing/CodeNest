import React, { createContext, useContext, useCallback, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { PathItem, LessonProgressStatus } from '../types/database';

interface LearnData {
  path: PathItem | null;
  lessons: LessonProgressStatus[];
  loading: boolean;
  error: string | null;
}

const EMPTY: LearnData = { path: null, lessons: [], loading: false, error: null };

interface LearnContextType {
  getPathData: (lang: 'python' | 'cpp') => LearnData;
  loadPath: (lang: 'python' | 'cpp', force?: boolean) => Promise<void>;
}

const LearnContext = createContext<LearnContextType | undefined>(undefined);

// Cache lộ trình + bài học dùng chung: Home và Learn chia sẻ, không query lại khi đổi tab.
export function LearnProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const cache = useRef<Map<string, LearnData>>(new Map());
  const [, forceRender] = useState(0);

  const getPathData = useCallback((lang: 'python' | 'cpp') => {
    return cache.current.get(`${lang}:${profile?.track_id ?? ''}`) ?? EMPTY;
  }, [profile?.track_id]);

  const loadPath = useCallback(
    async (lang: 'python' | 'cpp', force = false) => {
      const key = `${lang}:${profile?.track_id ?? ''}`;
      if (!force && cache.current.get(key)?.lessons.length) return;

      cache.current.set(key, { ...(cache.current.get(key) ?? EMPTY), loading: true, error: null });
      forceRender((n) => n + 1);

      try {
        let pathQuery = supabase.from('paths').select('id, language, track_id, title, description, created_at').eq('language', lang);
        if (profile?.track_id) pathQuery = pathQuery.eq('track_id', profile.track_id);
        const { data: paths, error: pathError } = await pathQuery.limit(1);
        if (pathError) throw pathError;

        let path: PathItem | null = null;
        let lessons: LessonProgressStatus[] = [];

        if (paths && paths.length > 0) {
          path = paths[0] as PathItem;
          const { data: rows, error } = await supabase.rpc(
            'get_path_lessons_with_status',
            { p_path_id: path!.id }
          );
          if (error) throw error;
          if (rows) lessons = rows as LessonProgressStatus[];
        }

        cache.current.set(key, { path, lessons, loading: false, error: null });
      } catch {
        cache.current.set(key, { ...(cache.current.get(key) ?? EMPTY), loading: false, error: 'Không thể tải lộ trình. Vui lòng thử lại.' });
      } finally {
        forceRender((n) => n + 1);
      }
    },
    [profile?.track_id]
  );

  return (
    <LearnContext.Provider value={{ getPathData, loadPath }}>{children}</LearnContext.Provider>
  );
}

export function useLearn() {
  const ctx = useContext(LearnContext);
  if (!ctx) throw new Error('useLearn phải dùng trong LearnProvider');
  return ctx;
}
