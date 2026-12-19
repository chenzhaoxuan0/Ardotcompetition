# 设计 Token 变量集说明（`design-tokens` v1.0）

> **状态**：✅ 合稿前置定稿（2026-12-16，供 Ardot `apply_variables` 直接落地 + Web 原型/矢量重绘共用）
> **机器可读唯一数值源**：[design-tokens.json](design-tokens.json)（251 个变量；本文档只做解释，**数值冲突时以 JSON 为准**）
> **再生成方式**：`python scripts/generate_design_tokens.py`（纯本地：读 `docs/research/city-landmarks.json` + `prototype/longscroll.html`，无网络、无画布操作）
> **上游依据**：[city-landmarks.json](research/city-landmarks.json)（palette/纹理唯一数据源）、[city-design-principles.md](city-design-principles.md)（5 阶明度梯与 9 层栈）、[motion-spec-v1.md](motion-spec-v1.md)（S/STEP/重叠数学）、[design-worker-playbook.md](design-worker-playbook.md) §0（12 工具形态与变量类型）、[city-landmarks-atlas.md](research/city-landmarks-atlas.md) §0.3（相邻主色 Δhue≥25° 校准）、[style-conversion-research.md](research/style-conversion-research.md)（html_to_ardot + 绑 Token 管线）

---

## 0. 一页速览

| 项 | 结论 |
| --- | --- |
| 变量集名 | `ZHEXING2026`，仅 1 个模式 `Light`（**无 Dark 变体**，理由见 §6） |
| 变量总数 | **251** = COLOR 115 + FLOAT 69 + BOOLEAN 33 + STRING 34 |
| 全局 Token | 71 个 = COLOR 10 + FLOAT 54（4 档明度梯默认 + 9 个 stagger + 2 个滚动数学 + 9 间距锚点 + 5 圆角 + 4 动效档 + 5 纸纹/层透明度 + 16 字号）+ BOOLEAN 3 + STRING 4；行高 6 档在 JSON `global.lineHeights`（画布文本属性，不入变量集） |
| 每城 Token | 15 城 ×（7 COLOR + 1 FLOAT + 2 BOOLEAN + 2 STRING）= 180 个 |
| 投影 | 9 个 `PaperShadow/*` 预设（走 `ApplyStyles`，不占变量数） |
| 层级映射 | 10 层（L0–L7 含 L0.5/L5.5）z 序、锚框、透明度、投影引用 → JSON `layerProfile`，细则见 [layer-assembly-spec.md](layer-assembly-spec.md) |
| 相邻主色防撞 | 沿 owner 评审版 Mode A 长卷顺序复验：15 对全过（其中北京→重庆 Δhue 24°，按 atlas「明度差显著」条款通过，ΔL=10pp，见 §7） |
| 素材映射 | **82 张**在用 PNG 逐张校验存在，0 缺失（基线 v4+P0-2，2026-12-17；口径 = longscroll.html CITIES.assets 全集） |

---

## 1. 变量命名规范（对齐 Ardot COLOR / FLOAT / BOOLEAN / STRING）

```
zx/<scope>/<group>/<name>
```

- **`zx`**：品牌前缀（折行 ZHEXING），避免与画布里其他变量集撞名。
- **`<scope>`**：`global` ｜ 城市数据源 id（`beijing` … `sanya`，共 15 个，取自 `city-landmarks.json` 的 `cities[].id`）｜ `avatar`（纸偶旅伴预留）。
- **`<group>`**：`paper`（纸色阶）/ `ui`（城市 UI 色）/ `ladder`（明度梯）/ `texture`（纸纹）/ `flags`（布尔）/ `fs`（字号）/ `lh`（行高）/ `radius`（圆角）/ `space`（间距锚点）/ `dur`（动效时长）/ `stagger`（入场延迟）/ `layer`（层透明度）/ `ribbon`（轨迹线）/ `grain`（纸纹强度）/ `motion`（滚动数学）/ `font`（字体族）。
- **类型对应**（与 `apply_variables` 一致）：
  - **COLOR**：hex（`#F7F1E3`）或 rgba 字符串（`rgba(31,28,24,0.10)`，Ardot COLOR 允许 alpha）。若实机要求 `{r,g,b,a}` 对象格式，用 §9 的 helper 转换。
  - **FLOAT**：px / ratio / local-p（motion-spec 的单城进度单位）/ 百分点（ladder shift）。
  - **BOOLEAN**：如 `zx/chongqing/flags/fg-split`。
  - **STRING**：字体族名、纸纹标识与描述、仅作标识用途，不参与渲染计算。
