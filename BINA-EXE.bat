@echo off
cd /d "%~dp0"
call npm install || goto :error
call npm run build || goto :error
echo.
echo Siap! Fail .exe ada dalam folder dist
pause
exit /b 0
:error
echo.
echo Gagal. Screenshot mesej di atas.
pause
