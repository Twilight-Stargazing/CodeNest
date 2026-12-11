use std::io::Write;
use std::process::Command;
use std::sync::Mutex;
use std::time::Duration;

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use tauri::{AppHandle, Emitter, Manager, State};

const SUPABASE_URL: &str = "https://wvstsqjgtntilevagbfh.supabase.co";
const AUTH_PORT: u16 = 54321;
const DEFAULT_UPDATE_URL: &str =
    "https://raw.githubusercontent.com/Twilight-Stargazing/CodeNest/main/release/latest.json";

#[derive(Default)]
struct AppState {
    pending: Mutex<Option<UpdateInfo>>,
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct UpdateInfo {
    has_update: bool,
    current_version: String,
    latest_version: String,
    release_notes: String,
    download_url: String,
    sha256: Option<String>,
}

#[derive(Clone, Serialize)]
struct GoogleAuthResult {
    access_token: Option<String>,
    refresh_token: Option<String>,
    code: Option<String>,
    error: Option<String>,
    error_description: Option<String>,
}

#[derive(Deserialize)]
struct RemoteManifest {
    version: String,
    #[serde(default, rename = "releaseNotes")]
    release_notes: String,
    #[serde(rename = "downloadUrl")]
    download_url: String,
    #[serde(default)]
    sha256: Option<String>,
}

fn compare_versions(a: &str, b: &str) -> i32 {
    let parse = |v: &str| -> Vec<u64> {
        v.trim_start_matches('v')
            .split('.')
            .map(|p| p.parse::<u64>().unwrap_or(0))
            .collect()
    };
    let (pa, pb) = (parse(a), parse(b));
    for i in 0..pa.len().max(pb.len()) {
        let (x, y) = (*pa.get(i).unwrap_or(&0), *pb.get(i).unwrap_or(&0));
        if x > y {
            return 1;
        }
        if x < y {
            return -1;
        }
    }
    0
}

#[tauri::command]
fn get_app_version(app: AppHandle) -> String {
    app.package_info().version.to_string()
}

#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    if url.starts_with("https://") || url.starts_with("http://") {
        open::that(url).map_err(|e| e.to_string())
    } else {
        Err("URL không hợp lệ".into())
    }
}

#[tauri::command]
async fn check_for_updates(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<serde_json::Value, String> {
    let current = app.package_info().version.to_string();
    let url = std::env::var("CODENEST_UPDATE_URL").unwrap_or_else(|_| DEFAULT_UPDATE_URL.to_string());

    let raw = http_get_string(&url)?;
    let manifest: RemoteManifest =
        serde_json::from_str(&raw).map_err(|e| format!("Dữ liệu JSON cập nhật không hợp lệ: {e}"))?;

    let has_update = compare_versions(&manifest.version, &current) > 0;
    let info = UpdateInfo {
        has_update,
        current_version: current,
        latest_version: manifest.version,
        release_notes: manifest.release_notes,
        download_url: manifest.download_url,
        sha256: manifest.sha256.map(|s| s.to_lowercase().trim().to_string()),
    };
    if has_update {
        *state.pending.lock().unwrap() = Some(info.clone());
        let _ = app.emit("update-available", &info);
    }
    Ok(serde_json::json!({ "checking": true }))
}

#[tauri::command]
async fn start_update(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<serde_json::Value, String> {
    let info = { state.pending.lock().unwrap().clone() }.ok_or("Chưa có thông tin bản cập nhật!")?;
    let tmp = std::env::temp_dir().join(format!("CodeNest-Setup-{}.exe", info.latest_version));
    let tmp_str = tmp.to_string_lossy().to_string();

    if let Err(e) = download_to(&info.download_url, &tmp_str, &app) {
        let _ = app.emit("update-error", e.clone());
        return Err(e);
    }

    if let Some(expected) = &info.sha256 {
        let actual = sha256_file(&tmp_str)?;
        if &actual != expected {
            let _ = std::fs::remove_file(&tmp_str);
            let msg = format!(
                "Kiểm tra bảo mật thất bại! SHA-256 không khớp.\nMong đợi: {expected}\nThực tế: {actual}"
            );
            let _ = app.emit("update-error", msg.clone());
            return Err(msg);
        }
    }

    Command::new(&tmp_str)
        .args(["/SILENT", "/NORESTART", "/CLOSEAPPLICATIONS"])
        .spawn()
        .map_err(|e| e.to_string())?;

    let handle = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(500));
        handle.exit(0);
    });

    Ok(serde_json::json!({ "success": true }))
}

