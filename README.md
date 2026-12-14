# 记账本 · 极简个人记账应用

一个纯前端的个人收支记录应用：录入支出/收入、查看账单明细、实时汇总收支结余。所有数据保存在浏览器 LocalStorage 中，无需后端与账号体系。

## 功能

- **快速记账**：金额、分类、备注、日期一次录入，支持支出 / 收入两种类型切换，分类随类型自动切换。
- **账单明细**：按日期倒序展示，支持「全部 / 支出 / 收入」筛选，显示当前列表合计，单条可删除。
- **收支汇总**：总收入、总支出、结余三张卡片实时统计，金额按人民币格式展示。
- **本地持久化**：数据写入 LocalStorage，刷新或关闭浏览器后依然存在。
- **响应式布局**：桌面端左侧表单吸顶 + 右侧账单，移动端自动堆叠为单列。

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 框架 | React 19 |
| 构建工具 | Vite 6 |
| 样式 | Tailwind CSS 4（`@tailwindcss/vite` 插件） |
| 状态与持久化 | React Hooks + LocalStorage |
| 语言 | JavaScript (JSX) |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:5173）
npm run dev

# 构建生产产物到 dist/
npm run build

# 本地预览构建结果
npm run preview
```

> 环境要求：Node.js 18+（Vite 6 支持范围 18 / 20 / 22+）。本项目开发环境为 Node 20.18。

## 部署

本应用是纯前端静态站点：`npm run build` 生成的 `dist/` 目录可直接部署到任意静态服务器，无需后端与环境变量。

完整的部署说明见 [DEPLOY.md](./DEPLOY.md)，包含 GitHub Pages、Vercel、Netlify、Nginx 自建、Docker 五种方式，以及发版回滚流程和 LocalStorage 的数据可见性注意事项。

## 目录结构

```
ledger-app/
├── index.html                      HTML 入口
├── package.json                    依赖与脚本
├── vite.config.js                  Vite + React + Tailwind 插件配置
├── README.md                       项目说明
├── DEPLOY.md                       部署文档
└── src/
    ├── main.jsx                    React 挂载入口
    ├── index.css                   Tailwind 引入与全局基础样式
    ├── App.jsx                     页面布局、状态编排与汇总计算
    ├── constants.js                LocalStorage key、分类与类型常量
    ├── utils.js                    金额与日期格式化工具
    ├── hooks/
    │   └── useLocalStorage.js      与 LocalStorage 同步的状态 Hook
    └── components/
        ├── TransactionForm.jsx     记账表单（类型 / 金额 / 分类 / 备注 / 日期）
        ├── SummaryCards.jsx        收入、支出、结余汇总卡片
        └── TransactionList.jsx     账单列表、筛选与删除
```

## 数据存储

- 存储位置：浏览器 `localStorage`，键名为 `ledger.transactions.v1`。
- 数据结构：账单数组，单条记录形如：

```json
{
  "id": "b5c1f0a7-2f3d-4c1e-9a3f-8f0a1c2d3e4f",
  "type": "expense",
  "amount": 32.5,
  "category": "餐饮",
  "note": "午饭",
  "date": "2026-12-14",
  "createdAt": 1797219255000
}
```

- 数据仅存在于当前浏览器与当前域名下；清除浏览器数据、切换浏览器或使用隐私模式会丢失记录。

## 开发约定

- 组件按职责拆分到 `src/components`，通用逻辑（格式化、存储）放在 `src/utils.js` 与 `src/hooks`。
- 样式全部使用 Tailwind 工具类，不额外引入 UI 组件库或 CSS 框架。
