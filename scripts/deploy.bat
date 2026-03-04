@echo off
REM 本地生活服务评价网站部署脚本（Windows版）

echo 🚀 开始部署本地生活服务评价网站...

REM 检查Docker是否安装
where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Docker未安装，请先安装Docker
    exit /b 1
)

REM 检查Docker Compose是否安装
where docker-compose >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Docker Compose未安装，请先安装Docker Compose
    exit /b 1
)

REM 创建必要的目录
echo 📁 创建必要的目录...
if not exist "uploads\reviews" mkdir uploads\reviews
if not exist "docker" mkdir docker

REM 构建和启动服务
echo 🏗️  构建和启动服务...
docker-compose down --remove-orphans 2>nul
docker-compose build --no-cache
docker-compose up -d

REM 等待服务启动
echo ⏳ 等待服务启动...
timeout /t 10 /nobreak >nul

REM 检查服务状态
echo 🔍 检查服务状态...
docker-compose ps | findstr "Up" >nul
if %errorlevel% equ 0 (
    echo ✅ 服务启动成功！
    echo.
    echo 🌐 应用访问地址：
    echo    - 前端应用: http://localhost:5173
    echo    - 后端API: http://localhost:3000
    echo    - API文档: http://localhost:3000/api-docs
    echo    - MongoDB: localhost:27017
    echo.
    echo 📋 使用说明：
    echo    1. 打开浏览器访问 http://localhost:5173
    echo    2. 注册新账户或登录
    echo    3. 搜索商户并查看详情
    echo    4. 发表评价和上传图片
    echo.
    echo 🔧 管理命令：
    echo    - 查看日志: docker-compose logs -f
    echo    - 停止服务: docker-compose down
    echo    - 重启服务: docker-compose restart
    echo    - 重新构建: docker-compose build --no-cache
) else (
    echo ❌ 服务启动失败，请检查日志：
    docker-compose logs
    exit /b 1
)

echo 🎉 部署完成！
pause