- **命名红线**：变量名一旦在画布绑定后不得改名（改名 = 断链）。新增只允许追加，不允许复用旧名换义（对齐素材 Append-Only 铁律的精神）。

---

## 2. 全局 Token（15 城共享）

### 2.1 色彩（10 个 COLOR）

| 变量名 | 值 | 角色 | 红线 |
| --- | --- | --- | --- |
| `zx/global/paper/base` | `#F7F1E3` | 全卷暖宣纸底（L0），永不留白断层 | 单城不得改底色 |
| `zx/global/paper/card` | `#FDFBF5` | 纸片卡 / 高光纸面 | — |
| `zx/global/paper/backdrop` | `#E7DFD0` | 舞台外底（仅展示壳，非画布内） | — |
| `zx/global/ink/primary` | `#1F1C18` | 主文字 | 禁纯黑 `#000` |
| `zx/global/ink/secondary` | `#595248` | 次文字 / 注脚 | — |
| `zx/global/ink/tertiary` | `#8C8375` | 三级弱文字（等宽小字） | — |
| `zx/global/ink/line` | `rgba(31,28,24,0.10)` | 分隔线 / 描框 | — |
| `zx/global/accent/stamp` | `#C83E2B` | **全卷唯一跨城强调色**（印泥朱）：S 形轨迹线 / 邮戳 / 序号 / 关键数据标点 | 不混入地标主体 |
| `zx/global/accent/stamp-24` | `rgba(200,62,43,0.24)` | 印泥朱 24% 描边（独白胶囊） | — |
| `zx/global/shadow/ink` | `#1C1916` | 统一影色（带 2–3% 暖偏炭墨，rgb 28,25,22） | 禁纯黑纯灰影 |

### 2.2 纸层明度阶梯（4 档默认 + 每城微调）

默认档心（`zx/global/ladder/{deep|hero|mid|far}-l`）：**deep 0.38 / hero 0.47 / mid 0.61 / far 0.80**，相邻阶 ΔL 规范 8–15 个百分点。

每城从 `palette.primary` 出发按以下**确定性算法**推导（已写入 JSON `cities[].ladder`，含 shiftL 微调值）：

1. `hero` = `palette.primary` 原值不动（主锚点主纸色）；
2. 微调值 `shiftL`（百分点）= `heroL − 47`，记录为 `zx/<city>/ladder/shiftL`（FLOAT），用于 Page 3 Token 表展示与回溯重算；
3. `deep` = 同色相，`L = heroL − 11pp`（夹在 20%–44%）；`mid` = 同色相降饱和 8%，`L = heroL + 13pp`（夹在 54%–80%）；`far` = **色相向冷灰漂移 8°**（沿色相环最短路径靠近 210° 冷轴）、降饱和 20%，`L = heroL + 32pp`（夹在 76%–88%）；
4. 单调性修复：保证 `deep < hero < mid < far` 且相邻 ΔL ≥ 4pp。

> **落地对象说明**：82 张在用位图素材本身已按同一 5 阶生成（基线 v4+P0-2），Token 的直接消费者是 ① 矢量重绘层（`html_to_ardot` 导入的 SVG 填色）、② 全局矢量层（L0.5 轨迹线 / L5.5 纸偶 / 画布标注）、③ Page 3 Token 变量表、④ 合稿后的裸色值校验基准。

### 2.3 文字层级

主文字 `ink/primary`（城市大名 / persona / 主数字）→ 次文字 `ink/secondary`（注脚 / 「那一天」记录 / 章节眉标）→ 三级 `ink/tertiary`（品牌条 / 页脚）。每城另有 `zx/<city>/ui/ink` 供随城色强调文字（取 owner 评审原型实值，见 §4）。

### 2.4 字体与字号档（16 个 FLOAT `fs/*`）

