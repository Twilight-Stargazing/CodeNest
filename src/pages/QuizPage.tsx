import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useLearn } from '../contexts/LearnContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, Button } from '../components/ui';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Trophy,
  ChevronRight,
  ChevronLeft,
  Star,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import type { QuizQuestionClient, QuizSubmitResult } from '../types/database';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export function QuizPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { refreshProfile, profile } = useAuth();
  const { loadPath } = useLearn();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<QuizQuestionClient[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  // Tải danh sách câu hỏi an toàn (không có đáp án đúng)
  useEffect(() => {
    async function loadQuiz() {
      if (!lessonId) return;
      setLoading(true);
      setLoadError(false);

      try {
        const { data, error } = await supabase.rpc(
          'get_quiz_questions_for_lesson',
          { p_lesson_id: lessonId }
        );

        if (!error && data && data.length > 0) {
          setQuestions(data);
        } else {
          setQuestions([]);
          setLoadError(!!error);
        }
      } catch {
        setQuestions([]);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    }

    loadQuiz();
  }, [lessonId]);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (result) return; // Đã nộp bài thì không sửa
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const doSubmit = async () => {
    if (!lessonId || questions.length === 0) return;

    setSubmitting(true);
    setSaveError(null);

    const payload = questions.map((q) => ({
      question_id: q.id,
      selected_index: selectedAnswers[q.id] ?? -1,
    }));

    try {
      const { data, error } = await supabase.rpc('submit_quiz_answers', {
        p_lesson_id: lessonId,
        p_answers: payload,
      });

      if (!error && data) {
        setResult(data as QuizSubmitResult);
        await refreshProfile();
        const lang = profile?.learning_language === 'cpp' ? 'cpp' : 'python';
        await loadPath(lang, true);
      } else {
        // Không lưu được lên server: chỉ báo lỗi, không tính XP/khoá bài
        setSaveError('Không lưu được kết quả (lỗi kết nối). Điểm/XP chưa được ghi.');
      }
    } catch {
      setSaveError('Không lưu được kết quả (lỗi kết nối). Điểm/XP chưa được ghi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (!lessonId || questions.length === 0) return;

    // Kiểm tra các câu chưa chọn
    const answeredCount = Object.keys(selectedAnswers).length;
    if (answeredCount < questions.length) {
      setShowSubmitConfirm(true);
      return;
    }

    void doSubmit();
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setResult(null);
    setSaveError(null);
    setShowSubmitConfirm(false);
    setCurrentIndex(0);
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-gray-500">
        Đang chuẩn bị câu hỏi trắc nghiệm...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-red-600 dark:text-red-400">
          Không tải được câu hỏi trắc nghiệm. Vui lòng kiểm tra kết nối và thử lại sau.
        </p>
        <Button onClick={() => navigate(`/learn/${lessonId}`)}>Quay lại bài học</Button>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-gray-500">Bài học này chưa có câu hỏi trắc nghiệm.</p>
        <Button onClick={() => navigate(`/learn/${lessonId}`)}>Quay lại bài học</Button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Header thanh điều hướng */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/learn/${lessonId}`)}
          className="flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về bài học</span>
        </Button>

        <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Trắc nghiệm: Câu {currentIndex + 1} / {questions.length}
        </div>
      </div>

      {/* Stepper danh sách câu hỏi */}
      <div className="flex items-center justify-center gap-2 flex-wrap">
        {questions.map((q, idx) => {
          const isAnswered = selectedAnswers[q.id] !== undefined;
          const isCurrent = idx === currentIndex;
          const reviewItem = result?.results.find((r) => r.question_id === q.id);

          let colorClass = 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
          if (result && reviewItem) {
            colorClass = reviewItem.is_correct
              ? 'bg-green-500 text-white'
              : 'bg-red-500 text-white';
          } else if (isAnswered) {
            colorClass = 'bg-blue-600 text-white';
          }

          return (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`w-9 h-9 rounded-xl font-semibold text-xs transition-all flex items-center justify-center ${colorClass} ${
                isCurrent ? 'ring-2 ring-offset-2 ring-blue-500 scale-105' : ''
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Cảnh báo khi không lưu được kết quả lên server */}
      {saveError && !result && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-sm font-medium flex items-start gap-2 border border-amber-200 dark:border-amber-800">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Xác nhận nộp bài khi còn câu chưa trả lời */}
      {showSubmitConfirm && !result && (
        <div className="p-4 rounded-xl bg-white dark:bg-gray-800 border-2 border-blue-200 dark:border-blue-900/60 shadow-sm space-y-3">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Bạn mới trả lời {Object.keys(selectedAnswers).length}/{questions.length} câu. Bạn có chắc muốn nộp bài?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowSubmitConfirm(false)}>
              Hủy
            </Button>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={() => {
                setShowSubmitConfirm(false);
                void doSubmit();
              }}
            >
              Nộp bài
            </Button>
          </div>
        </div>
      )}

      {/* Kết quả sau khi nộp bài */}
      {result && (
        <Card
          className={`border-2 ${
            result.passed
              ? 'border-green-300 bg-green-50/60 dark:bg-green-950/20'
              : 'border-red-300 bg-red-50/60 dark:bg-red-950/20'
          }`}
        >
          <CardContent className="pt-6 text-center space-y-3">
            <div className="inline-flex p-3 rounded-full bg-white dark:bg-gray-800 shadow-sm mx-auto">
              {result.passed ? (
                <Sparkles className="w-10 h-10 text-green-500" />
              ) : (
                <AlertCircle className="w-10 h-10 text-red-500" />
              )}
            </div>

            <h2 className="text-2xl font-bold dark:text-white">
              {result.passed ? 'Chúc mừng! Bạn đã qua bài!' : 'Chưa đạt yêu cầu!'}
            </h2>

            <p className="text-gray-600 dark:text-gray-300 text-sm max-w-md mx-auto">
              {result.passed
                ? `Bạn đã đạt ${result.score_percent}% (${result.correct_count}/${result.total_questions} câu đúng). Bài học tiếp theo đã được mở khóa!`
                : `Bạn đạt ${result.score_percent}% (${result.correct_count}/${result.total_questions} câu đúng). Cần từ 70% trở lên để qua bài. Bạn có thể làm lại ngay!`}
            </p>

            {/* Thông báo XP */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 font-bold text-sm">
                <Trophy className="w-4 h-4 text-yellow-600" />
                {result.xp_earned > 0
                  ? `+${result.xp_earned} XP chênh lệch!`
                  : `+0 XP (kỷ lục cũ cao hơn)`}
              </span>
              <span className="text-xs text-gray-500">
                Độ khó đạt: {result.attempt_xp} XP
              </span>
            </div>

            <div className="flex justify-center gap-3 pt-3">
              <Button variant="outline" onClick={handleRetry} className="flex items-center gap-1.5">
                <RotateCcw className="w-4 h-4" />
                Làm lại
              </Button>
              <Button onClick={() => navigate('/learn')} className="flex items-center gap-1.5">
                <span>Về Lộ trình</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Thẻ hiển thị câu hỏi hiện tại */}
      <Card className="border-gray-200 dark:border-gray-700 shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
              Câu hỏi {currentIndex + 1}
            </span>
            <span className="inline-flex items-center text-xs text-amber-500">
              {Array.from({ length: currentQ.difficulty }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-1 text-gray-500">
                ({currentQ.difficulty} XP)
              </span>
            </span>
          </div>
          <CardTitle className="text-lg leading-snug">
            {currentQ.question}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Đoạn mã dự đoán kết quả (nếu có) */}
          {currentQ.code_snippet && (
            <div className="rounded-xl overflow-hidden bg-[#282c34] text-gray-100 p-4 font-mono text-sm leading-relaxed border border-gray-700 shadow-inner">
              <pre>
                <code>{currentQ.code_snippet}</code>
              </pre>
            </div>
          )}

          {/* Danh sách 4 phương án lựa chọn */}
          <div className="space-y-2.5" role="radiogroup" aria-label={`Đáp án câu ${currentIndex + 1}`}>
            {currentQ.options.map((opt, optIdx) => {
              const isSelected = selectedAnswers[currentQ.id] === optIdx;
              const reviewItem = result?.results.find((r) => r.question_id === currentQ.id);

              let optionStyle =
                'border-gray-200 hover:border-blue-400 dark:border-gray-700 dark:hover:border-blue-500 bg-white dark:bg-gray-800';
              let badgeStyle =
                'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';

              if (result && reviewItem) {
                // Sau khi nộp bài: tô xanh đáp án đúng, tô đỏ đáp án sai đã chọn
                if (optIdx === reviewItem.correct_index) {
                  optionStyle =
                    'border-green-500 bg-green-50 dark:bg-green-950/40 text-green-900 dark:text-green-100 font-semibold';
                  badgeStyle = 'bg-green-600 text-white';
                } else if (isSelected && !reviewItem.is_correct) {
                  optionStyle =
                    'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-100 line-through';
                  badgeStyle = 'bg-red-600 text-white';
                }
              } else if (isSelected) {
                optionStyle =
                  'border-blue-600 bg-blue-50/80 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100 font-medium ring-1 ring-blue-500';
                badgeStyle = 'bg-blue-600 text-white';
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={!!result}
                  onClick={() => handleSelectOption(currentQ.id, optIdx)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all flex items-center gap-3.5 ${optionStyle}`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm ${badgeStyle}`}
                  >
                    {OPTION_LABELS[optIdx]}
                  </span>
                  <span className="flex-1 text-sm sm:text-base leading-snug">
                    {opt}
                  </span>
                  {result && reviewItem && optIdx === reviewItem.correct_index && (
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                  )}
                  {result && reviewItem && isSelected && !reviewItem.is_correct && (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Giải thích câu hỏi sau khi nộp */}
          {result && (
            <div className="mt-4 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-blue-300 uppercase tracking-wide mb-1">
                <HelpCircle className="w-4 h-4" />
                <span>Giải thích đáp án</span>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {result.results.find((r) => r.question_id === currentQ.id)?.explanation}
              </p>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            className="flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </Button>

          {!result ? (
            isLastQuestion ? (
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Đang chấm điểm...' : 'Nộp bài'}</span>
              </Button>
            ) : (
              <Button
                onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                className="flex items-center gap-1"
              >
                <span>Câu tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            )
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIndex === questions.length - 1}
              className="flex items-center gap-1"
            >
              <span>Xem câu tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
