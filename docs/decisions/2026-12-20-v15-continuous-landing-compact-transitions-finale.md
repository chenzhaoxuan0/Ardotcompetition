# v15 尾页去英文化与模式标识 × 转折页竖排紧凑化 × Landing 滑动/点击双开启连续长卷

- **日期**：2026-12-20
- **范围**：`prototype/finale-poster.js`、`prototype/cities-data.js`、`prototype/index.html`、`prototype/longscroll.html`
- **素材改动**：无（严格遵守 Append-Only / Versioned Assets 铁律，未覆盖任何已有图片或二进制文件）

## 背景与用户指令

1. **尾页去标识、去英文化、精简标题**：
   - 去掉 `MODE A · 四季折痕全量结语` 与右上角 `MODE A · FINALE` 等全部模式标识。
   - 去掉 `TIER XV+` 等英文等级代号，仅保留纯中文成就徽章（如 `顶级成就 · 15城以上`）。
   - 主标题「有人替你记得这一年」精简为「记得这一年」。
2. **转折页竖排文字紧凑化**：收紧上下字距与左右两列间距，阅读连贯省力。
3. **Landing 支持直接滑动与点击双开启**：将 Landing 真正并入连续长卷滚动时间轴，不用必须点按钮，直接上滑/滚轮即可丝滑滑入序章，反向滚动可滑回封面。

## 关键改动

### 1. 尾页标识与文案清理
- `prototype/finale-poster.js`：DOM `.fc-tier-pill` 与 Canvas 导出海报两处均移除 `tier.tierCode`，仅渲染中文 `tier.badge`（如 `顶级成就 · 15城以上`）。
- `prototype/cities-data.js` & `prototype/longscroll.html`：Mode A `outro.title` 统一由 `有人替你记得这一年` 改为 `记得这一年`。
- `prototype/index.html` & `prototype/longscroll.html`：删除 `.outro-kicker` 节点与样式；`.outro-top-row` 改居中对齐，`.outro-heading` 提升至 `20px`；进入尾页时右上角 `#topRightMeta` / `#brandRight` 置空，不再显示 `MODE A · FINALE` 或 `MODE A · 四季折痕`。

### 2. 转折页紧凑竖排（`index.html`）
- `.tr-vert-stage`：`gap: 42px → 16px`（两列紧凑并置）。
- `.tr-vert-col`：`gap: 9px → 2px`（上下字距自然紧凑）；右列错落 `margin-top: 34px → 20px`。
- `.tr-vert-divider`：`height: 148px → 112px; margin-top: 10px`。
- `.tr-vchar`：`40×40px / 30px → 34×32px / 27px`。

### 3. Landing 融入连续滚动时间轴（`index.html` + `longscroll.html`）
- **`index.html`**：
  - 新增 `LANDING_END = 760`，`INTRO_END = LANDING_END + 660`、`CITIES_START = LANDING_END + 500`。
  - `.landing-screen` 设置 `pointer-events: none` 并取消 CSS 离散过渡，改为在 `updateStage(y)` 中由滚动 `y` 连续驱动位移、缩放、透明与 `ThemeEngine.blendThemes(landing, intro, ...)` 配色渐融；`#btnStartReport` 保留 `pointer-events: auto` 并绑定 passive `wheel` 透传，悬停在按钮上也可滚轮直滑；`landOut >= 0.35` 自动添加 `.is-gone` 关闭按钮点击。
  - **顺手修复关键交互 Bug**：Playwright 实机点击测试捕获隐藏状态 `#posterModal` 内的 `#btnDownloadPoster`（因 `.btn-save-poster` 曾显式声明 `pointer-events: auto`）越权拦截 `#btnStartReport` 点击事件；已移除 `.btn-save-poster` 与 `.fc-stamp-btn` 上多余的 `pointer-events: auto`，确保模态框关闭时零拦截。
- **`longscroll.html`**：
  - 新增 `LANDING_LEN = 1.00 * H`，`SLOTS_START = LANDING_LEN + INTRO_LEN`，将 `#landingScreen` 上滑离场与 `#introScene` 浮现编入 GSAP `master` 主时间轴；点击 `#btnStartReport` 通过 Lenis 平滑滚动至 `LANDING_LEN`，直接滑动则无缝连续过渡至序章。

## QA 验收结果（Playwright `390×844 @2x`）

脚本：`.work/v15/qa_v15.py`（未纳入 Git）。

- **运行时健康**：`console_errors = []`、`page_errors = []`、`broken_imgs = []`。
- **`index.html` 真实滚轮连续滑动与点击**：
  - 鼠标滚轮 `+380px`：`y = 379`，`introOp = 0.82`，`bgMid = #7c716a`（黑金向暖宣纸连续插值）。
  - 鼠标滚轮 `+760px`：`y = 760`，`landingVisible = false`，`introOp = 1`，`bgMid = #F8EFE2`。
  - 鼠标滚轮 `-760px`：`y = 2`，`landingVisible = true`（可无缝滑回封面）。
  - 实机点击 `#btnStartReport`：`y = 760 === LANDING_END`，`introOp = 1`（修复拦截后一次通过）。
- **紧凑竖排转折页**：`colCenterDist = 67px`、`charW = 34px`、`charH = 32px`、`colRowGap = 2px`。
- **尾页清理（双端全过）**：`topMeta / brandRight = ""`、`hasModeA = false`、`hasFinale = false`、`hasTierEn = false`、`titleText = "记得这一年"`、`tierPillText = "顶级成就 · 15城以上"`。
- **`longscroll.html` 连续滑动 + 尾页复核**：真实滚轮 `+844px` 进入序章（`introOp = 0.8186`, `landGone = true`）；尾页直达复核通过（[ls_outro_verified.png](../../.work/v15/ls_outro_verified.png)）。
- **视觉拼图审阅**：已通过 `read_file` 人工核验 `.work/v15/sheet_v15.png` 与 `.work/v15/ls_outro_verified.png`。