#[tauri::command]
async fn start_google_auth() -> Result<GoogleAuthResult, String> {
    let redirect = format!("http://localhost:{AUTH_PORT}/callback");
    let oauth_url = format!(
        "{SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to={}",
        urlencoding(&redirect)
    );

    let server = tiny_http::Server::http(("127.0.0.1", AUTH_PORT))
        .map_err(|e| format!("Không mở được cổng {AUTH_PORT}: {e}"))?;

    let _ = open::that(&oauth_url);

    let (tx, rx) = std::sync::mpsc::channel::<Result<GoogleAuthResult, String>>();
    std::thread::spawn(move || {
        use std::time::Instant;
        let start = Instant::now();
        loop {
            if start.elapsed() > Duration::from_secs(120) {
                let _ = tx.send(Err("Quá thời gian chờ đăng nhập (2 phút).".into()));
                return;
            }
            match server.recv_timeout(Duration::from_millis(500)) {
                Ok(Some(req)) => {
                    let url = req.url().to_string();
                    if url.starts_with("/callback") {
                        let _ = req.respond(html_response(CALLBACK_HTML, 200));
                    } else if url.starts_with("/finish") {
                        let _ = req.respond(
                            tiny_http::Response::from_string("ok")
                                .with_header(header("Access-Control-Allow-Origin", "*")),
                        );
                        let q = url.splitn(2, '?').nth(1).unwrap_or("");
                        let get = |key: &str| -> Option<String> {
                            q.split('&').find_map(|pair| {
                                let mut it = pair.splitn(2, '=');
                                let k = it.next()?;
                                if k == key {
                                    Some(percent_decode(it.next().unwrap_or("")))
                                } else {
                                    None
                                }
                            })
                        };
                        let _ = tx.send(Ok(GoogleAuthResult {
                            access_token: get("access_token"),
                            refresh_token: get("refresh_token"),
                            code: get("code"),
                            error: get("error"),
                            error_description: get("error_description"),
                        }));
                        return;
                    } else {
                        let _ = req.respond(tiny_http::Response::empty(404));
                    }
                }
                Ok(None) => {}
                Err(e) => {
                    let _ = tx.send(Err(e.to_string()));
                    return;
                }
            }
        }
    });

    rx.recv().map_err(|e| e.to_string())?
}

fn header(k: &str, v: &str) -> tiny_http::Header {
    tiny_http::Header::from_bytes(k.as_bytes(), v.as_bytes()).unwrap()
}

fn html_response(body: &str, status: u16) -> tiny_http::Response<std::io::Cursor<Vec<u8>>> {
    tiny_http::Response::from_string(body)
        .with_status_code(status)
        .with_header(header("Content-Type", "text/html; charset=utf-8"))
}

