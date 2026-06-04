@echo off
setlocal
cd /d "%~dp0"

echo [1/3] Starting Song Alarm Server...
start "" cmd /c "node server.js"

echo.
echo [2/3] Checking for Android Device (via ADB)...
echo If you have a phone connected via USB with Debugging ON, this will map the port.
echo.

adb reverse tcp:4317 tcp:4317
if %ERRORLEVEL% NEQ 0 (
    echo [!] ADB not found or no device connected.
    echo.
    echo Manual Setup Instructions:
    echo 1. Connect phone via USB.
    echo 2. Enable "USB Debugging" in Developer Options.
    echo 3. Open Chrome on phone and go to: http://localhost:4317
    echo.
    echo Or, use Wi-Fi:
    for /f "tokens=4" %%a in ('route print ^| find " 0.0.0.0 "') do set IP=%%a
    echo Go to: http://%IP%:4317 on your phone.
) else (
    echo [OK] Port 4317 reversed. Open Chrome on Android and go to:
    echo http://localhost:4317
)

echo.
echo [3/3] To install as an app:
echo Tap the 'three dots' in Chrome and select 'Install app' or 'Add to Home screen'.
echo.
pause
