@echo off
setlocal

:: ===================================================================
::  CodeNest - Build & Package (vo app Tauri)
::  Doi version: sua file VERSION (1 dong), roi chay build.bat
::  build.bat tu dong bo version -> build -> tinh SHA-256 -> latest.json
:: ===================================================================
echo ====================================================================
echo                   CodeNest - Build and Package
echo ====================================================================
echo.

:: Vao thu muc chua file .bat nay (chay duoc tu bat ky thu muc nao)
cd /d "%~dp0"

:: -------------------------------------------------------------------
:: Kiem tra Node.js / npm
:: -------------------------------------------------------------------
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [LOI] Khong tim thay Node.js trong PATH.
    echo Hay cai Node.js va dam bao lenh "node" chay duoc, roi thu lai.
    exit /b 1
)
where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [LOI] Khong tim thay npm trong PATH.
    exit /b 1
)
for /f "delims=" %%v in ('node -v') do set "NODE_VERSION=%%v"
echo [OK] Node.js %NODE_VERSION%

:: Doc phien ban tu file VERSION
set /p APP_VERSION=<VERSION
if not defined APP_VERSION (
    echo [LOI] Khong doc duoc file VERSION.
    exit /b 1
)
echo.

echo [1/3] Dong bo version tu file VERSION...
call node scripts\sync-version.mjs
if errorlevel 1 ( echo [LOI] Dong bo version that bai! & exit /b 1 )
echo [OK] Version %APP_VERSION%
echo.

echo [2/3] Dang build vo app Tauri (Rust + React)...
echo         Lan build dau tien se lau va ton RAM.
:: May it RAM (~4GB): giam song song de tranh het bo nho khi bien dich Rust.
set "CARGO_BUILD_JOBS=1"
call npx tauri build
if errorlevel 1 (
    echo [LOI] Build Tauri that bai!
    echo Goi y: dong bot ung dung khac de giai phong RAM, roi thu lai.
    exit /b 1
)
echo.

echo [3/3] Copy bo cai dat + tinh ma bam SHA-256...
if not exist "release" mkdir "release"
copy /y "src-tauri\target\release\bundle\nsis\CodeNest_%APP_VERSION%_x64-setup.exe" "release\CodeNest-Setup-%APP_VERSION%.exe" >nul
if errorlevel 1 (
    echo [LOI] Khong tim thay bo cai Tauri tai:
    echo      src-tauri\target\release\bundle\nsis\CodeNest_%APP_VERSION%_x64-setup.exe
    exit /b 1
)
call node scripts\generate-release-manifest.mjs
if errorlevel 1 ( echo [LOI] Tao manifest that bai! & exit /b 1 )
echo.

echo ====================================================================
echo                       BUILD HOAN TAT!
echo ====================================================================
echo 1. Bo cai dat         : release\CodeNest-Setup-%APP_VERSION%.exe
echo 2. Thong tin phat hanh: release\latest.json (kem SHA-256)
echo ====================================================================
echo.
pause
exit /b 0
