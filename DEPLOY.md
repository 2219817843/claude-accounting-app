# 部署文档

本应用是**纯前端单页应用**：无后端、无数据库、无环境变量，运行时只需把 `npm run build` 生成的 `dist/` 目录交给任意静态文件服务器即可。本文档覆盖从构建到上线的完整流程，并给出 GitHub Pages、Vercel、Netlify、Nginx、Docker 五种部署方式。

---

## 1. 前置条件

| 项目 | 要求 | 说明 |
| --- | --- | --- |
| Node.js | 18 / 20 / 22+ | 本地验证环境为 **20.18**；Vite 6 支持范围内即可，Vite 7 需 20.19+ |
| npm | 10.x | 项目通过 `package-lock.json` 锁定依赖，部署时建议用 `npm ci` |
| 服务器 | 任意静态托管 | 只需支持静态文件访问，无需 Node 运行时 |
| 域名 / HTTPS | 可选 | LocalStorage 与域名绑定，建议固定一个正式域名 |

> 无需配置任何环境变量；应用中没有 `import.meta.env` 的使用，也没有 API 地址。

---

## 2. 构建

```bash
npm ci          # 按 lock 文件安装精确依赖（CI/部署环境用这个，不要用 npm install）
npm run build   # 产物输出到 dist/
npm run preview # 本地起一个静态服务器预览 dist/，默认 http://localhost:4173
```

构建完成后 `dist/` 结构如下：

```
dist/
├── index.html                    入口页面（引用带哈希的静态资源）
└── assets/
    ├── index-<hash>.css          Tailwind 编译后的样式（约 20 KB）
    └── index-<hash>.js           打包后的应用代码（约 235 KB / gzip 73 KB）
```

上线前自检清单：

- [ ] `npm run preview` 打开页面无白屏，控制台无报错
- [ ] 录入一笔支出后刷新页面，数据仍在（验证 LocalStorage 写入）
- [ ] 移动端窄屏（≤ 640px）下表单与列表正常堆叠
- [ ] `dist/` 中不含任何 `.map`、`.env`、`node_modules` 内容

---

## 3. 方式一：GitHub Pages

仓库为 `https://github.com/2219817843/claude-accounting-app`，属于**项目站点**，访问路径是 `https://2219817843.github.io/claude-accounting-app/`，因此必须配置资源基础路径。

### 3.1 修改 `vite.config.js`

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/claude-accounting-app/',
  plugins: [react(), tailwindcss()],
})
```

> 若改用 `https://<用户名>.github.io` 这种**用户站点**仓库（仓库名必须是 `<用户名>.github.io`），则 `base` 改为 `'/'`。

### 3.2 添加 GitHub Actions 工作流

新建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

### 3.3 开启 Pages

仓库 → **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**，然后推送 `main` 分支触发首次部署。

注意：私有仓库使用 Pages 需要 GitHub Pro 及以上套餐；Actions 构建产物受 Pages 单文件 100 MB / 站点 1 GB 限制，本项目远低于阈值。

### 3.4 常见坑

- 页面能打开但样式全丢 → `base` 与实际访问路径不一致，检查是否漏了仓库名。
- 项目没有客户端路由（未使用 react-router），因此**刷新不会 404**；后续若引入路由，需要额外生成 `404.html` 做回退。

---

## 4. 方式二：Vercel

```bash
npm i -g vercel
vercel          # 首次执行，按提示关联账号与项目
vercel --prod   # 发布到生产环境
```

Vercel 会自动识别 Vite 框架预设：构建命令 `npm run build`、输出目录 `dist`，无需额外配置。若使用 Git 集成，把仓库导入 Vercel 后每次推送 `main` 自动部署。

---

## 5. 方式三：Netlify

任选一种：

- **拖拽部署**：把 `dist/` 目录直接拖到 Netlify 控制台的 Deploys 区域（适合临时演示，不便于回滚）。
- **CLI 部署**：

```bash
npm i -g netlify-cli
netlify deploy --build --prod
```

- **Git 集成**：在 Netlify 关联仓库，构建设置填 `npm run build`、发布目录 `dist`。

如需固定构建参数，可在根目录添加 `netlify.toml`：

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

---

## 6. 方式四：Nginx 自建服务器

适合已有云服务器（阿里云 / 腾讯云 ECS 等）的场景。

### 6.1 上传产物

