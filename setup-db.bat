@echo off
chcp 65001 > nul
echo ==============================================
echo          FitCoach - 健身追踪应用
echo         数据库初始化脚本 (Windows)
echo ==============================================
echo.

:: 检查是否存在 .env 文件
if not exist .env (
    echo [1/4] 复制环境变量配置...
    copy .env.example .env
    echo       ✓ 已创建 .env 文件
) else (
    echo [1/4] .env 文件已存在，跳过
)

echo.
echo [2/4] 生成 Prisma Client...
npx prisma generate
if %errorlevel% equ 0 (
    echo       ✓ Prisma Client 生成成功
) else (
    echo       ✗ Prisma Client 生成失败
    pause
    exit /b 1
)

echo.
echo [3/4] 推送数据库架构...
npx prisma db push --accept-data-loss
if %errorlevel% equ 0 (
    echo       ✓ 数据库架构推送成功
) else (
    echo       ✗ 数据库架构推送失败
    pause
    exit /b 1
)

echo.
echo [4/4] 导入种子数据...
echo       正在导入中文动作库...
set DATABASE_URL=file:./dev.db
npx tsx prisma/seed-exercises-cn.ts
if %errorlevel% equ 0 (
    echo       ✓ 中文动作库导入成功
) else (
    echo       ✗ 中文动作库导入失败
    pause
    exit /b 1
)

echo.
echo       正在导入中文食物库...
npx tsx prisma/seed-foods-cn.ts
if %errorlevel% equ 0 (
    echo       ✓ 中文食物库导入成功
) else (
    echo       ✗ 中文食物库导入失败
    pause
    exit /b 1
)

echo.
echo       正在创建演示账号...
npm run db:seed
if %errorlevel% equ 0 (
    echo       ✓ 演示账号创建成功
) else (
    echo       ✗ 演示账号创建失败
    pause
    exit /b 1
)

echo.
echo ==============================================
echo 数据库初始化完成！
echo ==============================================
echo.
echo 演示账号：
echo   邮箱: demo@fitcoach.com
echo   密码: demo123
echo.
echo 启动开发服务器：
echo   npm run dev
echo.
pause