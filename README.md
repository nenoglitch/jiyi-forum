# 济医论坛 · 小型校园交流社区

一个用 **Vue 3 + Vite** 重写的校园论坛前端项目：版块浏览、主题详情、回复互动、发帖、会员展示、登录注册与个人主页。
示例数据 + 本机账号体系，无需后端即可完整演示；构建产物 `dist/` 用 **Python 标准库静态服务器**托管，可以直接在浏览器里访问真实上线效果。

> 原项目是一套原生 HTML / CSS / JS 静态页面，本版本保留其视觉风格与内容，重构为单文件组件 + 路由 + 状态仓库的形式。

## 功能一览

| 页面 | 路由 | 说明 |
| --- | --- | --- |
| 首页 | `/` | 论坛介绍、主题 / 会员 / 回复统计、版块入口、热门与最新主题 |
| 版块 | `/forum` | 全部主题，按分类筛选，关键词搜索，支持「最新 / 阅读最多 / 回复最多」排序 |
| 主题详情 | `/thread/:id` | 主楼内容、标签、回复列表、发表回复（含字数校验）、上一 / 下一主题翻页、阅读量自增 |
| 发帖 | `/new` | 标题、版块、标签、正文表单，前端校验，发布后直接跳转到新主题 |
| 会员 | `/members` | 会员卡片，按「全部 / 版主 / 会员」Tab 切换 |
| 关于 | `/about` | 论坛介绍、可折叠的版块划分 / 发言规范 / 发帖建议、技术说明 |
| 登录 | `/login` | 用户名 + 密码登录，错误提示，支持 `?redirect=` 登录后回跳 |
| 注册 | `/register` | 称呼 / 用户名 / 密码 / 确认密码校验，注册成功自动登录 |
| 个人主页 | `/profile` | 登录守卫；头像、简介（可编辑）、我的主题、我的回复 |
| 404 | 其它路径 | 友好的「页面走丢了」提示 |

其它细节：

- 导航栏根据登录态显示「登录 / 注册」或「头像 + 昵称 + 退出」，手机端折叠为菜单按钮；
- 账号与登录态保存在浏览器 `localStorage`，密码用 **SHA-256 摘要**存储（不再明文）；
- 主题、回复为内存示例数据，刷新页面即还原为初始状态——这是纯前端演示的刻意设计，不是 bug；
- 响应式适配桌面、平板（≤900px）与手机（≤640px）。

## 技术栈

| 依赖 | 用途 |
| --- | --- |
| Vue 3（组合式 API + `<script setup>`） | 组件与状态 |
| Vue Router 4/5（history 模式） | 页面路由、登录守卫、`?redirect=` 回跳 |
| Vite | 开发服务器与生产构建，按路由懒加载分包 |
| Python 3（标准库 `http.server`） | 托管 `dist/`，含 SPA 路由回退与缓存头 |

没有 UI 框架、没有 axios、没有后端；样式是手写的 CSS 变量 + 组件类。

## 目录结构

```
jiyi-forum/
├── index.html                # Vite 入口
├── vite.config.js            # base: '/'、@ 别名、构建输出 dist
├── package.json
├── serve.py                  # Python 静态托管脚本（SPA 回退 + 缓存头）
├── public/
│   └── favicon.svg
├── src/
│   ├── main.js               # 创建应用、挂载路由与全局样式
│   ├── App.vue               # 页头 + <RouterView> + 页脚
│   ├── router/index.js       # 路由表、标题、登录守卫
│   ├── data/forum.js         # 会员 / 主题 / 分类 / 规则等示例数据
│   ├── stores/
│   │   ├── forum.js          # 主题仓库：查询、排序、发帖、回复、阅读量
│   │   └── auth.js           # 账号仓库：注册、登录、退出、改简介（localStorage）
│   ├── components/
│   │   ├── SiteHeader.vue    # 导航 + 登录态 + 移动端菜单
│   │   ├── SiteFooter.vue
│   │   ├── ThreadCard.vue    # 主题卡片
│   │   ├── CategoryBadge.vue # 版块徽章配色
│   │   └── UserAvatar.vue    # 渐变头像
│   ├── views/                # 10 个页面视图（见上方表格）
│   └── styles/main.css       # 全站样式（变量 / 布局 / 组件 / 响应式）
└── README.md
```

