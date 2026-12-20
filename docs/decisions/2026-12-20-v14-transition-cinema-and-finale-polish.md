# v14 转折页竖排同步高亮与世界级黑金动画 × Landing/序章/尾页深度精简与前景无裁剪修复

- **日期**：2026-12-20
- **范围**：`prototype/finale-poster.js`、`prototype/index.html`、`prototype/longscroll.html`
- **素材改动**：无（严格遵守 Append-Only / Versioned Assets 铁律，未覆盖或替换任何已有 PNG 文件）

## 背景与用户指令

1. **转折页全面重构**：放弃巨字整页滚动 + 独立尾部动画的两段式做法；缩小字号改为单屏居中**竖排文字**（从左到右分列、列内从上到下），随滑动呈**逐字高亮阅读**效果，并与更精美的黑金 SVG 主题动画（烟火 / 秋叶 / 月潮 / 暖阳）同步在一个页面内一次完成。
2. **Landing 首页精简与圆角修复**：内框四角原本的尖角方线改为与内框同心的 `17px` 圆角；去掉冗余副标题「把十二个月的光阴与步履 / 折进一卷可触摸的立体山河纸卷」与底部灰色脚注；修复前景裁顶。
3. **尾页深度精简与 8 城前景无裁剪修复**：
   - 修复杭州、武汉、重庆、长沙、成都、上海、广州、昆明等城市在尾页拱门展窗内前景 `l5` 被裁切顶部的问题。
   - 移除 `GRAND ARCHIVIST · 临门起飞型 P 人`、`MY 2026 FOOTPRINTS · 15 CITIES`、`林川的 2026 折行纸卷 · 48 天 / 36 晚` 等冗余灰字。
   - 将 `点邮票切换年度城市 · XXX` 去掉胶囊外框与底色，改为原 `MY 2026 FOOTPRINTS` 行规格的极简纯文字样式。
4. **序章构图调整**：主标题 `2026 / 你把 12 个月 / 折进了 15 座城` 改为贴近页面底部对齐，形成「上图、中空、底字」画廊海报留白；移除 `ARCHIVE 15 城` 圆形印章。

## 关键改动

### 1. 转折页单屏竖排逐字高亮 + 4 套世界级黑金意象 SVG（`index.html`）
- **单屏节奏**：`TR_S = 1360 / TR_STEP = 1180`（原 `2800 / 2520`），转折直达跳转点更新为 `t0 + 0.56 * slotS`。
- **居中竖排排版**：移除旧 `.tr-giant-*` 整列滚动结构；按逗号将标题拆分为左/右双列（`.tr-vert-col`，中置带菱形星点的鎏金竖线 `.tr-vert-divider`，右列下移 `34px` 形成错落节奏），单字 `30px` 衬线固定在屏幕中央不滚动，叠加 `.tr-vert-scrim` 保障亮区对比度。
- **同步高亮阅读（`readP = seg(p, 0.06, 0.78)`）**：未读字暗金低透（`opacity: 0.24`），当前阅读字炽亮香槟金白（`#FFFDF4`, `scale(1.16)`, 双层暖金光晕与 `.tr-vchar-glow` 背光绽放），已读字温润鎏金定格（`#EBC982`, `opacity: 0.88`）。
- **4 套全新多层矢量黑金动画（`buildClimaxSVG`）**：全程 `p: 0.04 → 0.92` 与文字高亮同步推进：
  - `fireworks`：24 颗星穹菱形金星 + 3 条抛物线升空光轨（`stroke-dashoffset`）+ 5 朵三层复合菊花垂柳烟火（弯曲下垂金柳丝、交替金朱射线、珠光尖端与花蕊晕）。
  - `autumn-leaves`：右上琥珀秋月光环 + 3 条书法风轨（`stroke-dashoffset`）+ 6 片带精细叶脉的银杏扇叶与五裂枫叶对角飘旋 + 金尘光点。
  - `ocean-tide`：同心星轨金环满月 + 9 条碎金波光倒影 + 5 层鎏金镶边雕塑海浪逐层涌升并错向微移。
  - `snow-to-sun`：6 枚六角分形树枝冰晶雪花缓落消融 + 32 束交替长短金芒的鎏金星盘暖阳缓缓升起。