字体（STRING，开工前 `GetAvailableFonts` 校验，缺字按备选顺序回退）：
- `zx/global/font/serif` = `Source Han Serif SC`（标题 / 城市大名；备选 Noto Serif SC → Songti SC）
- `zx/global/font/sans` = `MiSans`（正文；备选 HarmonyOS Sans SC → Source Han Sans SC → PingFang SC）
- `zx/global/font/mono` = `DIN Alternate`（数据 / 坐标；备选 Geist Mono → Fira Code → Consolas）

字号角色档（scope=city 的 8 个为 15 城 L7 区必用；其余仅限定场景使用）：

| 变量 | px | 字族/字重 | 行高 | 用途 |
| --- | --- | --- | --- | --- |
| `zx/global/fs/caption-mono` | 10 | mono 500 | — | 品牌条 / 页脚小字 |
| `zx/global/fs/chapter-tag` | 10.5 | mono 400 | — | 城市章节眉标 |
| `zx/global/fs/meta-mono` | 11 | mono 400 | — | 档案坐标条 / 停留天数小签 |
| `zx/global/fs/note` | 12 | sans 400 | 1.42 | 主数字换算注脚 |
| `zx/global/fs/body` | 12.5 | sans 400 | 1.53 | 「那一天」两条记录 |
| `zx/global/fs/whisper` | 13 | serif 600 | 1.45 | 跨城轨迹独白胶囊 |
| `zx/global/fs/lead` | 13.5 | sans 400 | 1.70 | 序章导语（scope: intro） |
| `zx/global/fs/persona` | 14 | sans 500 | 1.45 | 一句话城市切面 |
| `zx/global/fs/unit` | 17 | mono 700 | — | 单位 / 年份角标 |
| `zx/global/fs/metric` | 25 | mono 700 | 1.10 | 每城 1 个主数字 |
| `zx/global/fs/hook` | 29 | serif 700 | 1.42 | 开篇主张句（scope: intro） |
| `zx/global/fs/city-name` | 34 | serif 700 | 1.10 | 城市中文大名 |
| `zx/global/fs/hero-number` | 58 | mono 700 | 1.00 | 序章总里程（scope: intro） |
| `zx/global/fs/brand-cn` | 60 | serif 700 | 1.00 | 「折行」品牌字（scope: intro） |
| `zx/global/fs/im-stat` | 62 | mono 700 | 1.00 | 间奏之最大数字（scope: intermezzo） |
| `zx/global/fs/im-glyph` | 96 | serif 700 | 1.12 | 间奏巨字「憾」（scope: intermezzo） |

> **与 city-design-principles.md §2.7 的关系**：v1 文档锁的是 6 档抽象值（11/13/15/20/28/36）；owner 评审版原型已细化为上表 16 个角色档（城市名 34px、主数字 25px 等）。**画布文字一律按本表**，差异属 v2 迭代非冲突，v1 文档的 6 档作为「档位思想」保留。

### 2.5 行高 / 线宽 / 圆角 / 间距

- **行高**（6 档，JSON `global.lineHeights`，画布文本属性直接按值使用）：tight 1.10（大名）/ heading 1.20 / whisper 1.45 / body 1.53 / relaxed 1.65（中文正文规范值）/ loose 1.70。
- **线宽档**（FLOAT）：纸厚内高光与暗边 **1px**（几何偏移裁切条实现，禁 2px 纯黑描边）；`ribbon` 基线残段 **1.3px**（dash 2-6，透明度 0.16）、活跃段 **1.5px**（dash 5-5，透明度 0.62）；纸偶暖白切纸边 **1.5px**；虚线相框 **1.5px**。
- **圆角**（5 个 FLOAT `radius/*`）：xs 4（停留小签）/ sm 6（纸片卡·印章·矢量组件）/ md 10（虚线相框）/ frame 30（桌面端展示壳外框）/ pill 99（独白胶囊）。
- **间距锚点**（9 个 FLOAT `space/*`）：`page-margin` 24px（版心 342px）、`l7-top` 566px（L7 顶边，严禁上越）、`l7-width` 342px、**`gold-y` 322px（38.2% 黄金分割线，L4 视觉重心）**、`meta-top` 66px、`whisper-top` 498px、`l5-top` 422px、`overlap-l23-l4` 0.15（中景↔主锚水平咬合比，允许 0.10–0.20）、`embed-l5-l4` 0.14（前景压主锚下缘比，允许 0.10–0.18）。

