#!/bin/bash

# 本地生活服务评价网站部署脚本
set -e

echo "🚀 开始部署本地生活服务评价网站..."

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 函数：输出带颜色的信息
info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

# 检查Docker和Docker Compose
info "检查Docker环境..."
if ! command -v docker &> /dev/null; then
    error "Docker未安装，请先安装Docker"
fi

if ! command -v docker-compose &> /dev/null; then
    error "Docker Compose未安装，请先安装Docker Compose"
fi

# 检查端口是否被占用
check_port() {
    if command -v ss >/dev/null 2>&1; then
        if ss -ltn | awk '{print $4}' | grep -q ":$1$"; then
            warn "端口 $1 已被占用，请检查其他服务"
            return 1
        fi
    elif command -v netstat >/dev/null 2>&1; then
        if netstat -tuln | grep -q ":$1 "; then
            warn "端口 $1 已被占用，请检查其他服务"
            return 1
        fi
    else
        warn "未检测到 ss 或 netstat，跳过端口占用检查"
    fi
    return 0
}

info "检查端口占用情况..."
check_port 3000 || error "后端API端口3000被占用"
check_port 5173 || error "前端端口5173被占用"
check_port 27017 || warn "MongoDB端口27017可能被占用"

# 创建必要的目录
info "创建必要的目录..."
mkdir -p uploads/reviews
mkdir -p logs

# 设置文件权限
info "设置文件权限..."
chmod 755 uploads
chmod 755 uploads/reviews

# 构建和启动服务
info "构建Docker镜像..."
docker-compose build

info "启动服务..."
docker-compose up -d

# 等待服务启动
info "等待服务启动..."
sleep 10

# 检查服务状态
info "检查服务状态..."
if docker-compose ps | grep -q "Up"; then
    info "✅ 服务启动成功！"
else
    error "❌ 服务启动失败，请检查日志"
fi

# 健康检查
info "进行健康检查..."
max_attempts=60
attempt=1

while [ $attempt -le $max_attempts ]; do
    if curl -s -f http://localhost:3000/api/health > /dev/null; then
        info "✅ 后端API服务正常运行"
        break
    else
        warn "等待后端API服务启动... (尝试 $attempt/$max_attempts)"
        sleep 2
        attempt=$((attempt + 1))
    fi
done

if [ $attempt -gt $max_attempts ]; then
    echo ""
    warn "后端API服务启动超时，尝试输出容器最近日志帮助定位问题"
    docker-compose logs backend --tail=50 || true
    error "❌ 后端API服务启动超时"
fi

# 检查前端服务
info "检查前端服务..."
if curl -s -f http://localhost:5173 > /dev/null; then
    info "✅ 前端服务正常运行"
else
    warn "⚠️  前端服务可能需要更多时间启动"
fi

# 显示访问信息
echo ""
echo "🎉 部署完成！"
echo ""
echo "📋 服务信息："
echo "   前端应用: http://localhost:5173"
echo "   后端API: http://localhost:3000"
echo "   API文档: http://localhost:3000/api-docs"
echo "   MongoDB: localhost:27017"
echo ""
echo "🔧 常用命令："
echo "   查看日志: docker-compose logs -f"
echo "   停止服务: docker-compose down"
echo "   重启服务: docker-compose restart"
echo "   查看状态: docker-compose ps"
echo ""

info "部署脚本执行完成！"
