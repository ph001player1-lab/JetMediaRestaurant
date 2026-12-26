@echo off
rem JET MEDIA - return PRODUCTION (app.jetmedia.dev) to the previous version, asks for confirmation first
chcp 65001 >nul
title JET MEDIA — вернуть прошлую версию на РАБОЧУЮ
echo ВЕРНУТЬ ПРОШЛУЮ ВЕРСИЮ на РАБОЧУЮ: app.jetmedia.dev — её видят гости и официанты.
echo Заказы, меню и настройки останутся. Продолжить — любая клавиша, отменить — закройте окно.
pause >nul
echo.
ssh -t ubuntu@15.235.247.188 "curl -fsSL https://raw.githubusercontent.com/ph001player1-lab/JetMediaRestaurant/claude/brave-ride-0arxnd/infra/install.sh | sudo ROLLBACK=1 bash"
if errorlevel 1 goto bad
echo.
echo Готово. Проверьте app.jetmedia.dev
pause
exit /b
:bad
echo.
echo НЕ ПОЛУЧИЛОСЬ. Что именно — написано выше.
echo Пришлите снимок этого окна.
pause
