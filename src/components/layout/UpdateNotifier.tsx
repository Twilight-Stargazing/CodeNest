import { useEffect, useState } from 'react';
import { Button } from '../ui';
import { Sparkles, Download, AlertCircle, X } from 'lucide-react';

interface UpdateInfo {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseNotes: string;
  downloadUrl: string;
  sha256: string | null;
}

export function UpdateNotifier() {
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!window.electronAPI) return;

    window.electronAPI.onUpdateAvailable((info: UpdateInfo) => {
      setUpdateInfo(info);
      setDismissed(false);
    });

    window.electronAPI.onUpdateProgress((p) => {
      setProgress(p.percent);
    });

    window.electronAPI.onUpdateError((err: string) => {
      setErrorMessage(err);
      setIsUpdating(false);
    });
  }, []);

  if (!updateInfo || dismissed) return null;

  const handleStartUpdate = async () => {
    setIsUpdating(true);
    setErrorMessage(null);
    try {
      await window.electronAPI?.startUpdate();
    } catch (err: any) {
      setErrorMessage(err.message || 'Lỗi khi cập nhật!');
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-6 z-50 max-w-sm w-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border-2 border-blue-500 p-4 animate-slide-up">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-gray-900 dark:text-white">
              Bản cập nhật v{updateInfo.latestVersion}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {updateInfo.releaseNotes || 'Có phiên bản mới với nhiều cải tiến.'}
            </p>
          </div>
        </div>

        {!isUpdating && (
          <button
            onClick={() => setDismissed(true)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="mt-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="truncate">{errorMessage}</span>
        </div>
      )}

      {isUpdating ? (
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-xs font-semibold text-gray-700 dark:text-gray-300">
            <span>Đang tải bộ cài đặt & xác thực SHA-256...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <Button
            size="sm"
            onClick={handleStartUpdate}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Cập nhật ngay</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDismissed(true)}
            className="text-xs text-gray-500"
          >
            Để sau
          </Button>
        </div>
      )}
    </div>
  );
}
