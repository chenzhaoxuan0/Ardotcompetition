# 2026-12-30 开源素材白名单（prototype 运行依赖最小集）

> 背景：项目开源到 GitHub 前，按 Owner 要求「只上传与 `prototype/index.html` 打开查看有关的素材，社媒成片等额外素材不传」，控制仓库体积并确保 clone 后可直接打开原型。

## 审计方法
- 扫描 `prototype/index.html`、`prototype/longscroll.html` 及被引用的运行时 JS（`cities-data.js` / `city-toys.js` / `figurine-3d.js` / `finale-poster.js` / `hooded-companion.js` / `mascot-choreography.js` / `theme-engine.js`）中的素材路径引用，并排查动态拼接引用（0 处）。
- 结果：运行时实际引用 **83 个文件 / 30.79 MB**（`prototype/assets/cities/` 82 张 + `prototype/assets/branding/landing_title_zhexing2026_v1.png`），缺失 0 个。

## 入库 / 排除规则（`.gitignore` 第 4 节白名单）
- **入库（83 个）**：仅上述运行时引用的城市图层与品牌标题图（逐文件白名单）。
- **不入库**：`_raw/`（154 MB）、`companion/`（45 MB）、`qa/` 与 `qa_*.png`、城市旧版本图层（10 MB）、`prototype/social/` 的 mp4/png（123.9 MB）、`docs/assets/`、`ref/`、`.work/`、`*.zip` 等。
- 修正：原 `.gitignore` 的 `assets/` 会匹配任意层级的 assets 目录，已改为根级 `/assets/`；`prototype/assets/**` + `!prototype/assets/**/` 放行目录遍历，末尾逐文件否定规则放行白名单。

## 验证
- 干净导出（`git archive HEAD`）后统计：`prototype/assets` 仅 83 个文件 / 30.79 MB；`_raw/`、`companion/` 不存在；`prototype/social/` 仅留 README.md 与 chapters.json。
- 无头 Chrome 打开导出目录的 `prototype/index.html` 与 `prototype/longscroll.html`（390×844，`file:///`）：首屏图片 93 张全部正常，83 个白名单素材逐一加载 0 失败，控制台错误 0、页面异常 0、失败请求 0。
- 提交后仓库追踪文件总大小约 **34.12 MB**。

## 状态
- 相关提交：`1c4738a`（素材白名单）、`449f51e`（文档口径）。
- GitHub 仓库 `chenzhaoxuan0/Ardotcompetition` 已创建（公开、空仓库），**尚未 push**（按 Owner 指示等待确认）。
