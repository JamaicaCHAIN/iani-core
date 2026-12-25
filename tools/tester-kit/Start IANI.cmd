@echo off
rem Double-click to run an IANI test node and wallet.
title IANI test node
cd /d "%~dp0"
if not exist "app\iani-node.exe" (
    echo The app folder is missing. Right-click the zip file, choose Extract All,
    echo then open Start IANI in the new folder.
    pause
    exit /b 1
)
app\node.exe app\start.mjs %*
pause
