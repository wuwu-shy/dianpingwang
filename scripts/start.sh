#!/bin/bash

# 本地生活服务评价网站启动脚本（开发环境）

set -e

echo "🚀 启动本地生活服务评价网站开发环境..."

# 检查Node.js是否已安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js未安装，请先安装Node.js"
    exit 1
fi

# 检查npm是否已安装
if ! command -v npm &> /dev/null; then
    echo "❌ npm未安装，请先安装npm"
    exit 1
fi

# 安装依赖
echo "📦 安装依赖..."
npm install

# 创建上传目录
mkdir -p uploads/reviews

# 启动MongoDB（如果已安装）
if command -v mongod &> /dev/null; then
    echo "🗄️ 启动MongoDB..."
    mongod --dbpath ./data/db --fork --logpath ./data/logs/mongodb.log 2>/dev/null || true
else
    echo "⚠️ MongoDB未安装，请确保MongoDB服务已运行"
fi

# 启动后端服务
echo "🔧 启动后端API服务..."
npm run start:api &
BACKEND_PID=$!

# 等待后端启动
sleep 5

# 启动前端服务
echo "🌐 启动前端开发服务器..."
npm run dev &
FRONTEND_PID=$!

# 显示信息
echo "🎉 服务启动成功！"
echo "🌐 前端地址: http://localhost:5173"
echo "🔧 后端API: http://localhost:3000"
echo "📚 API文档: http://localhost:3000/api-docs"
echo ""
echo "按 Ctrl+C 停止服务"

# 等待用户中断
wait

# 清理
echo "🛑 停止服务..."
kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true