const CALLBACK_HTML: &str = r#"<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>CodeNest - Đăng nhập Google</title>
<style>body{font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#0f172a;color:#fff}.box{background:#1e293b;padding:32px 40px;border-radius:16px;text-align:center}h2{color:#38bdf8;margin:0 0 8px}p{color:#94a3b8;font-size:14px;margin:0}</style>
</head><body><div class="box"><h2>🎉 Đăng nhập thành công!</h2><p>Đang quay trở lại ứng dụng CodeNest...</p></div>
<script>const p=new URLSearchParams(window.location.hash.slice(1)||window.location.search.slice(1));fetch('/finish?'+p.toString()).finally(()=>setTimeout(()=>window.close(),600));</script>
</body></html>"#;

fn percent_decode(s: &str) -> String {
    let bytes = s.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let Ok(b) = u8::from_str_radix(&s[i + 1..i + 3], 16) {
                out.push(b);
                i += 3;
                continue;
            }
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn urlencoding(s: &str) -> String {
    let mut out = String::new();
    for b in s.bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(b as char)
            }
            _ => out.push_str(&format!("%{b:02X}")),
        }
    }
    out
}

fn http_get(url: &str) -> Result<Vec<u8>, String> {
    let resp = ureq::get(url)
        .timeout(Duration::from_secs(60))
        .call()
        .map_err(|e| e.to_string())?;
    let mut buf = Vec::new();
    resp.into_reader()
        .read_to_end(&mut buf)
        .map_err(|e| e.to_string())?;
    Ok(buf)
}

fn http_get_string(url: &str) -> Result<String, String> {
    String::from_utf8(http_get(url)?).map_err(|e| e.to_string())
}

fn download_to(url: &str, dest: &str, app: &AppHandle) -> Result<(), String> {
    let body = http_get(url)?;
    let total = body.len() as u64;
    let mut file = std::fs::File::create(dest).map_err(|e| e.to_string())?;
    file.write_all(&body).map_err(|e| e.to_string())?;
    let _ = app.emit(
        "update-progress",
        serde_json::json!({ "percent": 100, "downloadedBytes": total, "totalBytes": total }),
    );
    Ok(())
}

fn sha256_file(path: &str) -> Result<String, String> {
    let data = std::fs::read(path).map_err(|e| e.to_string())?;
    let mut hasher = Sha256::new();
    hasher.update(&data);
    Ok(format!("{:x}", hasher.finalize()))
}

// Electron cũ mở DevTools bằng F12; giữ nguyên hành vi đó.
#[tauri::command]
fn toggle_devtools(app: AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        if win.is_devtools_open() {
            win.close_devtools();
        } else {
            win.open_devtools();
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let bridge = include_str!("../bridge.js");

    tauri::Builder::default()
        // Single-instance: mở lần 2 thì focus cửa sổ đang chạy (giống Electron cũ).
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            if let Some(win) = app.get_webview_window("main") {
                let _ = win.unminimize();
                let _ = win.set_focus();
            }
        }))
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            get_app_version,
            open_external,
            check_for_updates,
            start_update,
            start_google_auth,
            toggle_devtools
        ])
        .setup(move |app| {
            let win = tauri::WebviewWindowBuilder::new(
                app,
                "main",
                tauri::WebviewUrl::default(),
            )
            .title(format!("CodeNest - v{}", app.package_info().version))
            .inner_size(1200.0, 800.0)
            .min_inner_size(800.0, 600.0)
            .background_color(tauri::window::Color(15, 23, 42, 255))
            .initialization_script(bridge)
            .build()?;
            let _ = win.show();
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn version_compare_orders_correctly() {
        assert_eq!(compare_versions("1.0.1", "1.0.0"), 1);
        assert_eq!(compare_versions("1.0.0", "1.0.0"), 0);
        assert_eq!(compare_versions("0.9.9", "1.0.0"), -1);
        assert_eq!(compare_versions("v1.2", "1.2.0"), 0);
    }

    #[test]
    fn percent_decode_handles_escapes() {
        assert_eq!(percent_decode("a%20b"), "a b");
        assert_eq!(percent_decode("tok%2Fen"), "tok/en");
        assert_eq!(percent_decode("plain"), "plain");
    }

    #[test]
    fn urlencoding_escapes_specials() {
        assert_eq!(urlencoding("a:b/c"), "a%3Ab%2Fc");
    }
}
