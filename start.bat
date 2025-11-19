@echo off
title 图片压缩工具
echo.
echo 🖼️  正在启动图片压缩工具...
echo.

:: 检查Node.js是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未检测到Node.js，请先安装Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

:: 检查依赖是否安装
if not exist "node_modules" (
    echo 📦 正在安装依赖包...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败！
        pause
        exit /b 1
    )
    echo ✅ 依赖安装完成！
    echo.
)

:: 启动服务器
echo 🚀 正在启动服务器...
echo.
echo 服务地址: http://localhost:3000
echo 按 Ctrl+C 可以停止服务器
echo.
npm start