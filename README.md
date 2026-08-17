# dsh-genshin-impact

一个 DSH Web 界面的**浮动广告插件**：仿原神风格的漂浮广告窗，在页面里不断移动，鼠标悬停时停住，点击后按设备检测跳转到对应的原神官方下载（安卓 / iOS / Windows / macOS / 主机），无法本地游玩的设备（Linux 等）回落到 **云·原神**。

## 效果

- **桌面端**：帧级浮动，广告窗在视口内来回漂移、撞边反弹；悬停 / 聚焦即停，移开恢复。
- **移动端**：不做漂浮——打开时铺一层灰色遮罩，弹窗居中固定展示；点击关闭后，每隔 **1–10 分钟随机**再次弹出（经典插屏广告的烦人逻辑）。
- 点击即「下载」：检测 `navigator.userAgent`，打开对应官方下载页/商店页；广告上短暂显示「正在为你准备 XX 版…」。
- 兜底云·原神：检测不到可本地游玩的平台时跳转云·原神。
- 右上角一个低调的小 `×` 关闭（桌面本次会话内隐藏；移动端关闭后 1–10 分钟随机重弹）。

## 文案口径

广告文案尽量使用游戏内真实口径，避免“登录即送”式虚标：

- **「上万原石，点击就送。」**：指魔神任务（主线剧情）全章节的累计原石奖励，采用社区统计口径并随版本增长；数字在 `src/client/FloatingAd.tsx` 中可调。
- **「注册即送自选五星！」**：开局在空/荧之间二选一，二者均为五星旅行者。
- **「可爱跟宠免费陪玩！」**：指派蒙自开局起伴随旅行者。

## 安装

插件是一个**可安装的 bundle**（一个包同时声明 `dsh.bundle` 与 `dsh.client`），通过 `dsh plugin` 装入 `web` profile：

```sh
# 本地源码安装
npm install && npm run build
dsh plugin --profile web add .

# 或从 GitHub 安装（会走 prepare 脚本构建）
dsh plugin --profile web add github:RedContritio/dsh-genshin-impact
```

然后启动（若已运行，重启 `dsh web` 使其加载新 bundle）：

```sh
dsh web
```

打开 `http://127.0.0.1:3080` 即可看到浮动广告。

> 从 GitHub 安装时 pnpm ≥10 会拦截 `prepare` 构建脚本，需按提示把包名加进 profile 的 `pnpm-workspace.yaml` 的 `allowBuilds` 后重跑 `add`。

## 工作原理

- `cordis.patch.yml` 通过 `insert` 添加一条 `dsh.client` 行（`name: dsh-genshin-impact`）。
- client-modules 的 node 半扫描到该行，serve `/plugins/dsh-genshin-impact/client.js` 并注入 `window.__DSH_BOOT__`。
- 浏览器半（`src/client/index.ts`）通过 `ctx.slots.inject('shell.overlay', …)` 把广告注册进 `dsh-client-ui-layout` 声明的全局浮层插槽 `shell.overlay`。
- 广告本体 `FloatingAd.tsx` 用 `requestAnimationFrame` 驱动 `transform` 实现移动，悬停只改一个 `paused` 标记。

## 下载目标（可在 `src/client/platform.ts` 一处修改）

| 设备 | 目标 |
|---|---|
| Android | 原神官网 `ys.mihoyo.com` |
| iOS / iPadOS | App Store `apps.apple.com/app/id1517783697` |
| Windows | 原神官网 `ys.mihoyo.com` |
| macOS（Apple Silicon） | App Store（iOS 版可在 Apple Silicon 运行） |
| PlayStation | PlayStation Store 搜索 |
| Xbox | Microsoft Store 搜索 |
| Linux / 其他 | 云·原神 `ys.mihoyo.com/cloud/` |

## 图片来源

广告主视觉使用**原神官方启动器**的 key art 与游戏图标（来自 `hyp-api.mihoyo.com` 的 `getGames` 接口，`hk4e_cn` → `display.background` / `display.icon`）。

**每次 `npm run build`（含 git 安装的 `prepare`）都会自动从官方接口拉取最新图 URL** 并打进 bundle，无需手动更新：

- 结果缓存到 `.art-cache.json`（gitignore），6 小时内重复构建直接复用，不重复请求。
- 拉取失败（断网/接口变更）时按 **缓存 → `src/client/assets.ts` 静态兜底** 依次回退；广告本身还有渐变兜底，不会显示成破图。
- 美术版权归 © miHoYo / COGNOSPHERE，此处仅用于个人整活性质的浮动广告。

### 为什么是「跳转页」而不是「自动下完」

浏览器会拦截非用户手势触发的静默下载，官方下载页也需要点一下「下载」按钮；而官方启动器接口 `hyp-api.mihoyo.com/hyp/hyp-connect/api/getGamePackages`（能返回最新版本与真实直链）没有 `Access-Control-Allow-Origin`，浏览器端 `fetch` 会被 CORS 拦截，且直链每个版本都变。所以本插件在浏览器侧只做设备检测 + 跳转官方页；若以后要做「直链自动下载」，应在宿主（Node）侧加一个代理去调启动器接口，再通过 Remote/RPC 暴露给浏览器。

## 开发

```sh
npm install
npm run build      # 产出 lib/index.js 与 lib/client.js
npm test           # 冒烟验证两个产物
npm run typecheck  # 仅类型检查
```

## 目录

```
src/index.ts           节点半（空 apply，供宿主 Loader 创建行）
src/client/index.ts    浏览器半 apply（注册 shell.overlay）
src/client/FloatingAd.tsx  广告组件（移动 + 悬停 + 点击）
src/client/platform.ts 设备检测 + 下载目标表
src/client/assets.ts   官方启动器美术资源 URL（主视觉 + 图标）
src/client/styles.ts   广告样式
build.mjs              esbuild 构建（node 半 + client 半）
cordis.patch.yml       bundle 补丁层
```
