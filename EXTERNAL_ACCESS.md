# 🌐 第二大脑系统 - 外网访问指南

## 📋 当前运行状态

- **本地地址**: `http://localhost:3000`
- **服务器IP**: 192.168.55.132 (内网)
- **状态**: Next.js开发服务器正在运行

## 🚀 快速开始方案

### 方案1：使用 serveo.net (最简单，无需安装)
```bash
# 在另一个终端运行
ssh -R 80:localhost:3000 serveo.net
```

**特点**：
- ✅ 无需注册或安装
- ✅ 永久免费
- ✅ 自定义子域名（可选）
- ✅ HTTPS支持

**示例命令**：
```bash
# 随机子域名
ssh -R 80:localhost:3000 serveo.net

# 自定义子域名（如果可用）
ssh -R your-brain:80:localhost:3000 serveo.net

# 保持连接
autossh -M 0 -o "ServerAliveInterval 30" -o "ServerAliveCountMax 3" -R 80:localhost:3000 serveo.net
```

### 方案2：使用 localtunnel (推荐)
```bash
# 全局安装
npm install -g localtunnel

# 启动隧道
lt --port 3000 --subdomain your-second-brain
```

**访问地址**：`https://your-second-brain.loca.lt`

### 方案3：使用 ngrok (功能最全)
```bash
# 下载ngrok
cd /tmp
wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-arm64.tgz
tar xzf ngrok-v3-stable-linux-arm64.tgz
sudo mv ngrok /usr/local/bin/

# 启动隧道
ngrok http 3000
```

**注册后可以**：
1. 获得固定域名
2. 查看访问统计
3. 设置密码保护
4. 自定义域名

## 🔧 生产环境部署方案

### 方案1：Vercel部署（最推荐）
```bash
# 1. 构建项目
npm run build

# 2. 安装Vercel CLI
npm i -g vercel

# 3. 部署
vercel
vercel --prod

# 或使用GitHub自动部署
# 推送代码到GitHub，连接Vercel自动部署
```

**Vercel优点**：
- ✅ 永久免费
- ✅ 自动HTTPS
- ✅ 全球CDN
- ✅ 自动部署
- ✅ 自定义域名
- ✅ 监控统计

### 方案2：Railway部署
```bash
# 1. 安装Railway CLI
npm i -g @railway/cli

# 2. 登录
railway login

# 3. 初始化并部署
railway init
railway up
```

### 方案3：Docker部署
```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# 构建和运行
docker build -t second-brain .
docker run -p 3000:3000 second-brain

# 使用docker-compose
docker-compose up -d
```

## 🖥️ 云服务器部署

### 使用PM2管理
```bash
# 1. 安装PM2
npm install -g pm2

# 2. 生产环境启动
NODE_ENV=production pm2 start npm --name "second-brain" -- start

# 3. 开机自启
pm2 startup
pm2 save

# 4. 配置Nginx反向代理
```

### Nginx配置示例
```nginx
# /etc/nginx/sites-available/second-brain
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 📡 内网穿透工具比较

| 工具 | 免费 | 速度 | 稳定性 | 功能 | 推荐度 |
|------|------|------|--------|------|--------|
| **serveo.net** | ✅ | ⭐⭐⭐ | ⭐⭐⭐⭐ | 基础 | ⭐⭐⭐⭐ |
| **localtunnel** | ✅ | ⭐⭐⭐⭐ | ⭐⭐⭐ | 中等 | ⭐⭐⭐⭐⭐ |
| **ngrok** | 有限 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 丰富 | ⭐⭐⭐⭐ |
| **Cloudflare Tunnel** | ✅ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 丰富 | ⭐⭐⭐⭐⭐ |
| **frp** | ✅ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 自建 | ⭐⭐⭐ |

## 🛠️ 一步一步操作指南

### 快速临时访问（5分钟内）
```bash
# 步骤1：确保Next.js在运行
cd /root/.openclaw/workspace/second-brain
npm run dev &

# 步骤2：在另一个终端启动localtunnel
npm install -g localtunnel
lt --port 3000

