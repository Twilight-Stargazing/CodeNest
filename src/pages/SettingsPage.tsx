import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Label } from '../components/ui';
import { Sun, Moon, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Track } from '../types/database';
import { useEffect } from 'react';

export function SettingsPage() {
  const { profile, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [language, setLanguage] = useState(profile?.learning_language ?? 'python');
  const [trackId, setTrackId] = useState(profile?.track_id ?? '');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [version, setVersion] = useState('CodeNest v1.0.0');

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.display_name ?? '');
    setLanguage(profile.learning_language ?? 'python');
    setTrackId(profile.track_id ?? '');
  }, [profile]);

  useEffect(() => {
    supabase
      .from('tracks')
      .select('id, name, description, icon, created_at')
      .then(({ data, error }) => {
        if (error) {
          setError('Không tải được danh sách hướng học.');
          return;
        }
        if (data) setTracks(data);
      });
  }, []);

  useEffect(() => {
    const api = (window as any).electronAPI;
    if (api?.getAppVersion) {
      api
        .getAppVersion()
        .then((v: string) => {
          if (v) setVersion(`CodeNest v${v}`);
        })
        .catch(() => {});
    }
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    setError('');
    setMessage('');

    const updates: Record<string, unknown> = {};
    if (displayName !== profile?.display_name) updates.display_name = displayName;
    if (language !== profile?.learning_language) updates.learning_language = language;
    if (trackId !== profile?.track_id) updates.track_id = trackId;

    if (Object.keys(updates).length > 0) {
      const { error } = await updateProfile(updates);
      if (error) {
        setError(error);
        setSaving(false);
        return;
      }
    }

    if (newPassword) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      setNewPassword('');
    }

    setMessage('Đã lưu thay đổi!');
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold dark:text-white">Cài đặt</h1>
      </div>

      {message && (
        <div className="p-3 text-sm text-green-600 bg-green-50 rounded-lg dark:bg-green-900/20 dark:text-green-400">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Giao diện */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Giao diện</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Button
              variant={theme === 'light' ? 'default' : 'outline'}
              onClick={() => setTheme('light')}
            >
              <Sun className="w-4 h-4" />
              Sáng
            </Button>
            <Button
              variant={theme === 'dark' ? 'default' : 'outline'}
              onClick={() => setTheme('dark')}
            >
              <Moon className="w-4 h-4" />
              Tối
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Hồ sơ */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Hồ sơ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="display-name">Tên hiển thị</Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Ngôn ngữ lập trình</Label>
            <div className="flex gap-3">
              <Button
                variant={language === 'python' ? 'default' : 'outline'}
                onClick={() => setLanguage('python')}
              >
                🐍 Python
              </Button>
              <Button
                variant={language === 'cpp' ? 'default' : 'outline'}
                onClick={() => setLanguage('cpp')}
              >
                ⚡ C++
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Hướng học</Label>
            <div className="grid grid-cols-2 gap-2">
              {tracks.map((track) => (
                <Button
                  key={track.id}
                  variant={trackId === track.id ? 'default' : 'outline'}
                  onClick={() => setTrackId(track.id)}
                  className="justify-start"
                >
                  {track.icon} {track.name}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mật khẩu */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Đổi mật khẩu</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">Mật khẩu mới</Label>
            <Input
              id="new-password"
              type="password"
              placeholder="Để trống nếu không muốn đổi"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSaveProfile} disabled={saving} className="w-full">
        <Save className="w-4 h-4" />
        {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
      </Button>

      {/* Phiên bản */}
      <p className="text-center text-sm text-gray-400 dark:text-gray-500">
        {version}
      </p>
    </div>
  );
}
