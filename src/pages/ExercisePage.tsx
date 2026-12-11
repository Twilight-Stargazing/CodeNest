import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, Button } from '../components/ui';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  Lightbulb,
  Star,
  Trophy,
} from 'lucide-react';
import type { Exercise } from '../types/database';

export function ExercisePage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState(false);

  useEffect(() => {
    async function loadExercises() {
      if (!lessonId) return;
      setLoading(true);
      setLoadError(false);

      try {
        // Tải bài tập xếp từ dễ đến khó (difficulty ASC, order_index ASC)
        const { data, error } = await supabase
          .from('exercises')
          .select('id, lesson_id, title, description, test_cases, hints, solution, difficulty, order_index, created_at')
          .eq('lesson_id', lessonId)
          .order('difficulty', { ascending: true })
          .order('order_index', { ascending: true });

        if (!error && data && data.length > 0) {
          setExercises(data);
        } else {
          setExercises([]);
          setLoadError(!!error);
        }

        // Tải trạng thái hoàn thành của user (chỉ lấy của chính user hiện tại)
        if (user) {
          const { data: doneRows, error: doneError } = await supabase
            .from('user_exercise_completions')
            .select('exercise_id')
            .eq('user_id', user.id);

          if (!doneError && doneRows) {
            const map: Record<string, boolean> = {};
            for (const row of doneRows) {
              map[row.exercise_id] = true;
            }
            setCompletedMap(map);
          }
        }
      } catch {
        setExercises([]);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }

    loadExercises();
  }, [lessonId, user?.id]);

  const handleRevealNextHint = (exId: string, maxHints: number) => {
    setRevealedHints((prev) => {
      const current = prev[exId] || 0;
      if (current < maxHints) {
        return { ...prev, [exId]: current + 1 };
      }
      return prev;
    });
  };

  const handleToggleSolution = (exId: string) => {
    setRevealedSolutions((prev) => ({
      ...prev,
      [exId]: !prev[exId],
    }));
  };

  const handleMarkDone = async (ex: Exercise) => {
    try {
      const { data, error } = await supabase.rpc('mark_exercise_completed', {
        p_exercise_id: ex.id,
      });

      if (!error && data && data.success !== false) {
        setCompletedMap((prev) => ({ ...prev, [ex.id]: true }));

        if (data.xp_earned > 0) {
          setActionError(false);
          setActionMessage(`Tuyệt vời! Bạn nhận được +${data.xp_earned} XP hoàn thành bài tập!`);
          await refreshProfile();
        } else {
          setActionError(false);
          setActionMessage('Bạn đã hoàn thành bài tập này trước đó.');
        }
      } else {
        setActionError(true);
        setActionMessage('Không lưu được kết quả (lỗi kết nối). Bài tập chưa được đánh dấu hoàn thành.');
      }

      setTimeout(() => setActionMessage(null), 4000);
    } catch {
      setActionError(true);
      setActionMessage('Không lưu được kết quả (lỗi kết nối). Bài tập chưa được đánh dấu hoàn thành.');
      setTimeout(() => setActionMessage(null), 4000);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-gray-500">
        Đang tải danh sách bài tập...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-red-600 dark:text-red-400">
          Không tải được danh sách bài tập. Vui lòng kiểm tra kết nối và thử lại sau.
        </p>
        <Button onClick={() => navigate(`/learn/${lessonId}`)}>Quay lại bài học</Button>
      </div>
    );
  }

  if (exercises.length === 0) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-gray-500">Bài học này chưa có bài tập thực hành.</p>
        <Button onClick={() => navigate(`/learn/${lessonId}`)}>Quay lại bài học</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-700 pb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/learn/${lessonId}`)}
          className="flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về bài học</span>
        </Button>

        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <Code2 className="w-4 h-4 text-blue-500" />
          <span>Bài tập thực hành ({exercises.length} bài)</span>
        </div>
      </div>

      {actionMessage && (
        <div
          className={`p-4 rounded-xl text-sm font-medium flex items-center gap-2 border shadow-sm animate-fade-in ${
            actionError
              ? 'bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
              : 'bg-green-50 dark:bg-green-950/40 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800'
          }`}
        >
          {actionError ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          ) : (
            <Trophy className="w-5 h-5 text-green-600 shrink-0" />
          )}
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Danh sách bài tập xếp từ dễ đến khó */}
      <div className="space-y-6">
        {exercises.map((ex, exIndex) => {
          const isDone = completedMap[ex.id] || false;
          const currentHintCount = revealedHints[ex.id] || 0;
          const isSolutionOpen = revealedSolutions[ex.id] || false;
          const hintsList = ex.hints || [];

          return (
            <Card
              key={ex.id}
              className={`border-2 transition-all shadow-sm ${
                isDone
                  ? 'border-green-200 dark:border-green-900/40 bg-white dark:bg-gray-800'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
              }`}
            >
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 font-bold">
                      Bài {exIndex + 1}
                    </span>
                    <span className="inline-flex items-center text-xs text-amber-500 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 rounded-full">
                      {Array.from({ length: ex.difficulty }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="ml-1 font-medium">
                        {ex.difficulty === 1 ? 'Dễ' : ex.difficulty === 2 ? 'Trung bình' : 'Khó'}
                      </span>
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                        Đã làm xong
                      </span>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant={isDone ? 'outline' : 'default'}
                    onClick={() => handleMarkDone(ex)}
                    className="self-start sm:self-auto flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isDone ? 'Làm lại bài này' : 'Tôi đã làm xong'}</span>
                  </Button>
                </div>

                <CardTitle className="text-xl mt-2 font-bold dark:text-white">
                  {ex.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-5">
                {/* Đề bài */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-bold text-gray-500 dark:text-gray-400 mb-1.5">
                    Mô tả bài toán
                  </h4>
                  <p className="text-sm sm:text-base text-gray-800 dark:text-gray-200 leading-relaxed bg-gray-50 dark:bg-gray-900/40 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                    {ex.description}
                  </p>
                </div>

                {/* Bảng test cases (Ví dụ mẫu, trường hợp biên và đặc biệt) */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider font-bold text-gray-500 dark:text-gray-400 mb-2">
                    Bảng kiểm thử (Test Cases)
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-100 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300 font-semibold text-xs uppercase">
                        <tr>
                          <th className="p-3">Loại kiểm thử</th>
                          <th className="p-3">Đầu vào (Input)</th>
                          <th className="p-3">Đầu ra mong đợi (Output)</th>
                          <th className="p-3">Ghi chú</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {ex.test_cases.map((tc, tcIdx) => (
                          <tr
                            key={tcIdx}
                            className={
                              tc.is_sample
                                ? 'bg-blue-50/40 dark:bg-blue-950/20'
                                : 'bg-white dark:bg-gray-800'
                            }
                          >
                            <td className="p-3 font-medium">
                              {tc.is_sample ? (
                                <span className="inline-block px-2 py-0.5 rounded text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                                  Ví dụ mẫu
                                </span>
                              ) : (
                                <span className="inline-block px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                  Biên / Đặc biệt
                                </span>
                              )}
                            </td>
                            <td className="p-3 font-mono text-xs bg-gray-50/50 dark:bg-gray-900/50">
                              {tc.input}
                            </td>
                            <td className="p-3 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                              {tc.expected_output}
                            </td>
                            <td className="p-3 text-xs text-gray-500 dark:text-gray-400">
                              {tc.note || (tc.is_sample ? 'Dùng để test thử mẫu' : 'Trường hợp kiểm tra kỹ lưỡng')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Gợi ý mở dần */}
                {hintsList.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs uppercase tracking-wider font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        <span>Gợi ý mở dần ({currentHintCount}/{hintsList.length})</span>
                      </h4>

                      {currentHintCount < hintsList.length && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevealNextHint(ex.id, hintsList.length)}
                          className="text-xs text-amber-600 hover:text-amber-700 dark:text-amber-400"
                        >
                          Mở gợi ý {currentHintCount + 1}
                        </Button>
                      )}
                    </div>

                    {currentHintCount > 0 && (
                      <div className="space-y-2">
                        {hintsList.slice(0, currentHintCount).map((hint, hIdx) => (
                          <div
                            key={hIdx}
                            className="p-3 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs sm:text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2"
                          >
                            <span className="font-bold shrink-0">Gợi ý {hIdx + 1}:</span>
                            <span>{hint}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Lời giải ẩn (Bấm mới xem) */}
                {ex.solution && (
                  <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                    <button
                      type="button"
                      onClick={() => handleToggleSolution(ex.id)}
                      className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors"
                    >
                      {isSolutionOpen ? (
                        <>
                          <EyeOff className="w-4 h-4" />
                          <span>Ẩn lời giải mẫu</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-4 h-4" />
                          <span>Xem lời giải mẫu (Bấm để xem)</span>
                        </>
                      )}
                    </button>

                    {isSolutionOpen && (
                      <div className="mt-3 p-4 rounded-xl bg-[#282c34] text-gray-100 border border-gray-700 shadow-inner font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto">
                        <pre>
                          <code>{ex.solution}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
