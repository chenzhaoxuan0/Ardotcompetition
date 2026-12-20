# v13 极简海报级排版升级（折行 2026）

- **日期**：2026-12-20
- **范围**：`prototype/cities-data.js`、`prototype/finale-poster.js`、`prototype/index.html`、`prototype/longscroll.html`
- **素材改动**：无（严格遵守 Append-Only / Versioned Assets 铁律，未覆盖任何图片或二进制文件）

## 背景与用户指令

根据 Owner 对 v12 实机画面的 5 项精细排版反馈：
1. 各页面主标题内的逗号全部改为换行（行内零逗号、无冗余末尾标点）。
2. 序章去掉 `23,860 km` 数据卡片容器与「不用地球仪……」说明段落，只突出核心视觉与主标题。
3. 城市历史文化展示句去除标点符号、逗号改换行、字号明显放大以饱满填充底部空间。
4. `到访 X 次 · Y 天 Z 晚` 角标从报头眉标移至整个城市页面的左下角（`left: 24px; bottom: 26px;`）。
5. 去除所有灰色副标签（`.metric-tag`，如「日均步数」「环西湖骑行」「单日暴走峰值」等无新增信息传达的装饰灰字），保留大号核心数字及必要单位（`18,420 步/日`、`31,420 步`、`18,400 步`）。

## 关键改动

### 1. 主标题去逗号改换行（5 套叙事模式全对齐）
- **序章 `introTitle` / `hook`**：首行 `2026` 以 `.intro-year-line`（`54px DINPro` 印泥朱）凸显，后接 2 行中文衬线主标题（`38px`），无逗号、无句号：
  - Mode A：`2026` / `你把 12 个月` / `折进了 15 座城`
  - Mode B：`2026` / `你用脚步` / `量过 27.5° 纬度`
  - Mode C：`2026` / `你为 3 种念头` / `买过车票`
  - Mode D：`2026` / `你只去了` / `2 座城`
  - Mode E：`2026` / `你只去了` / `1 座城`
- **尾页 `outro.title`**：将 Mode B/C/D/E 标题内逗号改为 `<br>`；`.outro-heading` 移除 `white-space: nowrap` 改为 `18px / line-height: 1.24` 双行清晰呈现，并将 `.fc-arch-stage` 微调至 `242px` 确保 `844px` 视口内底部按钮零裁切。

### 2. 序章精简画廊化重构
- `index.html`：移除 `#introLead`、`.intro-hero-stat`（`#introBigNum`、`#introBigUnit`、`#introLedger`）及未使用的 `renderIntroLedgerHTML()`；展台 `.intro-paper-stack` 由 `292px` 扩展至 `336px`（三张纸雕卡下移 `+16px`），与 3 行海报大标题构成饱满留白比例。
- `longscroll.html`：同步移除 `.intro-lead`、`.intro-stat`、`.intro-subrow`（保留 `mode.intro.sub` 数据源供 `#landingStats` 复用）。

### 3. 城市页 `L7` 排版重构与 CSS 特异性修复
- **发现并修复 v12 遗留特异性覆盖 Bug**：`index.html` 与 `longscroll.html` 中 6 套 `[data-typo="..."] .city-persona` 选择器此前把字号强行覆盖回 `14.5px–15.5px`；同时 `longscroll.html` 末尾第 645–650 行还存在一段旧版 `.city-persona { font-size: 18px; }` / `.metric-tag` 覆盖声明。本次全部清理并统一提升：
  - `heritage`：`city-name-zh 44px` / `city-persona 21.5px`（思源宋体，`lh 1.62`）
  - `jiangnan`：`city-name-zh 44px` / `city-persona 22.5px`（霞鹜文楷，`lh 1.58`）
  - `kinetic`：`city-name-zh 46px` / `city-persona 21px`（黑体，`lh 1.60`）
  - `deco`：`city-name-zh 44px` / `city-persona 21.5px`（黑体，`lh 1.62`）
  - `swiss`：`city-name-zh 42px` / `city-persona 21px`（黑体，`lh 1.60`）
  - `horizon`：`city-name-zh 43px` / `city-persona 21.5px`（黑体，`lh 1.62`）
- **无标点两行文化句**：全 15 城 `persona`（覆盖 Mode A/B/C/D/E 全部引用）改为 `\n` 分隔的零标点两行联句；`index.html` 的 `buildQuoteCharsHTML()` 与 `longscroll.html` 的 `citySceneHTML()` 均把 `\n` 直接转为 `<br>`。
- **`finale-poster.js` 安全兼容**：在 `renderFinaleCardHTML`、`renderPosterCanvas` 与 `buildShareCaption` 三处统一将 `\n+` 替换为空格，确保尾页单行拱门金句、1170×2080 海报与分享文案零生硬断行。
- **左下角 `.city-stay-footer`**：从 `.l7-eyebrow` 移出，挂载至 `.city-scene` 根层级 `left: 24px; bottom: 26px; z-index: 56;`，随场景淡入淡出。
- **去掉全部 `.metric-tag`**：单位直接并入 `metric`（`18,420 步/日`、`31,420 步`、`18,400 步`），全部删除 `metricTag` 属性与 `.metric-tag` DOM/CSS。

## QA 验收结果（Playwright `390×844 @2x`）

脚本：`.work/v13/qa_v13.py`（未纳入 Git）。

- **运行时健康**：`console_errors = []`、`page_errors = []`、`broken_imgs = []`。
- **序章（Mode A/B/D）**：无 `23,860`、无 `不用地球仪`、主标题无逗号、含 `<br>`、3 行 `38px` + `54px 2026` 舒展居中。
- **全 15 城 DOM 全检 + 6 城视觉抽检（北京/杭州/重庆/成都/上海/三亚）**：
  - `metricTagCount = 0`，`forbiddenLabelsFound = []`
  - `personaFontSize = 21–22.5px`，`estLines = 2`（全部零 3 行折行、零孤字）
  - `hasPunct = False`（零逗号/句号）
  - `stayLeft = 24px`，`stayBottom = 26px`，与 `city-persona` 垂直间距 `36–43px`（`longscroll.html` 北京 `60px`）
- **尾页（Mode B/C/D）**：标题均无逗号、双行 `45px` 高度清晰可见，`btnClipped = False`（底距 `18px`），卡内拱门单行金句 `\n` 已自动转空格。
- **视觉拼图审阅**：已通过 `read_file` 人工核验 `.work/v13/sheet_v13_intro_cities.png`、`sheet_v13_more.png`、`sheet_v13_longscroll.png`。