### 2.6 动效时长档（4 个 FLOAT `dur/*`，与 motion-spec-v1 100% 同源）

| 变量 | local-p | 区间 | 参考秒数* | 缓动 |
| --- | --- | --- | --- | --- |
| `zx/global/dur/enter` | 0.34 | 0.00–0.34 | 0.67s | `cubic-bezier(0.16, 1, 0.30, 1)`（纸片软着陆） |
| `zx/global/dur/stay` | 0.30 | 0.34–0.64 | 0.59s | 各层 `−k×28px` 景深微漂移 |
| `zx/global/dur/exit` | 0.28 | 0.66–0.94 | 0.55s | `cubic-bezier(0.55, 0, 1, 1)`（ease-in 离场） |
| `zx/global/dur/overlap` | 0.12 | 0.82–0.94 | 0.24s | 双城无缝重叠窗口 |

\* 参考`600 px/s`（60fps 录屏步进 10px/帧）换算；`S=1182px / STEP=969px / 重叠 142px` 同步入库（`zx/global/motion/S|STEP`）。入场 stagger 默认（9 个 `zx/global/stagger/*`）：l1 0.000 / l2 0.030 / l3 0.055 / l4 0.080 / l5 0.100 / l6 0.180 / l7 0.200（文字逐行 +0.030（`l7LineStep`），行长 0.110（`l7LineDur`））；逐城性格覆盖见 JSON `cities[].motion`（北京对称收紧、重庆外弧 ±5°、杭州 ×1.10 舒缓等）。

### 2.7 纸厚边与投影（`ApplyStyles` 预设，不占变量数）

纸厚边统一公式：**左上受光 1px 内高光 = 主色提亮 28% @70% 不透明度；右下 1px 暗边 = 主色压暗 18%**。矢量层用几何偏移布尔裁切条表达（跨软件无损），严禁图层内发光滤镜与 2px 纯黑描边。

投影 9 档（光源统一左上 45°，`dx=0`，影朝右下；影色一律 `#1C1916`）：

| 预设 id | dy / blur / alpha | 应用层 |
| --- | --- | --- |
| `PaperShadow/Far` | 2 / 5 / 0.08 | L1 远层 |
| `PaperShadow/Mid` | 5 / 10 / 0.16 | L2 / L3 中景 |
| `PaperShadow/Hero` | 10 / 18 / 0.22 | L4 主锚点 |
| `PaperShadow/HeroContact` | 2 / 3 / 0.18 | L4 可选第二层（Ardot 叠加出双层影；Web 单层等效） |
| `PaperShadow/Foreground` | 7 / 14 / 0.18 | L5 前景 |
| `PaperShadow/Flying` | 4 / 7 / 0.16 | L6 飞行元素 |
| `PaperShadow/CableCar` | 5 / 8 / 0.26 | L6 长江索道轿厢专用 |
| `PaperShadow/UI-Float-Soft` | 6 / 18 / 0.08 | 跨城独白胶囊 |
| `PaperShadow/UI-Float-Card` | 8 / 18 / 0.14 | 序章纸片卡 |

> **数值主从**：本表为 owner 评审原型实值。style-conversion-research §2.1 与 principles §2.2 的 v1 参考值（如 Hero `0 7 16 @0.17`）归档不再使用；**同一画布严禁混用两套投影数值**。信息文本区仍遵守 K2：0 阴影，仅浮层（胶囊/纸片卡）用 UI-Float 两档。

### 2.8 纸纹（L0 全卷共享）

`zx/global/grain/strength` = **0.05**（multiply 正片叠底，允许 0.03–0.06），`flags/grain-enabled` = true；`texture/global` = `warm-xuan-fiber`。**单城素材与 SVG 严禁内嵌噪点滤镜（`feTurbulence`）或位图纸纹**——全卷顶层只叠一张共享纸纹，这是防「每城质感不一像素材拼贴」的硬规则（R:I4）。

---

## 3. 每城专属 Token（15 城 × 12 个）

每城变量结构（完整数值见 JSON `applyVariablesPayload`，逐城明细见 `cities[]`）：

