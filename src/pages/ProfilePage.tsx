import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, Button } from '../components/ui';
import {
  Trophy,
  Flame,
  Calendar,
  Settings,
  BookOpen,
  Award,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { UserProfileSummary, BadgeItem, PathProgressSummary } from '../types/database';

export function ProfilePage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<UserProfileSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadSummary() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase.rpc('get_user_profile_summary');

        if (!error && data) {
          setSummary(data as UserProfileSummary);
        } else {
          // Fallback tính toán tại client
          await computeClientSummary();
        }
      } catch {
        await computeClientSummary();
      } finally {
        setLoading(false);
      }
    }

    async function computeClientSummary() {
      if (!user || !profile) return;

      // 1. Lấy tiến độ từ bảng user_progress
      const { data: progRows, error: progError } = await supabase
        .from('user_progress')
        .select('status, best_score')
        .eq('user_id', user.id);

      if (progError) {
        setError('Không thể tải dữ liệu hồ sơ. Vui lòng thử lại sau.');
        return;
      }

      const completedCount = progRows?.filter((r) => r.status === 'completed').length || 0;
      const perfectQuizCount = progRows?.filter((r) => r.best_score >= 100).length || 0;

      // 2. Lấy số bài tập
      const { data: exRows, error: exError } = await supabase
        .from('user_exercise_completions')
        .select('exercise_id')
        .eq('user_id', user.id);

      if (exError) {
        setError('Không thể tải dữ liệu hồ sơ. Vui lòng thử lại sau.');
        return;
      }

      const exCount = exRows?.length || 0;

      const fallbackBadges: BadgeItem[] = [
        {
          id: 'first_lesson',
          title: 'Bước chân đầu tiên',
          description: 'Hoàn thành bài học đầu tiên',
          icon: '🌱',
          unlocked: completedCount >= 1,
        },
        {
          id: 'streak_starter',
          title: 'Chăm chỉ mỗi ngày',
          description: 'Duy trì chuỗi học tập ít nhất 1 ngày',
          icon: '🔥',
          unlocked: (profile.streak_days || 0) >= 1,
        },
        {
          id: 'perfect_quiz',
          title: 'Thiện xạ trắc nghiệm',
          description: 'Đạt điểm tuyệt đối 100% trong bài trắc nghiệm',
          icon: '🎯',
          unlocked: perfectQuizCount >= 1,
        },
        {
          id: 'code_practitioner',
          title: 'Thực hành chăm chỉ',
          description: 'Hoàn thành bài tập thực hành',
          icon: '💻',
          unlocked: exCount >= 1,
        },
        {
          id: 'xp_pioneer',
          title: 'Nhà tích lũy',
          description: 'Đạt mốc 10 XP trở lên',
          icon: '⭐',
          unlocked: (profile.total_xp || 0) >= 10,
        },
      ];

      const fallbackPathProgress: PathProgressSummary[] = [
        {
          path_id: 'py-path',
          language: 'python',
          title: 'Lộ trình Python - Cơ bản',
          total_lessons: 2,
          completed_lessons: profile.learning_language === 'python' ? completedCount : 0,
        },
        {
          path_id: 'cpp-path',
          language: 'cpp',
          title: 'Lộ trình C++ - Cơ bản',
          total_lessons: 2,
          completed_lessons: profile.learning_language === 'cpp' ? completedCount : 0,
        },
      ];

      setSummary({
        id: profile.id,
        display_name: profile.display_name,
        total_xp: profile.total_xp,
        streak_days: profile.streak_days,
        created_at: profile.created_at,
        learning_language: profile.learning_language,
        path_progress: fallbackPathProgress,
        badges: fallbackBadges,
      });
    }

    loadSummary();
  }, [user, profile]);

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center text-gray-500 dark:text-gray-400">
        {loading ? 'Đang tải hồ sơ...' : 'Không tìm thấy thông tin hồ sơ.'}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center text-red-600 dark:text-red-400">
        {error}
      </div>
    );
  }

  const badges = summary?.badges || [];
  const paths = summary?.path_progress || [];
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Thẻ Hồ sơ chính */}
      <Card className="border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        <CardContent className="pt-0 px-6 pb-6 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-12 gap-4">
            <div className="flex items-end gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white dark:bg-gray-800 p-1 shadow-lg ring-4 ring-white dark:ring-gray-800">
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-black">
                  {profile.display_name.charAt(0).toUpperCase()}
                </div>
              </div>
              <div className="mb-1">
                <h1 className="text-2xl font-bold dark:text-white leading-tight">
                  {profile.display_name}
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5">
                  ID: #{profile.id.substring(0, 8)}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/settings')}
              className="flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Settings className="w-4 h-4" />
              <span>Chỉnh sửa</span>
            </Button>
          </div>

          {/* Các chỉ số thống kê */}
          <div className="grid grid-cols-3 gap-3 mt-6 text-center">
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
              <Trophy className="w-6 h-6 mx-auto text-yellow-500 mb-1" />
              <div className="text-xl font-black text-gray-900 dark:text-white">
                {profile.total_xp}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                Tổng XP
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
              <Flame className="w-6 h-6 mx-auto text-orange-500 mb-1" />
              <div className="text-xl font-black text-gray-900 dark:text-white">
                {profile.streak_days}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                Chuỗi ngày
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
              <Calendar className="w-6 h-6 mx-auto text-blue-500 mb-1" />
              <div className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mt-1">
                {new Date(profile.created_at).toLocaleDateString('vi-VN')}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                Ngày tham gia
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tiến độ từng lộ trình */}
      <Card className="border-gray-200 dark:border-gray-700 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-500" />
            <span>Tiến độ từng lộ trình</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {paths.length === 0 ? (
            <p className="text-sm text-gray-500">Chưa có thông tin tiến độ.</p>
          ) : (
            paths.map((p) => {
              const total = p.total_lessons || 1;
              const completed = p.completed_lessons || 0;
              const percent = Math.min(100, Math.round((completed / total) * 100));

              return (
                <div
                  key={p.path_id}
                  className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 space-y-2"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold dark:text-white flex items-center gap-2">
                      <span>{p.language === 'python' ? '🐍' : '⚡'}</span>
                      <span>{p.title}</span>
                    </span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">
                      {completed}/{total} bài ({percent}%)
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Bộ sưu tập Huy hiệu cơ bản */}
      <Card className="border-gray-200 dark:border-gray-700 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Huy hiệu thành tích</span>
            </CardTitle>
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold">
              Đã mở {unlockedBadgesCount} / {badges.length}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                  badge.unlocked
                    ? 'border-amber-200 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/20'
                    : 'border-gray-200 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-900/40 opacity-55'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-sm ${
                    badge.unlocked
                      ? 'bg-white dark:bg-gray-800'
                      : 'bg-gray-200 dark:bg-gray-800 grayscale'
                  }`}
                >
                  {badge.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-bold text-sm text-gray-900 dark:text-white truncate">
                      {badge.title}
                    </h4>
                    {badge.unlocked ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
