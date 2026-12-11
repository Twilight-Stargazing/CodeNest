import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui';
import type { Track } from '../../types/database';
import { ArrowRight, Code2, Sparkles } from 'lucide-react';

const LANGUAGES = [
  { id: 'python', name: 'Python', icon: '🐍', desc: 'Dễ học, đa năng' },
  { id: 'cpp', name: 'C++', icon: '⚡', desc: 'Hiệu năng cao, thi đấu' },
];

export function OnboardingFlow() {
  const { updateProfile, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [selectedLang, setSelectedLang] = useState('');
  const [selectedTrack, setSelectedTrack] = useState('');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [tracksError, setTracksError] = useState('');
  const [reloadTracks, setReloadTracks] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setTracksError('');
    supabase
      .from('tracks')
      .select('id, name, description, icon, created_at')
      .then(({ data, error }) => {
        if (error) setTracksError('Không thể tải danh sách lộ trình. Vui lòng thử lại.');
        else setTracks(data ?? []);
      });
  }, [reloadTracks]);

  const handleFinish = async () => {
    if (!selectedLang || !selectedTrack) return;
    setLoading(true);
    setError('');
    const { error } = await updateProfile({
      learning_language: selectedLang,
      track_id: selectedTrack,
      onboarding_done: true,
    });
    if (error) {
      setError(error);
    } else {
      await refreshProfile();
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-900 dark:to-gray-800">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2">
            <Sparkles className="w-12 h-12 text-blue-500" />
          </div>
          <CardTitle className="text-2xl">
            {step === 0
              ? 'Chọn ngôn ngữ lập trình'
              : 'Chọn hướng bạn muốn học'}
          </CardTitle>
          <CardDescription>
            {step === 0
              ? 'Bạn muốn bắt đầu với ngôn ngữ nào?'
              : 'Bạn quan tâm đến lĩnh vực nào?'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          {step === 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => setSelectedLang(lang.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedLang === lang.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                    }`}
                  >
                    <div className="text-3xl mb-2">{lang.icon}</div>
                    <div className="font-semibold dark:text-white">
                      {lang.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {lang.desc}
                    </div>
                  </button>
                ))}
              </div>
              <Button
                className="w-full"
                disabled={!selectedLang}
                onClick={() => setStep(1)}
              >
                Tiếp tục
                <ArrowRight className="w-4 h-4" />
              </Button>
            </>
          )}

          {step === 1 && (
            <>
              {tracks.length === 0 ? (
                <div className="text-center space-y-3 py-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {tracksError || 'Chưa có lộ trình nào.'}
                  </p>
                  <Button variant="outline" onClick={() => setReloadTracks((n) => n + 1)}>
                    Thử lại
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tracks.map((track) => (
                    <button
                      key={track.id}
                      onClick={() => setSelectedTrack(track.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        selectedTrack === track.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                          : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                      }`}
                    >
                      <div className="text-3xl mb-2">{track.icon}</div>
                      <div className="font-semibold dark:text-white">
                        {track.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {track.description}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep(0)}
                >
                  Quay lại
                </Button>
                <Button
                  className="flex-1"
                  disabled={!selectedTrack || loading}
                  onClick={handleFinish}
                >
                  <Code2 className="w-4 h-4" />
                  {loading ? 'Đang lưu...' : 'Bắt đầu học'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
