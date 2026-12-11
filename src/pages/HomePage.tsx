import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLearn } from '../contexts/LearnContext';
import { Card, CardContent, Button } from '../components/ui';
import {
  BookOpen,
  Trophy,
  Flame,
  Play,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { LessonProgressStatus } from '../types/database';

export function HomePage() {
  const { profile } = useAuth();
  const { getPathData, loadPath } = useLearn();
  const navigate = useNavigate();

  const lang = profile?.learning_language === 'cpp' ? 'cpp' : 'python';
  const langName = lang === 'cpp' ? 'C++' : 'Python';
  const langIcon = lang === 'cpp' ? '⚡' : '🐍';

  const { lessons, loading: loadingLesson } = getPathData(lang);

  const activeLesson: LessonProgressStatus | null =
    lessons.find((l) => l.status === 'unlocked') ??
    lessons[lessons.length - 1] ??
    null;

  useEffect(() => {
    if (profile) loadPath(lang);
  }, [profile, lang, loadPath]);

  const handleContinue = () => {
    if (activeLesson) {
      navigate(`/learn/${activeLesson.id}`);
    } else {
      navigate('/learn');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Lời chào & Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <span>Xin chào, {profile?.display_name}!</span>
            <span>👋</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm sm:text-base">
            Hôm nay bạn muốn nâng cao kỹ năng <span className="font-semibold text-blue-600 dark:text-blue-400">{langName}</span> {langIcon} chứ?
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/settings')}
          className="self-start sm:self-auto text-xs"
        >
          Đổi ngôn ngữ ({langName})
        </Button>
      </div>

      {/* Thẻ Lối tắt chính: "TIẾP TỤC BÀI ĐANG HỌC" */}
      <Card className="border-2 border-blue-500/30 dark:border-blue-600/40 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shadow-xl shadow-blue-500/10 overflow-hidden relative">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 pointer-events-none transform skew-x-12" />
        <CardContent className="p-6 sm:p-8 relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-white">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>Tiếp tục bài đang học</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight">
              {loadingLesson
                ? 'Đang chuẩn bị bài học...'
                : activeLesson
                ? `Bài ${activeLesson.order_index}: ${activeLesson.title}`
                : 'Chưa có bài học nào'}
            </h2>

            <p className="text-sm text-blue-100 max-w-lg">
              {activeLesson?.status === 'completed'
                ? 'Bạn đã hoàn thành bài học này! Bạn có thể học lại hoặc xem các bài tiếp theo trong Lộ trình.'
                : activeLesson
                ? 'Đọc lý thuyết, làm trắc nghiệm và thử sức với các bài tập để tích lũy XP!'
                : 'Chưa có bài học cho lộ trình này.'}
            </p>
          </div>

          <Button
            size="lg"
            onClick={handleContinue}
            disabled={!activeLesson}
            className="bg-white text-blue-700 hover:bg-blue-50 font-bold px-6 py-3 rounded-xl shadow-lg shrink-0 flex items-center gap-2 group transition-all"
          >
            <Play className="w-4 h-4 fill-blue-700 group-hover:scale-110 transition-transform" />
            <span>Tiếp tục bài đang học</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </CardContent>
      </Card>

      {/* Thống kê nhanh */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="border-gray-200 dark:border-gray-700 shadow-sm hover:border-yellow-300 dark:hover:border-yellow-700 transition-colors">
          <CardContent className="pt-6 text-center">
            <Trophy className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
            <div className="text-2xl font-black text-gray-900 dark:text-white">
              {profile?.total_xp ?? 0}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Kinh nghiệm (XP)
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 dark:border-gray-700 shadow-sm hover:border-orange-300 dark:hover:border-orange-700 transition-colors">
          <CardContent className="pt-6 text-center">
            <Flame className="w-8 h-8 mx-auto text-orange-500 mb-2" />
            <div className="text-2xl font-black text-gray-900 dark:text-white">
              {profile?.streak_days ?? 0}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Ngày liên tiếp
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-2 md:col-span-1 border-gray-200 dark:border-gray-700 shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
          <CardContent className="pt-6 text-center">
            <BookOpen className="w-8 h-8 mx-auto text-blue-500 mb-2" />
            <div className="text-2xl font-black text-gray-900 dark:text-white flex items-center justify-center gap-1.5">
              <span>{langIcon}</span>
              <span>{langName}</span>
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Ngôn ngữ hiện tại
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Các liên kết điều hướng nhanh */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card
          onClick={() => navigate('/learn')}
          className="border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer group shadow-sm"
        >
          <CardContent className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 flex items-center justify-center font-bold">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                  Toàn bộ Lộ trình
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Xem danh sách tất cả bài học và trạng thái mở khóa
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
          </CardContent>
        </Card>

        <Card
          onClick={() => navigate('/leaderboard')}
          className="border-gray-200 dark:border-gray-700 hover:border-yellow-400 dark:hover:border-yellow-600 transition-all cursor-pointer group shadow-sm"
        >
          <CardContent className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300 flex items-center justify-center font-bold">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-yellow-600 transition-colors">
                  Bảng xếp hạng
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Xem vị trí xếp hạng tuần, tháng và tổng
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-yellow-600 group-hover:translate-x-1 transition-all" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
