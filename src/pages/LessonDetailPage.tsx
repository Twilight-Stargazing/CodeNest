import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { MarkdownRenderer } from '../components/learn/MarkdownRenderer';
import { Card, CardContent, Button } from '../components/ui';
import { ArrowLeft, CheckCircle2, HelpCircle, Code2, Star } from 'lucide-react';
import type { Lesson } from '../types/database';

export function LessonDetailPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState<Partial<Lesson> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function fetchLesson() {
      if (!lessonId) return;
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase
          .from('lessons')
          .select('id, path_id, title, difficulty, order_index, content_md, created_at')
          .eq('id', lessonId)
          .single();

        if (error) throw error;
        setLesson(data);
      } catch {
        setLesson(null);
        setError('Không thể tải nội dung bài học. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    }

    fetchLesson();
  }, [lessonId, reloadKey]);

  if (loading) {
    return (
      <div className="py-12 text-center text-gray-500">
        Đang tải nội dung bài học...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-red-500">{error}</p>
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)}>
            Thử lại
          </Button>
          <Button onClick={() => navigate('/learn')}>Quay lại Lộ trình</Button>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-gray-500">Không tìm thấy bài học này.</p>
        <Button onClick={() => navigate('/learn')}>Quay lại Lộ trình</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Thanh điều hướng bài học */}
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-700 pb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/learn')}
          className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Lộ trình</span>
        </Button>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 font-medium">
            Bài {lesson.order_index}
          </span>
          <span className="inline-flex items-center text-xs text-amber-500 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 rounded-full">
            {Array.from({ length: lesson.difficulty || 1 }).map((_, i) => (
              <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
            ))}
            <span className="ml-1 font-medium">
              {lesson.difficulty === 1
                ? 'Cơ bản'
                : lesson.difficulty === 2
                ? 'Trung bình'
                : 'Nâng cao'}
            </span>
          </span>
        </div>
      </div>

      {/* Nội dung Markdown bài học */}
      <Card className="border-none shadow-sm dark:bg-gray-800">
        <CardContent className="p-6 sm:p-8">
          <MarkdownRenderer content={lesson.content_md || ''} />
        </CardContent>
      </Card>

      {/* Thanh tác vụ bài học */}
      <Card className="sticky bottom-4 z-40 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md shadow-lg border-blue-100 dark:border-blue-900/40">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>Đã nắm vững lý thuyết? Hãy thử sức làm bài kiểm tra!</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => navigate(`/exercise/${lesson.id}`)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5"
            >
              <Code2 className="w-4 h-4" />
              <span>Bài tập</span>
            </Button>

            <Button
              onClick={() => navigate(`/quiz/${lesson.id}`)}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Làm trắc nghiệm</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
