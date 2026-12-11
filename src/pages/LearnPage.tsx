import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLearn } from '../contexts/LearnContext';
import { Card, CardContent, Button } from '../components/ui';
import { BookOpen, CheckCircle, Lock, Play, Star } from 'lucide-react';

export function LearnPage() {
  const { profile, updateProfile } = useAuth();
  const { getPathData, loadPath } = useLearn();
  const navigate = useNavigate();

  const [language, setLanguage] = useState<'python' | 'cpp'>(
    (profile?.learning_language as 'python' | 'cpp') || 'python'
  );

  const { path: currentPath, lessons, loading, error } = getPathData(language);

  useEffect(() => {
    loadPath(language);
  }, [language, loadPath]);

  // profile có thể null ở lần render đầu; đồng bộ lại ngôn ngữ khi đã có dữ liệu.
  useEffect(() => {
    const lang = profile?.learning_language as 'python' | 'cpp' | undefined;
    if (lang) setLanguage(lang);
  }, [profile?.learning_language]);

  const handleSwitchLanguage = async (newLang: 'python' | 'cpp') => {
    setLanguage(newLang);
    if (profile && profile.learning_language !== newLang) {
      await updateProfile({ learning_language: newLang });
    }
  };

  // Tính tỷ lệ hoàn thành
  const completedCount = lessons.filter((l) => l.status === 'completed').length;
  const progressPercent =
    lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Chọn ngôn ngữ học */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold dark:text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-500" />
            Lộ trình học tập
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Học từng bài theo thứ tự để mở khóa các bài tiếp theo
          </p>
        </div>

        <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => handleSwitchLanguage('python')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
              language === 'python'
                ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <span>🐍</span> Python
          </button>
          <button
            onClick={() => handleSwitchLanguage('cpp')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
              language === 'cpp'
                ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <span>⚡</span> C++
          </button>
        </div>
      </div>

      {/* Thẻ tổng quan tiến độ của Lộ trình */}
      <Card className="border-blue-100 dark:border-blue-900/40 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-gray-800 dark:to-gray-800/80">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold text-blue-600 dark:text-blue-400 mb-1">
                Lộ trình đang học
              </div>
              <h2 className="text-lg font-bold dark:text-white">
                {currentPath?.title || `Lộ trình ${language === 'python' ? 'Python' : 'C++'} - Cơ bản`}
              </h2>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {progressPercent}%
              </span>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {completedCount}/{lessons.length} bài đã hoàn thành
              </div>
            </div>
          </div>

          {/* Thanh progress bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Danh sách bài học */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wide">
          Danh sách bài học
        </h3>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Đang tải danh sách bài...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">{error}</div>
        ) : lessons.length === 0 ? (
          <div className="p-8 text-center text-gray-500">Chưa có bài học cho lộ trình này.</div>
        ) : (
          lessons.map((lesson) => {
            const isCompleted = lesson.status === 'completed';
            const isUnlocked = lesson.status === 'unlocked' || isCompleted;

            return (
              <Card
                key={lesson.id}
                className={`transition-all ${
                  isCompleted
                    ? 'border-green-200 dark:border-green-900/40 bg-white dark:bg-gray-800 hover:shadow-md'
                    : isUnlocked
                    ? 'border-blue-200 dark:border-blue-900/50 bg-white dark:bg-gray-800 hover:shadow-md hover:border-blue-400'
                    : 'border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/40 opacity-75'
                }`}
              >
                <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                  {/* Trái: Icon trạng thái + Số thứ tự + Tiêu đề */}
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm ${
                        isCompleted
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                          : isUnlocked
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                          : 'bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : isUnlocked ? (
                        lesson.order_index
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Bài {lesson.order_index}
                        </span>
                        {/* Độ khó */}
                        <span className="inline-flex items-center text-xs text-amber-500">
                          {Array.from({ length: lesson.difficulty }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                          ))}
                        </span>
                        {isCompleted && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 font-medium">
                            {lesson.best_score > 0 ? `Đạt ${lesson.best_score}%` : 'Đã xong'}
                          </span>
                        )}
                      </div>

                      <h4
                        className={`text-base font-semibold truncate mt-0.5 ${
                          isUnlocked
                            ? 'text-gray-900 dark:text-white'
                            : 'text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {lesson.title}
                      </h4>
                    </div>
                  </div>

                  {/* Phải: Nút hành động */}
                  <div>
                    {isUnlocked ? (
                      <Button
                        size="sm"
                        variant={isCompleted ? 'outline' : 'default'}
                        onClick={() => navigate(`/learn/${lesson.id}`)}
                        className="flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">
                          {isCompleted ? 'Học lại' : 'Bắt đầu'}
                        </span>
                      </Button>
                    ) : (
                      <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Khóa
                      </span>
                    )}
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
