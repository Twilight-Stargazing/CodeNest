// Cầu nối tương thích Electron: tái tạo window.electronAPI trên nền Tauri,
// để mã React hiện tại chạy không đổi.
(function () {
  const { invoke } = window.__TAURI__.core;
  const { listen } = window.__TAURI__.event;

  window.electronAPI = {
    getAppVersion: () => invoke('get_app_version'),
    checkForUpdates: () => invoke('check_for_updates'),
    startUpdate: () => invoke('start_update'),
    startGoogleAuth: () => invoke('start_google_auth'),
    openExternal: (url) => invoke('open_external', { url }),
    onUpdateAvailable: (cb) => {
      listen('update-available', (e) => cb(e.payload));
    },
    onUpdateProgress: (cb) => {
      listen('update-progress', (e) => cb(e.payload));
    },
    onUpdateError: (cb) => {
      listen('update-error', (e) => cb(e.payload));
    },
  };

  // F12 mở/đóng DevTools (giống Electron cũ).
  window.addEventListener('keydown', (e) => {
    if (e.key === 'F12') {
      e.preventDefault();
      invoke('toggle_devtools');
    }
  });
})();