| 组 | 变量 | 来源 |
| --- | --- | --- |
| 纸色阶 ×4 | `zx/<id>/paper/{deep\|hero\|mid\|far}` | `palette.primary` + §2.2 算法推导 |
| 点缀色 | `zx/<id>/paper/accent` | `palette.accent`（覆盖面积 ≤8%，仅宝顶/窗灯/标志小符号） |
| UI 色 ×2 | `zx/<id>/ui/{accent\|ink}` | owner 评审原型实值（章节眉标圆点 / 随城色强调文字） |
| 明度微调 | `zx/<id>/ladder/shiftL` | §2.2 算法第 2 步 |
| 布尔 ×2 | `zx/<id>/flags/{fg-split\|l6-enabled}` | 是否左右对推前景（杭州/厦门/三亚 true）；是否有飞行元素（北京/重庆/杭州/武汉/昆明 true） |
| 纸纹 ×2 | `zx/<id>/texture/{id\|label}` | `palette.paperTexture`（label 保留原描述，id 为机器标识） |

### 3.1 15 城纸色总表（按长卷上卷顺序）

| 槽 | 城 | shiftL | deep | hero（=palette.primary） | mid | far | accent |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | 杭州 HGH | −7 | `#2e645c` | **`#3F8B7F`** 西湖青 | `#61b2a5` | `#afd4d3` | `#C98B5A` 雷峰塔褐 |
| 02 | 北京 PEK | −6 | `#7b2920` | **`#A8382B`** 宫墙红 | `#ca584b` | `#dfa5a6` | `#D9A441` 琉璃黄 |
| 03 | 重庆 CKG | +5 | `#af6720` | **`#D9832E`** 山城琥珀 | `#dea46b` | `#eccfbe` | `#C8322B` 辣椒红 |
| 04 | 上海 SHA | −19 | `#19344d` | **`#234A6E`** 夜浦江蓝 | `#528cc2` | `#a8bcdb` | `#D0486B` 明珠玫红 |
| 05 | 成都 CTU | +1 | `#992d24` | **`#C63A2F`** 火锅红 | `#d46c63` | `#e5b3b6` | `#4F7A4A` 竹叶绿 |
| 06 | 西安 XIY | −12 | `#303e49` | **`#465B6B`** 青砖黛 | `#738da0` | `#b8c0cc` | `#D4A23C` 琉璃金 |
| 07 | 广州 CAN | +1 | `#992e24` | **`#C63C2F`** 木棉红 | `#d46d63` | `#e5b3b5` | `#E5C98F` 骑楼米黄 |
| 08 | 南京 NKG | −7 | `#395c3c` | **`#4F7F52`** 梧桐绿 | `#71a374` | `#b6cdbb` | `#2F5D8A` 琉璃蓝 |
| 09 | 长沙 CSX | −2 | `#8b2b23` | **`#B8392E`** 岳麓枫红 | `#cf6359` | `#e1a9ac` | `#E07B39` 湘江橙 |
| 10 | 深圳 SZX | −9 | `#195572` | **`#2378A0`** 海天蓝 | `#45a3cf` | `#a2c5e1` | `#C8423A` 木棉红 |
| 11 | 武汉 WUH | +28 | `#b0314b` | **`#E39AA9`** 樱花粉 | `#e7b1bc` | `#eed3dc` | `#D4A23C` 黄鹤楼金 |
| 12 | 昆明 KMG | −1 | `#545e5a` | **`#6F7B76`** 石林青灰 | `#919b97` | `#c4c9c8` | `#D9556B` 春城花红 |
| 13 | 厦门 XMN | 0 | `#8b402e` | **`#B5533C`** 闽南砖红 | `#c87d6b` | `#dfb7b5` | `#2F86A6` 海蓝 |
| 14 | 哈尔滨 HRB | +15 | `#3382ad` | **`#6BAED3`** 冰蓝 | `#a1c9df` | `#d3e1ee` | `#3E7A5E` 洋葱顶绿 |
| 15 | 三亚 SYX | −11 | `#1d614f` | **`#2A8C72`** 椰青绿 | `#50c4a5` | `#a7dcd5` | `#F29B4B` 落日橙 |