```bash
# 在本地构建后上传
npm ci && npm run build
scp -r dist/* user@your-server:/var/www/ledger-app/
```

### 6.2 Nginx 站点配置

`/etc/nginx/conf.d/ledger-app.conf`：

```nginx
server {
    listen 80;
    server_name ledger.example.com;

    root /var/www/ledger-app;
    index index.html;

    # 静态资源长缓存：文件名自带哈希，可安全设为 immutable
    location ~* \.(js|css|woff2?|png|jpg|jpeg|gif|svg|ico)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 入口文件不缓存，保证发版后立即生效
    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_min_length 1024;
    gzip_types text/css application/javascript application/json image/svg+xml;
}
```

```bash
nginx -t && systemctl reload nginx
```

> 本应用没有客户端路由，`try_files` 回退只是兜底；真正必需的是**入口不缓存 + 资源长缓存**，否则发版后用户可能继续加载旧版 JS。

### 6.3 启用 HTTPS

```bash
certbot --nginx -d ledger.example.com
```

HTTPS 同时避免了部分浏览器对非安全上下文的限制，也便于后续接入 PWA / Service Worker。

---

## 7. 方式五：Docker

### 7.1 新增 Dockerfile

```dockerfile
# 构建阶段
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 运行阶段
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 7.2 新增 nginx.conf（容器内使用，不要带 `server` 外层之外的 http 级指令）

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location ~* \.(js|css|woff2?|png|jpg|jpeg|gif|svg|ico)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 7.3 构建与运行

```bash
docker build -t ledger-app:1.0.0 .
docker run -d --name ledger-app -p 8080:80 --restart unless-stopped ledger-app:1.0.0
```

访问 `http://<服务器IP>:8080`。

---

## 8. 发版与回滚

| 场景 | 做法 |
| --- | --- |
| 常规发版 | 修改代码 → `npm run build` → 覆盖 `dist/`（或推送 `main` 触发 CI） |
| 版本标记 | 打 tag：`git tag v1.1.0 && git push origin v1.1.0`；Docker 镜像同步打 tag `ledger-app:1.1.0` |
| 回滚（托管平台） | GitHub Pages / Vercel / Netlify 在控制台选择历史部署并 Promote |
| 回滚（自建） | 重新部署上一个 tag 的产物，或 `docker run` 指定旧镜像 tag |
| 缓存问题 | 资源文件名带哈希，只需保证 `index.html` 不被长缓存，无需手动清 CDN |

---

## 9. 数据与运维注意事项

1. **数据存在用户浏览器里**。LocalStorage 键名为 `ledger.transactions.v1`，与「协议 + 域名 + 端口」绑定：
   - 从 `http://ip:8080` 换到 `https://ledger.example.com` 后，用户看不到旧数据（数据没有丢失，只是不在同一源下）。
   - 清除浏览器数据、使用无痕模式、切换浏览器都会导致数据不可见。
   - 这是纯前端方案的既定取舍，如需多端同步必须补后端与登录体系。
2. **备份建议**：如需保底，可在后续版本加「导出 JSON / 导入 JSON」功能，让用户自行备份。
3. **不要暴露源码映射**：默认构建不产出 sourcemap；若手动开启 `build.sourcemap`，请勿把 `.map` 文件上传到公网。
4. **兼容性**：`crypto.randomUUID()` 需要安全上下文（HTTPS 或 localhost）；用 HTTP + IP 访问时部分浏览器会不可用，建议正式环境统一走 HTTPS。

---

## 10. 部署方式对比

| 方式 | 适用场景 | 成本 | 自定义域名 | 自动部署 |
| --- | --- | --- | --- | --- |
| GitHub Pages | 开源演示、静态展示 | 免费 | 支持 | 推送即部署 |
| Vercel | 前端项目快速上线、需预览环境 | 免费额度 | 支持 | 支持 |
| Netlify | 同上，拖拽部署最省事 | 免费额度 | 支持 | 支持 |
| Nginx 自建 | 已有服务器、需内网/私有部署 | 服务器费用 | 支持 | 需自建 CI |
| Docker | 容器化交付、多环境一致 | 服务器费用 | 支持 | 需自建 CI |

本项目体量极小（静态产物 < 300 KB），首选 **GitHub Pages**（与现有仓库天然契合）或 **Vercel**；若面向企业内部使用，选 **Nginx 自建** 或 **Docker**。