# 步骤3：复制输出的URL分享
```

### 稳定长期访问（推荐）
1. **注册Vercel账户**：[vercel.com](https://vercel.com)
2. **连接GitHub仓库**
3. **自动部署完成**

### 企业级部署
1. **购买域名**：如 `your-brain.com`
2. **使用Vercel或Railway部署**
3. **配置自定义域名**
4. **设置访问权限**

## 🔒 安全建议

### 基本安全
```bash
# 1. 设置环境变量
NEXT_PUBLIC_API_URL=https://your-domain.com
AUTH_SECRET=your-secret-key

# 2. 启用HTTPS
# 所有现代部署平台都自动提供

# 3. 访问控制
# 考虑添加登录认证
```

### 生产环境配置
```javascript
// next.config.js
module.exports = {
  // 启用压缩
  compress: true,
  
  // 安全头
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ]
  },
}
```

## 📊 性能优化

### 构建优化
```bash
# 生产构建
npm run build

# 分析包大小
npm run build -- --analyze

# 优化图片
# 使用next/image自动优化
```

### 缓存策略
```javascript
// 使用SWR或React Query进行数据缓存
import useSWR from 'swr'

export default function Home() {
  const { data } = useSWR('/api/memories', fetcher)
  // ...
}
```

## 🔄 持续集成/部署

### GitHub Actions示例
```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID}}
          vercel-project-id: ${{ secrets.PROJECT_ID}}
```

## 🎯 推荐方案

### 个人使用（免费）
1. **短期测试**：`localtunnel`
2. **长期使用**：`Vercel + 自定义域名`
3. **团队使用**：`Railway 或 Vercel Pro`

### 企业使用
1. **自建服务器**：`Docker + Nginx + SSL`
2. **云平台**：`AWS/Azure/Google Cloud`
3. **Serverless**：`Vercel Enterprise`

## 🚨 故障排除

### 常见问题
1. **端口被占用**
   ```bash
   netstat -tulpn | grep :3000
   kill -9 <PID>
   ```

2. **内存不足**
   ```bash
   # 增加内存限制
   NODE_OPTIONS=--max-old-space-size=4096 npm run dev
   ```

3. **访问超时**
   - 检查防火墙
   - 确认端口转发
   - 验证隧道状态

### 监控命令
```bash
# 查看服务状态
pm2 status
systemctl status nginx

# 查看日志
pm2 logs second-brain
journalctl -u nginx -f

# 监控性能
htop
nmon
```

## 📱 移动端访问

### PWA支持（已内置）
你的Second Brain系统已经支持：
- ✅ 添加到主屏幕
- ✅ 离线访问
- ✅ 推送通知
- ✅ 响应式设计

### 移动优化
```javascript
// 触摸友好交互
// 已在组件中实现
```

## 🎨 自定义外观

### 主题配置
```css
/* 在tailwind.config.js中修改主题 */
module.exports = {
  theme: {
    extend: {
      colors: {
        // 自定义颜色
      },
    },
  },
}
```

### 品牌定制
1. 替换 `public/` 目录中的图标
2. 修改 `app/layout.tsx` 中的metadata
3. 更新颜色主题

## 📈 下一步建议

### 第一阶段（立即）
- [ ] 使用 `localtunnel` 获得临时访问链接
- [ ] 测试外网访问功能

### 第二阶段（1周内）
- [ ] 注册Vercel账户
- [ ] 部署到Vercel
- [ ] 配置自定义域名

### 第三阶段（长期）
- [ ] 添加用户认证
- [ ] 数据备份策略
- [ ] 性能监控
- [ ] 移动应用

## 💡 专业提示

1. **域名选择**：选择简短易记的域名
2. **SSL证书**：确保HTTPS始终启用
3. **备份策略**：定期备份数据库
4. **监控告警**：设置运行状态监控
5. **访问日志**：记录用户访问情况

## 📞 技术支持

如需进一步帮助：
1. 查看Next.js官方文档
2. 参考部署平台文档
3. 查看错误日志
4. 联系系统管理员

---

**现在开始**：建议先用 `localtunnel` 获得临时链接测试功能！

```bash
npm install -g localtunnel
lt --port 3000 --subdomain your-second-brain
```

访问：`https://your-second-brain.loca.lt`