> **浅色主色城（武汉 shiftL +28 / 哈尔滨 +15）说明**：主色本身已亮于 hero 默认档心，整条梯随之上移、相邻阶差自动收窄（武汉 hero→mid 5pp）。这是刻意的——樱粉/冰蓝城的身份就在「淡」，纵深对比由 deep 档（`#b0314b` / `#3382ad`）承担，前景与投影按全局档不变。
> **暗色主色城（上海 shiftL −19 / 西安 −12）**：整条梯下移，mid/far 触及夹取上限，空气透视靠大跨步 ΔL（上海 hero→mid 26pp）表达。
> **非相邻同族主色**（北京/成都/广州/长沙皆红族，Δhue 1–4°）：由 Mode A 上卷顺序保证互不相邻（最近间隔 2 城 + 1 次间奏），画布组装**不得重排槽序**，否则破坏防撞前提。

---

## 4. 层级（z）与景深映射（摘要）

9 层标准栈 z 序：**L0=0 → L0.5=5 → L1=10 → L2=20 → L3=21 → L4=30 → L5=40（split L40/R41，base 39）→ L5.5=42 → L6=45 → L7=55**（另：档案坐标条 z52、独白胶囊 z62、品牌条 z70）。

层透明度：L1 整层 **0.94**（空气透视，`layer/l1-opacity`）+ 底边渐隐 mask；其余纸层 1.0；ribbon 残段 0.16 / 活跃段 0.62；纸纹 0.05。每层投影引用 §2.7 预设；L4 视觉重心锚定 `space/gold-y = 322px`。

锚框默认值（390×844 视口）：L1 `(0,118,390,220)` / L2 `(6,214,158,228)` / L3 `(226,210,158,232)` / L4 `(54,150,282,326)`，档位变体 `hero-tall (45,118,300,356)`、`hero-solo (48,136,294,336)` / L5 `(0,422,390,140)` / L6 `(0,120,390,220)` / L7 `(24,566,342,206)`。**逐城生效覆盖 12 城**（v4+P0-2 基线：三城 v2/v3/v4/v5 素材重标定 + 七城 v3/v4 构图返工 + 上海 P0-2 层位修复；全卷无 z 特例）完整表见 [layer-assembly-spec.md](layer-assembly-spec.md) §1.2 与 JSON `layerProfile.cityOverrides`（脚本自原型 CSS 级联 live 提取）。

---

## 5. 明暗模式结论

**不建 Dark 变体。**理由：

1. **媒介即品牌**：作品核心隐喻是「把一年折进一条暖宣纸长卷」，纸底色是媒介身份，换底色等于换材质，纸雕光影体系（45° 光源、暖偏炭墨影）全部失效；
2. **无消费场景**：评审在 Ardot 画布（固定亮底）、传播物料为分享卡 PNG/录屏（固定纸底），不存在需要跟随系统深色的界面态；
3. **维护成本**：15 城 × 4 档 × 2 模式 = 120 个颜色变量的双份维护，是风格漂移的最大来源，正是本 Token 集要防的。

`flags/dark-mode` = false 仅作扩展位。若未来需要深色社媒封面，**另建独立变量集**（如 `ZHEXING2026-NIGHT`），不得复用本集切 mode。

---

## 6. apply_variables 落地方式

```js
// 一次调用提交整个集合（1 个 operation；脚本上限见 playbook §0：500 ops / 100 output）
ApplyVariables({ variables: { "ZHEXING2026": { modes: ["Light"], variables: <applyVariablesPayload> } } })
```

- payload 直接取 JSON 顶层 `applyVariablesPayload`（251 键值对，键 = 变量名，值 = hex / rgba / 数字 / 布尔 / 字符串）；
- **建议分 3 批提交**便于回滚定位：① `zx/global/*`（71 个）② 城市 01–08（96 个）③ 城市 09–15（84 个）；
- 提交前先 `FetchVariables()` 确认无同名集合冲突；提交后 `FetchVariables()` 回读核对计数；
- 若实机要求 COLOR 为 `{r,g,b,a}` 对象，用 §9 helper 批量转换后再提交；
- 投影走 `ApplyStyles`（9 个 `PaperShadow/*` 预设一次建齐），效果字段名以 S0 探针实测为准。

---

## 7. 相邻城市主色防撞校验（沿 Mode A 上卷实序复验）

atlas §0.3 的 Δhue≥25° 校准基于数据源顺序；本表按 **owner 评审版长卷实序**重新计算，判据沿用 atlas 原文「≥25° **或** 明度/饱和度显著不同」（ΔL≥8pp 视为显著）：

