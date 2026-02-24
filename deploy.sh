#!/bin/bash

# Second Brain 部署脚本
# 使用方法：bash deploy.sh [vercel|github|docker]

set -e

echo "🚀 Second Brain 部署脚本"
echo "========================"

case "${1:-vercel}" in
  vercel)
    echo "📦 部署到 Vercel..."
    
    # 检查是否已登录Vercel
    if ! command -v vercel &> /dev/null; then
      echo "📥 安装 Vercel CLI..."
      npm install -g vercel
    fi
    
    echo "🔧 构建项目..."
    npm run build
    
    echo "🌐 部署到 Vercel..."
    vercel --prod
    
    echo "✅ 部署完成！"
    ;;
    
  github)
    echo "🐙 推送到 GitHub..."
    
    # 初始化Git
    if [ ! -d ".git" ]; then
      git init
    fi
    
    # 添加文件
    git add .
    git commit -m "部署 Second Brain" || true
    
    echo "请输入GitHub仓库URL（例如：https://github.com/用户名/second-brain.git）："
    read -r repo_url
    
    if [ -n "$repo_url" ]; then
      git remote add origin "$repo_url" 2>/dev/null || git remote set-url origin "$repo_url"
      git push -u origin main
      echo "✅ 已推送到 GitHub！"
    else
      echo "⚠️  未提供仓库URL，跳过推送"
    fi
    ;;
    
  docker)
    echo "🐳 构建 Docker 镜像..."
    
    # 创建Dockerfile
    cat > Dockerfile << 'EOF'
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
EOF
    
    # 构建镜像
    docker build -t second-brain .
    
    echo "🐳 运行 Docker 容器..."
    docker run -d -p 3000:3000 --name second-brain-app second-brain
    
    echo "✅ Docker 容器已启动！"
    echo "🌐 访问：http://localhost:3000"
    ;;
    
  *)
    echo "❌ 未知选项: $1"
    echo "可用选项：vercel, github, docker"
    exit 1
    ;;
esac

echo ""
echo "🎉 部署完成！"
echo "📖 更多帮助请查看 EXTERNAL_ACCESS.md"