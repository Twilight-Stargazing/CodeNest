import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent } from '../components/ui';
import { Trophy, Medal, Crown, Award } from 'lucide-react';
import type { LeaderboardResponse } from '../types/database';
import { buildLeaderboardFallback } from '../lib/leaderboard';

type Period = 'week' | 'month' | 'all';

const PERIOD_LABELS: Record<Period, { label: string; desc: string }> = {
  week: { label: 'Tuần này', desc: 'BXH tính từ đầu tuần' },
  month: { label: 'Tháng này', desc: 'BXH tính từ đầu tháng' },
  all: { label: 'Tổng', desc: 'BXH toàn thời gian' },
};

// Dữ liệu dự phòng và logic xếp hạng nằm ở src/lib/leaderboard.ts (để test được)

export function LeaderboardPage() {
  const { profile } = useAuth();
  const [period, setPeriod] = useState<Period>('all');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = useCallback(async (p: Period) => {
    setLoading(true);
    try {
      const { data: res, error } = await supabase.rpc('get_leaderboard_data', {
        p_period: p,
      });

      if (!error && res && res.top50 && res.top50.length > 0) {
        setData(res);
      } else {
        // Fallback hiển thị mẫu kết hợp profile hiện tại
        setData(
          buildLeaderboardFallback(profile?.display_name || 'Bạn', profile?.total_xp || 0)
        );
      }
    } catch {
      setData(
        buildLeaderboardFallback(profile?.display_name || 'Bạn', profile?.total_xp || 0)
      );
    } finally {
      setLoading(false);
    }
  }, [profile?.display_name, profile?.total_xp]);

  useEffect(() => {
    fetchLeaderboard(period);
  }, [period, fetchLeaderboard]);

  const topUsers = data?.top50 || [];
  const myRank = data?.my_rank || 0;
  const myXp = data?.my_xp ?? profile?.total_xp ?? 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-500" />
            Bảng xếp hạng
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Top 50 lập trình viên xuất sắc nhất theo kinh nghiệm (XP)
          </p>
        </div>

        {/* Tab Tuần / Tháng / Tổng */}
        <div className="flex gap-1.5 bg-gray-100 dark:bg-gray-800 p-1.5 rounded-xl self-start sm:self-auto">
          {(['week', 'month', 'all'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                period === p
                  ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              {PERIOD_LABELS[p].label}
            </button>
          ))}
        </div>
      </div>

      {/* Thẻ Thứ hạng của tôi */}
      <Card className="border-2 border-blue-200 dark:border-blue-900/60 bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent shadow-sm">
        <CardContent className="p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex flex-col items-center justify-center font-bold shadow-md shadow-blue-500/20">
              <span className="text-[10px] uppercase tracking-wider opacity-80 leading-none">Hạng</span>
              <span className="text-lg leading-tight">#{myRank > 0 ? myRank : '-'}</span>
            </div>
            <div>
              <div className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">
                Vị trí của bạn ({PERIOD_LABELS[period].label.toLowerCase()})
              </div>
              <div className="text-base font-bold dark:text-white flex items-center gap-1.5">
                <span>{profile?.display_name || 'Học viên'}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 font-medium">
                  Bạn
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
              {myXp}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              XP tích lũy
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Danh sách Top 50 */}
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-2 flex justify-between">
          <span>Người học</span>
          <span>Điểm XP</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Đang tải bảng xếp hạng...</div>
        ) : topUsers.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            Chưa có dữ liệu xếp hạng cho giai đoạn này. Hãy làm bài học để dẫn đầu bảng xếp hạng!
          </div>
        ) : (
          topUsers.map((user) => {
            const isMe = user.is_me || user.display_name === profile?.display_name;
            const isTop1 = user.rank === 1;
            const isTop2 = user.rank === 2;
            const isTop3 = user.rank === 3;

            return (
              <Card
                key={`${user.rank}-${user.display_name}`}
                className={`transition-all ${
                  isMe
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 ring-1 ring-blue-500 shadow-sm'
                    : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 hover:border-gray-300'
                }`}
              >
                <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
                  {/* Cột trái: Thứ hạng + Tên hiển thị (chỉ hiện tên hiển thị) */}
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        isTop1
                          ? 'bg-yellow-400 text-yellow-950 shadow-md shadow-yellow-500/20'
                          : isTop2
                          ? 'bg-slate-300 text-slate-800'
                          : isTop3
                          ? 'bg-amber-600 text-white'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {isTop1 ? (
                        <Crown className="w-5 h-5 fill-yellow-950" />
                      ) : isTop2 ? (
                        <Medal className="w-4 h-4" />
                      ) : isTop3 ? (
                        <Award className="w-4 h-4" />
                      ) : (
                        user.rank
                      )}
                    </div>

                    <div className="truncate flex items-center gap-2">
                      <span
                        className={`text-sm sm:text-base font-semibold truncate ${
                          isMe
                            ? 'text-blue-600 dark:text-blue-400 font-bold'
                            : 'text-gray-900 dark:text-white'
                        }`}
                      >
                        {user.display_name}
                      </span>
                      {isMe && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shrink-0 font-bold">
                          BẠN
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Cột phải: Điểm XP */}
                  <div className="text-right shrink-0">
                    <span className="font-bold text-sm sm:text-base text-gray-900 dark:text-white">
                      ⚡ {user.xp}
                    </span>
                    <span className="text-xs text-gray-400 ml-1">XP</span>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