| 相邻对 | Δhue | ΔL(pp) | 判定 |
| --- | --- | --- | --- |
| 杭州→北京 | 164° | 2 | ✅ hue |
| **北京→重庆** | **24°** | **10** | ✅ **lightness 条款**（Δhue 差 1°，但宫墙红 L41% vs 山城琥珀 L52%，红与琥珀金读感分离；atlas 同款条款在成都→重庆对已使用过） |
| 重庆→上海 | 179° | 23 | ✅ hue（间奏隔开，仅记录） |
| 上海→成都 | 156° | 20 | ✅ hue |
| 成都→西安 | 158° | 13 | ✅ hue |
| 西安→广州 | 159° | 13 | ✅ hue |
| 广州→南京 | 119° | 8 | ✅ hue |
| 南京→长沙 | 119° | 5 | ✅ hue |
| 长沙→深圳 | 166° | 7 | ✅ hue |
| 深圳→武汉 | 148° | 36 | ✅ hue（间奏隔开，仅记录） |
| 武汉→昆明 | 167° | 29 | ✅ hue |
| 昆明→厦门 | 144° | 1 | ✅ hue |
| 厦门→哈尔滨 | 170° | 15 | ✅ hue |
| 哈尔滨→三亚 | 37° | 27 | ✅ hue |

**15/15 通过，最小 Δhue=24°（北京→重庆）**。若 Owner 在画布上仍觉该对偏近，备选微调：只动重庆 `paper/mid|far`（再提亮 2–3pp），不动 `hero`（素材已按主色生成，动 hero 即返工素材）。

---

## 8. 读取示例

```python
# Python
import json
tokens = json.load(open('docs/design-tokens.json', encoding='utf-8'))
p = tokens['applyVariablesPayload']
print(p['zx/global/paper/base'], p['zx/hangzhou/paper/hero'])
for c in tokens['cities']:
    print(c['scrollSlot'], c['id'], c['ladder']['deep'], c['ladder']['shiftL'])
```

```js
// Node
const t = require('./docs/design-tokens.json');
const p = t.applyVariablesPayload;
console.log(p['zx/global/accent/stamp'], p['zx/chongqing/paper/accent']);
```

```js
// Ardot batch_edit（COLOR 值如需 {r,g,b,a} 对象，先经下方 helper 转换）
// hex -> {r,g,b,a}
const rgba = (hex, a = 1) => ({
  r: parseInt(hex.slice(1, 3), 16) / 255,
  g: parseInt(hex.slice(3, 5), 16) / 255,
  b: parseInt(hex.slice(5, 7), 16) / 255, a
});
const vars = require('./docs/design-tokens.json').applyVariablesPayload;
// …按 §6 分批切片后作为 ApplyVariables 的 variables 值提交
```

---

## 9. 一致性声明（与现有素材/规格的主从关系）

1. **palette 一致**：15 城 `paper/hero`、`paper/accent` 与 `city-landmarks.json` 逐字节一致（脚本校验，0 偏差）；
2. **几何与投影以原型实值为准**：`city-design-principles.md` §1.1 的锚框表（如 L1 顶 110、城市名 36px）为 v1 参考值；owner 评审原型已迭代（L1 顶 118、城市名 34px、投影五档实测值）。本 Token 集取原型实值，差异属 v2 迭代非冲突；
3. **wuhan 的 ui 色**：原型 `ui.accent #D47B8E` 比 `palette.primary #E39AA9` 深一档——为小屏可读性有意压深，**纸层色仍以 palette.primary 为准**，ui 色只用于章节眉标圆点等 4% 以下小面积；
4. **素材映射**：**82 张**在用 PNG（基线 v4+P0-2，含 v2–v5 版本件、split 变体与杭州/三亚整版衬底）逐张校验存在，0 缺失；素材文件本身永不修改（Append-Only），被推翻的旧版本件保留在盘作为回退对比；
5. **上卷顺序**：`city-landmarks.json cities[].order` 是数据源编号，**上卷顺序以本集 `assemblyOrder.scrollSlots`（Mode A，含 2 次间奏）为准**，两者仅通过 id 映射，不得混用。