### 2. Landing 同心圆角与文案精简（`index.html` + `longscroll.html`）
- `.landing-corner` 升级为 `24×24px` 并分别赋予 `17px` 方向圆角，与 `.landing-frame-outer::after`（`inset: 6px; border-radius: 17px`）同心严密咬合。
- 删除 `.landing-sub` 副标题与 `.landing-footnote` 底部灰字；`.landing-title-art` 微放大至 `66px`（`max-width: 316px`）。
- `.landing-art.la-fg` 改为 `height: auto; bottom: -10px; object-fit: contain;`，保留拱门内前景完整顶缘。

### 3. 序章「上图、中空、底字」重构（`index.html` + `longscroll.html`）
- 删除 `#ip4`（`ARCHIVE` 圆形章）节点、`.intro-stamp-badge` CSS 及 `introCards` / `applyNarrativeMode` 中引用。
- 顶部保留纸雕展台（`index.html` `.intro-paper-stack` 高 `306px`），底部新建 `.intro-bottom-group` 包裹主标题与滑动提示，中间自然留出 `229px` 呼吸空白。

### 4. 尾页深度精简与前景无裁剪修复（`finale-poster.js` + `index.html` + `longscroll.html`）
- **精简冗余信息**：移除 DOM 中 `.fc-tier-sub`、`.fc-arch-en`、拱门坐标、`.fc-solo-k`、`MY 2026 FOOTPRINTS` 及 `.fc-total-sub`；Canvas 海报同步移除 `tier.copy` 与 `totalSub`。
- **极简纯文字引导**：`.fc-wall-cta` 去除了胶囊边框与底色（`background: transparent; border: none;`），直接沿用原 `9px DINPro` 细字左对齐展示 `点邮票切换年度城市 · ${city.nameZh}`。
- **前景 `l5` 100% 不裁顶**：
  - DOM：`.fc-arch-stage` 增高至 `268px`，`.fc-arch-l4` 上移至 `bottom: 38px`，`.fc-arch-l5` 改为 `height: auto; bottom: -16px; object-fit: contain; z-index: 3;`（暗角遮罩 `z-index: 4`、文字 `z-index: 5`、内金框 `z-index: 6`）。
  - Canvas：`imgs.l5` 改用严格按宽等比缩放绘制，避免高前景被 `Math.max` 强行放大裁顶。

## QA 验收结果（Playwright `390×844 @2x`）

脚本：`.work/v14/qa_v14.py`（未纳入 Git）。

- **运行时健康**：`console_errors = []`、`page_errors = []`、`broken_imgs = []`。
- **Landing**：无 `.landing-sub` 与 `.landing-footnote`、四角圆角均为 `17px`、前景 `objectFit: contain`。
- **序章（Mode A/D）**：无 `ARCHIVE` 印章、`stackBottom = 370`、`headlineTop = 599`、`middleGap = 229px`。
- **转折页（Mode A 全 4 组）**：盛夏烟火 `p = 0.18 / 0.52 / 0.80` 三帧验证双列从左到右（`colLefts: [394, 519]`）、首字固定不滚动（`firstCharTop = 265`）、高亮计数递进 `3 → 11 → 17`；秋叶/月潮/暖阳 `svgOpacity = 1`。
- **尾页 8 城前景全检（杭州/武汉/重庆/长沙/成都/上海/广州/昆明）**：全部 `objectFit: contain` 完整无裁顶（五羊、长江大桥、断桥柳影、橙色橘子洲头、锦官竹影、外滩双灯柱、金马碧鸡坊悉数完整呈现）；零冗余灰字；`.fc-wall-cta` 无底无框；`btnClipped = False`（底距 `18px`）。
- **视觉拼图审阅**：已通过 `read_file` 人工核验 `.work/v14/sheet_v14_landing_intro.png`、`sheet_v14_transitions.png`、`sheet_v14_finale_1.png`、`sheet_v14_finale_2.png`、`sheet_v14_longscroll.png`。