## 快速开始

要求：Node.js ≥ 20（本项目在 Node 22 + npm 10 下开发）、Python 3.9+。

```bash
# 1. 安装依赖
npm install

# 2. 开发模式（热更新，走 Vite 开发服务器）
npm run dev            # http://localhost:5173

# 3. 生产构建，产物输出到 dist/
npm run build

# 4. 用 Python 托管 dist（推荐，验证真实上线效果）
python serve.py        # http://localhost:8000
```

`python serve.py` 也可以带参数：

```bash
python serve.py --port 8080     # 换端口
python serve.py --bind 0.0.0.0  # 允许同一局域网其它设备访问
python serve.py --open          # 启动后自动打开浏览器
```

## 为什么用 Python 托管，而不是一直开 `npm run dev`

开发服务器（Vite dev server）会注入 HMR 客户端、按需编译源码、把模块以 ESM 形式逐个返回，它验证的是「源码能不能跑」，不是「构建结果能不能跑」。
真实部署交付的是 **`npm run build` 生成的静态文件**，所以必须用普通的静态文件服务器托管 `dist/`，才能确认打包后的路径、分包、样式与路由都正常。

本项目用 Python 标准库实现托管，**不引入任何额外依赖**：

```bash
# 最简写法（够用，但刷新子路由会 404）
python -m http.server 8000 --directory dist
```

项目自带 `serve.py` 更完整，在 `http.server` 基础上补了两件事：

1. **SPA 路由回退**：`/thread/guide`、`/profile` 这类前端路由没有对应文件时返回 `index.html`，交给 Vue Router 处理；带扩展名的资源找不到仍然返回 404，方便发现构建遗漏。
2. **缓存头**：`/assets/*`（文件名带 hash）用 `max-age=31536000, immutable` 长缓存，入口 HTML 用 `no-cache`，避免重新构建后浏览器拿旧 `index.html` 去请求已删除的 chunk 而白屏。

## 数据说明

- 示例会员、主题、回复、规则集中在 `src/data/forum.js`，新增一条主题或会员只要往数组里追加对象；
- `src/stores/forum.js` 以这些数据为种子建立响应式仓库，发帖 / 回复 / 阅读量都作用在仓库里，因此**刷新页面会还原**；
- 注册账号写入 `localStorage`（键名 `jiyi_forum_accounts` / `jiyi_forum_session`），换浏览器或清缓存即失效。

> 安全提示：这是纯前端演示项目，账号只存在本机浏览器，**不要使用真实密码**；生产环境必须由后端做鉴权、会话与密码管理。

## 部署到 GitHub Pages 的注意点

本项目路由使用 history 模式，GitHub Pages 不支持 SPA 回退，直接部署会在刷新子路由时 404。两种做法：

1. 把 `src/router/index.js` 改成 `createWebHashHistory()`（地址会带 `#/`），静态托管即可正常工作；
2. 或保留 history 模式，在仓库根目录加一份 `404.html`（内容复制 `index.html`）作为回退页。

## 常见问题

**构建后打开 `dist/index.html` 是白屏？**
`file://` 协议下浏览器会拦截 ESM 模块与绝对路径资源，请用 `python serve.py` 或任意静态服务器通过 `http://localhost` 访问。

**`python serve.py` 提示端口被占用？**
`--port 8080` 换个端口；或先关掉占用 8000 端口的进程。

**登录后换了浏览器就登不进去了？**
账号存在原浏览器 `localStorage`，属于预期行为；重新注册即可。

## 许可

仅用于学习与课程演示，示例内容可自行替换。
