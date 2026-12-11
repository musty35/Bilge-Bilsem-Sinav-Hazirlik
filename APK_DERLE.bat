@echo off
title Bilge BILSEM - Android APK Derleyici
cd /d C:\project\bilsem\bilge
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "PATH=%JAVA_HOME%\bin;%ANDROID_HOME%\platform-tools;%PATH%"

echo [1/3] Web derlemesi ve Capacitor senkronizasyonu...
call npm run cap:sync
if errorlevel 1 goto err

echo [2/3] Android APK (Debug) derleniyor (ilk seferde Gradle indirebilir)...
cd android
call gradlew.bat assembleDebug
if errorlevel 1 goto err

echo.
echo [3/3] BASARILI! APK dosyaniz hazir:
echo C:\project\bilsem\bilge\android\app\build\outputs\apk\debug\app-debug.apk
explorer.exe "C:\project\bilsem\bilge\android\app\build\outputs\apk\debug"
pause
exit /b 0

:err
echo.
echo HATA olustu. Alternatif olarak Android Studio ile C:\project\bilsem\bilge\android klasorunu acip Build -> Build APK(s) diyebilirsiniz.
pause
exit /b 1
