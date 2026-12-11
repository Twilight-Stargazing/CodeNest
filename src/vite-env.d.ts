/// <reference types="vite/client" />

interface Window {
  electronAPI?: {
    getAppVersion: () => Promise<string>;
    checkForUpdates: () => Promise<{ checking: boolean }>;
    startUpdate: () => Promise<{ success: boolean }>;
    startGoogleAuth: () => Promise<{ access_token?: string | null; refresh_token?: string | null; code?: string | null } | null>;
    openExternal: (url: string) => Promise<void>;
    onUpdateAvailable: (callback: (info: any) => void) => void;
    onUpdateProgress: (callback: (progress: { percent: number; downloadedBytes: number; totalBytes: number }) => void) => void;
    onUpdateError: (callback: (err: string) => void) => void;
  };
}
