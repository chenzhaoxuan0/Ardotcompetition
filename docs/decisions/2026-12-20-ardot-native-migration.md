# 决策与交付记录：原型 v15.1 原生分层迁移至 Ardot（2026-12-20）

> **触发**：Owner 要求「把当前文件夹下设计好的原型，迁移到 Ardot 上，比赛用」。
> **目标文件**：`cocraft://localhost/file/760081516096276`（Ardot 本地 MCP `http://127.0.0.1:50501/api/v1/mcp`）。
> **适用对象**：本工作区全部协作 Agent（Antigravity / ZCode / MCode / Manager Bot）。

---

## 一、Owner 拍板的两项决策（2026-12-20 晚）

| 决策点 | 选择 | 说明 |
| --- | --- | --- |
| 迁移方式 | **原生分层重建** | 拒绝整图贴图 / HTML import；用 `batch_edit` 逐层 `Insert` 文本、Frame、渐变、图片填充，保证 100% 图层拆分、语义命名 |
| 既有内容处置 | **删除清空** | 文件内原有 3 份重复的 Landing HTML import 产物（432 个无名 Frame、0 图片）全部 `D()` 删除，Page 1 复用重命名 |

其余执行细节（字体映射、间奏插画转 PNG、Page 4/5 排布）由执行 Agent 自决，不再打扰 Owner。

---

## 二、最终 Ardot 文件结构（5 个 Page）

| Page | 名称 | 页面节点 ID | 内容根节点 | 尺寸 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | `01_作品总览与重构映射` | `0:1` | `3:1633` | 1440×1024 | 封面总览海报 + 原稿文字要点映射 + 五页导览 |
| 2 | `02_连续长卷主稿_折行2026` | `3:1` | `3:255` | 390×18568 | 连续长卷主稿 Frame，22 屏（idx × 844px） |
| 3 | `03_设计规范与15城资产矩阵` | `3:1708` | `3:1910` | 1440×1390 | 15 城 5 阶纸色矩阵（Mode A 顺序）+ 九层图层栈 + 黄金线 y=322 示意 + 排版角色表 |
| 4 | `04_纸偶旅伴自定义组件库` | `3:2126` | `3:2127` | 1440×1270 | 旅伴工坊面板实拍 + 4 套 AvatarPalette（3D 实渲）+ 7 槽位矩阵（11,520 组合）+ 渲染规格 |
| 5 | `05_微观动效三态分镜与参数板` | `3:2269` | `3:2858` | 1440×2180 | 北京三态分镜（A/B/C）+ S 形变速轨迹点阵 + 重庆/杭州三态与旋钮 + 原生甘特 + 分层参数表 |

**Variables**：变量集合 `ZHEXING2026`，251 个变量（来自 `docs/design-tokens.json` 的 `applyVariablesPayload`，转为 COLOR / FLOAT / STRING / BOOLEAN），整卷换色改一处即可。

### Page 2 长卷 22 屏索引（主 Frame `3:255`，每屏 390×844，y = idx × 844）

| idx | 名称 | 节点 ID |
| --- | --- | --- |
| 00 | 封面 · Landing | `3:304` |
| 01 | 序章 · 折行纸卷 | `3:339` |
| 02 | 01 北京 PEK | `3:361` |
| 03 | 02 杭州 HGH | `3:280` |
| 04 | 03 武汉 WUH | `3:385` |
| 05 | 间奏 01 · 春→夏 | `3:1508` |
| 06 | 04 重庆 CKG | `3:832` |
| 07 | 05 长沙 CSX | `3:854` |
| 08 | 06 成都 CTU | `3:874` |
| 09 | 间奏 02 · 夏→秋 | `3:1519` |
| 10 | 07 上海 SHA | `3:954` |
| 11 | 08 南京 NKG | `3:975` |
| 12 | 09 西安 XIY | `3:998` |
| 13 | 间奏 03 · 秋→海岸 | `3:1530` |
| 14 | 10 深圳 SZX | `3:1053` |
| 15 | 11 广州 CAN | `3:1074` |
| 16 | 12 厦门 XMN | `3:1095` |
| 17 | 间奏 04 · 雪→晴阳 | `3:1541` |
| 18 | 13 昆明 KMG | `3:1357` |
| 19 | 14 哈尔滨 HRB | `3:1381` |
| 20 | 15 三亚 SYX | `3:1405` |
| 21 | 尾页 · 记得这一年 | `3:1424` |

---

## 三、实现方式（可复现）

