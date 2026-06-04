@echo off
chcp 65001 > nul
echo ==============================================
echo          FitCoach - 健身追踪应用
echo              启动脚本 (Windows)
echo ==============================================
echo.

:: 检查 Node.js 是否安装
node --version > nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ 错误：未找到 Node.js
    echo   请先安装 Node.js (建议版本 >= 24)
    echo   下载地址: https://nodejs.org/
    pause
    exit /b 1
)

:: 检查依赖是否安装
if not exist node_modules (
    echo [1/3] 安装依赖...
    npm install
    if %errorlevel% equ 0 (
        echo       ✓ 依赖安装成功
    ) else (
        echo       ✗ 依赖安装失败
        pause
        exit /b 1
    )
) else (
    echo [1/3] 依赖已安装，跳过
)

:: 检查数据库是否存在
if not exist prisma/dev.db (
    echo [2/3] 初始化数据库...
    call setup-db.bat
    if %errorlevel% equ 0 (
        echo       ✓ 数据库初始化成功
    ) else (
        echo       ✗ 数据库初始化失败
        pause
        exit /b 1
    )
) else (
    echo [2/3] 数据库已存在，跳过
)

echo.
echo [3/3] 启动开发服务器...
echo.
echo 服务器将在 http://localhost:3000 启动
echo 按 Ctrl+C 停止服务器
echo.

npm run dev