1. **几何来源**：Playwright 打开 `prototype/index.html`，按 `window.__PREVIEW_DEBUG.jumpSlot(i, 0.64)` / `jumpCity(id, 0.64)` / `snapAt(y, 1.2)` 定格每屏，读取 `#phoneScreen` 相对坐标的 imgs / texts / boxes / svgs 与 computed style，落盘 `.work/dom-dumps/*.json`。
2. **写入**：`batch_edit` 脚本内 `I(parent, props)` 逐层 Insert；图片先建占位 Frame 再 `upload_images` 批量挂载（每批 ≤6 张稳定）；文字用 `text_props`，字体按 DOM 实测映射至 Ardot 可用字体（Source Han Serif SC / Source Han Sans SC / Huiwen-mincho / LXGW WenKai / DINPro / Smiley Face → Smiley Sans / FZXiaoBiaoSong-B05T 等）。
3. **渐变**：CSS `color(srgb …)`、无角度 / `to top` 的 `linear-gradient` 在 `.work/ard_lib.py`、`ard_grad.py` 归一化为 Ardot `GRADIENT_LINEAR`（渐变 stop 带 alpha，SOLID fill 的 alpha 独立为 `opacity`）。
4. **间奏插画**：4 屏间奏的 `.tr-climax-svg` 直接 Insert SVG 会报 `degenerate geometry`，改由 Playwright 渲染为透明 PNG（`.work/transition_art/{tid}_art_v1.png`），作为单图片图层「间奏/金箔转场插画 · 穹顶与意象」承载；文案、竖排、背景渐变仍为原生图层。
5. **Page 4/5 的图像来源**：均为原型**实时渲染 / 同源实拍**——3D 手办为 `?mascot=1` 的 WebGL 实时截帧（四套纸色 + 脱帽态）；动效三态为 390×844 @2x 滚动定格（北京/重庆/杭州 × A p=0.06 / B p=0.48 / C p=0.86）。其余色板、矩阵、甘特、轨迹点阵、参数表全部为 Ardot 原生图层与文本。
6. **构建脚本**：`.work/`（被 `.gitignore` 排除，不入库）：`ard_lib.py`、`extract_all_states.py`、`screen_city.py`、`screen_generic.py`、`build_all.py`、`build_page4.py`、`build_page5.py`、`build_fade.py`、`cap_workshop_clean.py`、`cap_motion.py` 等。

---

## 四、过程中修复的问题（均已截图核验）

- 封面：删除被遮挡的重复顶栏（旧 `3:311` 圆点、旧 `3:324` brand、旧 `3:325` MODE A 标签，已随重建不复存在）。
- 序章主标题改为「你把 12 个月\n折进了 15 座城」，y=674.7 / 行高 52，并重排子节点顺序（背景 → 图片 → 文本）。
- 尾页 83 个子节点重排：拱窗图片置底、scrim 与印章环其上；间奏竖排诗句按 x±12 聚类重排为 2 列。
- 全部 21 屏 top 栏 brand 文本 x 24 → 36，与印泥朱徽点分离（原型 `.brand-pill::before` 圆点由 DOM 单独测出）。
- **15 城新增「L5 前景底部渐隐」层**：原型 `.pc-fg / .pc-fg-split` 有 `mask-image` 底部 40px 渐隐，Ardot 无 mask，导致厦门等城主地标底边露出 7px 硬边；按每屏 L5 底边向上 40px 插入 4 段渐变透明帧（纸底色 alpha 0 → 0.45 → 1 → 1）还原渐隐。
- Page 3 重建（`3:1910`）：修正脚注压色块、图层栈示意图溢出到下一节、页脚超出画布高度；15 城矩阵改为与长卷一致的 Mode A 排序。
- Page 5 重建（`3:2858`）：修正 02/03 节标题与 03 图例重叠、甘特视差 k 标签被退场条遮住；甘特图例并入说明行。

---

## 五、验证记录（Ardot `capture_screenshot` 目检）

- Page 1 总览（`3:1633`）✅；Page 3 规范（`3:1910`）✅；Page 4 组件库（`3:2127`）✅；Page 5 分镜（`3:2858`）✅。
- Page 2 全部 22 屏均截图目检通过：封面、序章、尾页、4 间奏、15 城逐屏（含渐隐层与 brand 位置）。

---

## 六、与 `design-spec-v1.md` §4 的偏差说明（如实记录）

1. **Page 2 内容以原型 v15.1 Mode A 实际 22 屏为准**：原型中「幕一 旅伴工坊」是全屏交互遮罩（非滚动槽位），分享卡（Poster Modal）亦为尾页弹层，因此长卷流内不含独立工坊屏与分享卡屏；工坊组件系统单列 Page 4。
2. **Page 3 名称** 采用任务简报中的 `03_设计规范与15城资产矩阵`（设计规范文档旧称 `03_城市剪纸原则与15城资产矩阵`）。
3. **Page 4 组合数** 以原型运行实测为准：7 槽位 = 4 配色 × 5 兜帽（含脱帽）× 4 发型 × 3 表情 × 4 雨衣 × 3 鞋履 × 4 随身物 = **11,520**（旧文档 2,304 为未含脱帽的 6 槽位口径）。
4. **间奏插画** 以透明 PNG 单图层承载（见三.4）；文案与版式仍分层。
5. **未做**：`design.md`（BONUS ①）与社媒录屏（BONUS ②）不属于本次迁移范围。
