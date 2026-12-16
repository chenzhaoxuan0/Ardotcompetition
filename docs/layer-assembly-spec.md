# 图层级联规范（`layer-assembly-spec` v1.0）

> **状态**：✅ 合稿前置定稿（2026-12-16，画布组装与 Web 原型 100% 共用同一套 z 序 / 锚框 / 时序）
> **数值唯一源**：[design-tokens.json](design-tokens.json) 的 `layerProfile` / `cities[].assets` / `cities[].motion` / `assemblyOrder`（本文是解释与清单，**冲突时以 JSON 为准**）
> **边界**：本文只做规范，不操作 Ardot 画布（客户端未开）；不生图；不改素材与原型代码
> **上游依据**：[motion-spec-v1.md](motion-spec-v1.md)（S=1.40H / STEP=0.82S / 0.12S 重叠）、[city-design-principles.md](city-design-principles.md) §1（9 层栈与黄金线）、[asset-production-guide.md](asset-production-guide.md) §2.2/§6.4（素材规格与置入路径）、[design-worker-playbook.md](design-worker-playbook.md) §0（12 工具）、[style-conversion-research.md](research/style-conversion-research.md)（html_to_ardot 管线与小样门禁）

---

## 0. 组装总流程（Phase 3 实机执行时的推荐顺序）

```text
S0 环境自检（playbook）→ 建变量集 ApplyVariables(ZHEXING2026, 3 批)
  → 建投影预设 ApplyStyles(PaperShadow/*, 9 档)
  → 建全局层：L0 纸底 + 纸纹 → L0.5 S 形轨迹线（原生矢量）→ L5.5 纸偶组件
  → 逐城组装（每城 = 1 个 Frame 390×844，自上而下建 L1→L7，先位图后矢量后文字）
  → 每 3 城跑一次 §5 合稿自检清单 → Page 3/5 规范页 → 最终 CaptureLayout 清零
```

- 位图素材走 `upload_images`（**单次 ≤20 张**，76 张分 4 批）独立置入语义命名 Frame；
- 矢量地标/纹样（如需）走 `register_assets` → `html_to_ardot`，先跑 style-conversion-research §4 的 2 个小样（祈年殿 + 洪崖洞）验证保留度；
- 全程素材文件只读（Append-Only 铁律），画布内禁止「顺手优化」PNG。

---

## 1. 单城图层栈：命名 / z 序 / 锚框基准（390×844 视口）

### 1.1 标准栈总表

| 层 | Ardot Frame 命名模板 | z | 默认锚框 (x, y, w, h) | 内容与投影 |
| --- | --- | --- | --- | --- |
| L0 | `global/paper-base-and-grain` | 0 | (0, 0, 390, 844) | `paper/base` 宣纸底 + 5% 纸纹（multiply，全卷 1 张） |
| L0.5 | `global/journey-curve-ribbon` | 5 | 全卷贯通 | 印泥朱 `accent/stamp` 虚线：残段 1.3px dash 2-6 @0.16，活跃段 1.5px dash 5-5 @0.62，节点圆标 |
| L1 | `city/{id}/l1-far-backdrop` | 10 | (0, 118, 390, 220) | 远层山脊/天际线，`paper/far`，整层 opacity 0.94，`PaperShadow/Far`，底边渐隐 mask（80%→100%） |
| L2 | `city/{id}/l2-mid-left` | 20 | (6, 214, 158, 228) | 中景左，`paper/mid`，与 L4 水平咬合 10–20%W，`PaperShadow/Mid` |
| L3 | `city/{id}/l3-mid-right` | 21 | (226, 210, 158, 232) | 中景右，与 L2 高低/形态错落，`PaperShadow/Mid` |
| L4 | `city/{id}/l4-hero-anchor` | 30 | default (54,150,282,326)｜`hero-tall` (45,118,300,356)｜`hero-solo` (48,136,294,336) | 主锚点，`paper/hero`，**视觉重心锚定 y=322px（38.2% 黄金线）**，`PaperShadow/Hero`（可叠 `HeroContact` 双层影） |
| L5 | `city/{id}/l5-foreground-base` | 40 | (0, 422, 390, 140)｜split: base z39 / left z40 / right z41，(0, 410, 390, 154) | 前景基底，`paper/deep` 系，压 L4 下缘 10–18%，`PaperShadow/Foreground`，底边 72% 起渐隐 |
| L5.5 | `avatar/paper-traveler` | 42 | 宽 78–86px × 高 104–114px，立于 L5 上沿安全位 | 2.5 头身纸偶，1.5px 暖白切纸边 + 独立落影，不遮 L4 视觉中心 |
| L6 | `city/{id}/l6-flying-motif` | 45 | (0, 120, 390, 220) | 0–1 个飞行符号（白鸽/索道轿厢/柳叶/红嘴鸥/樱瓣/雪粒），`PaperShadow/Flying`（轿厢用 CableCar） |
| L7 | `city/{id}/l7-story-copy` | 55 | (24, 566, 342, 206) | 原生文本 4 行层级（字号见 Token `fs/*`，顶边严禁上越 566px） |

配套浮层：城市档案坐标条 z52（top 66px）、跨城独白胶囊 z62（top 498px）、品牌条 z70。纸厚边规则：左上 1px 内高光（主色提亮 28% @70%）+ 右下 1px 暗边（压暗 18%），几何偏移裁切条实现。

### 1.2 档位规则

- **`heroClass` 档位**（15 城实测，见 §2.2 表）：`default` ×7 ｜ `hero-tall` ×4（上海/广州/深圳/三亚，竖向高塔）｜ `hero-solo` ×4（武汉/昆明/厦门/哈尔滨）。**light 档 5 城无 L2/L3 层**（素材本来就没有，三亚虽是 light 也走 hero-tall 加大档），主锚点单独撑住画面。
- **逐城锚框覆盖**（owner 评审原型实值，v2 素材已随新长宽比重标定）：

| 城 | 覆盖 |
| --- | --- |
| 北京 | L2 (2,230,156,214) · L3 (204,274,184,170) · L4 (50,152,290,320) · L6 (205,112,156,96) |
| 重庆 | L2 (−6,224,172,230) · L3 (224,198,164,254) · L4 (68,148,256,330) · L6 (0,108,390,180) |
| 杭州 | L2 (4,210,162,232) · L3 (224,196,162,248) · L4 (44,178,302,288) · L6 (28,126,320,110) |
| 上海 v2 | L2 (−10,300,256,150) · L3 (222,178,175,282) |
| 广州 v2 | L2 (−16,300,240,160) · L3 (184,240,206,182) z=34 · L4 (45,104,300,372) |
| 深圳 v2 | L2 (−24,296,262,166) **z=33** · L3 (238,250,176,224) |
| 南京 | L3 (242,228,152,232) |
| 武汉 | L6 (20,112,350,150) |
| 昆明 | L6 (16,108,358,152) |
| 厦门 | L5 三变体 top=376、h=192 |

- **层序特例**：深圳 L2 抬到 z33、广州 L3 抬到 z34（v2 素材的景深咬合需要），组装脚本按 JSON `layerProfile.cityOverrides` 的 `l2Z/l3Z` 字段处理，不要「修正」回默认值。

---

## 2. 上卷顺序与素材 → 图层映射

### 2.1 上卷顺序（Mode A，owner 评审定稿）

```text
01 杭州 → 02 北京 → 03 重庆 → [间奏·那一天] → 04 上海 → 05 成都 → 06 西安 → 07 广州
→ 08 南京 → 09 长沙 → 10 深圳 → [间奏·敦煌] → 11 武汉 → 12 昆明 → 13 厦门 → 14 哈尔滨 → 15 三亚
```

完整槽表（含 2 次间奏）= JSON `assemblyOrder.scrollSlots`。**不得重排**：相邻主色防撞结论（Token 集 §7）以本顺序为前提。`city-landmarks.json cities[].order` 是数据源编号，仅通过 id 映射取数，禁止当槽序用。

### 2.2 素材 → 图层映射（76 张，全部校验存在）

| 槽 | 城 | heroClass | 素材文件（`prototype/assets/cities/{id}/` 下） |
| --- | --- | --- | --- |
| 01 | 杭州 | default | l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg / **l5_fg_left / l5_fg_right** / l6_fly（8） |
| 02 | 北京 | default | l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg / l6_fly（6） |
| 03 | 重庆 | default | l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg / l6_fly（6） |
| 04 | 上海 | hero-tall | **l1_far_v2 / l2_mid_left_v2 / l3_mid_right_v2** / l4_hero / l5_fg（5） |
| 05 | 成都 | default | l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg（5） |
| 06 | 西安 | default | l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg（5） |
| 07 | 广州 | hero-tall | l1_far / **l2_mid_left_v2 / l3_mid_right_v2 / l4_hero_v2** / l5_fg（5） |
| 08 | 南京 | default | l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg（5） |
| 09 | 长沙 | default | l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg（5） |
| 10 | 深圳 | hero-tall | l1_far / **l2_mid_left_v2 / l3_mid_right_v2 / l4_hero_v2 / l5_fg_v2**（5） |
| 11 | 武汉 | hero-solo | l1_far / l4_hero / l5_fg / l6_fly（4） |
| 12 | 昆明 | hero-solo | l1_far / l4_hero / l5_fg / l6_fly（4） |
| 13 | 厦门 | hero-solo | l1_far / l4_hero / l5_fg / **l5_fg_left / l5_fg_right**（5） |
| 14 | 哈尔滨 | hero-solo | l1_far / l4_hero / l5_fg（3） |
| 15 | 三亚 | hero-tall | l1_far / l4_hero / l5_fg / **l5_fg_left / l5_fg_right**（5） |

加粗 = v2 重构版或左右拆分变体。split 城市（杭州/厦门/三亚）L5 用 left+right 两片（入场水平对推），`l5_fg.png` 整版仅作回退展示。文件路径逐张登记在 JSON `cities[].assets`（含 `exists` 校验位）。

**上传分批**（`upload_images` ≤20 张/次）：①槽 01–03 共 20 张 ②槽 04–08 共 25 张→拆 2 批（20+5）③槽 09–15 共 31 张→拆 2 批（20+11）；或按城组包（每城 3–8 张一次）更利于命名核对。

---

## 3. 入场 stagger 顺序与时序（与 motion-spec-v1 100% 同源）

### 3.1 数学骨架

- 视口 `390×844`，黄金线 `y=322px`；单城行程 `S = 1.40H = 1182px`；城间步进 `STEP = 0.82S = 969px`；双城无缝重叠 `0.12S ≈ 142px`（上一城 p∈[0.82,0.94] = 下一城 p∈[0.00,0.12]）。
- **铁律**：任意滚动位置视口内至少 1 层可见地标 + 固定纸底 L0，绝不允许 ≥50ms 纯空白断层。
- 时长档：入场 0.34 / 停留 0.30 / 退场 0.28 / 重叠 0.12（local-p；秒换算与缓动曲线见 Token 集 §2.6）。

### 3.2 分层入场表（逐层 delay / 轨迹 / 旋转 / 缩放 / 退场 / 视差 k）

| 层 | 入场延迟 | 入场轨迹 | 旋转初→终 | 缩放起→终 | 入场时长 | 退场区间 | 视差 k |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L1 远层 | 0.000 | 直线慢升+淡入（dy +0.42H） | 0°→0° | 1.08→1.00 | 0.26 | 0.72–0.94 | 0.45 |
| L2 中景左 | +0.030 | 左下外弧（外偏 12%W，dx −0.55W） | −4°→0° | 0.90→1.00 | 0.24 | 0.68–0.92 | 0.80 |
| L3 中景右 | +0.055 | 右下外弧（外偏 12%W，dx +0.55W） | +4°→0° | 0.90→1.00 | 0.24 | 0.68–0.92 | 0.85 |
| L4 主锚点 | +0.080 | 正底垂直上升（dy +0.80H） | −1.5°→0° | 0.88→1.012→1.00 软着陆 | 0.26 | 0.70–0.94 | 1.00 |
| L5 前景 | +0.100 | 直线后发先至压底（dy +0.65H） | 0°→0° | 1.03→1.00 | 0.22 | 0.66–0.90 | 1.20 |
| L5.5 纸偶 | 常驻 | 沿 S 线自上一城走来（腿摆 ±14°） | — | 1.00 | — | 沿 S 线走向下城 | 1.20 |
| L6 飞行 | +0.180 | 上抛弧线掠过（dx ∓1.15W） | ±8°→0° | 0.70→1.00 | 0.16 | 随 L4 滑出 | 1.30 |
| L7 文字 | 0.200 起 | 每行 (0,+22px) 逐行上浮淡入，行距 +0.030，行长 0.110 | 0° | 1.00 | — | 0.66–0.78（提前半步） | 1.00 |

四阶段节奏、`L7` 提前淡出与「上半屏送旧城 / 下半屏迎新城」语义见 motion-spec-v1 §2.1；退场统一 ease-in（`cubic-bezier(0.55,0,1,1)`），入场主缓动 `cubic-bezier(0.16,1,0.30,1)`。合成层纪律：滚动期只动 transform / opacity / stroke-dashoffset，投影全部静态预置。

### 3.3 逐城性格覆盖（仅 4 个旋钮，其余锁死）

| 城 | L2 delay | L3 delay | L2/L3 旋转 | L4 旋转 | 外弧 arcX | 过冲 | L5 split | L6 方向 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 杭州 | 0.040 | 0.060 | ∓2.5° | −1° | 0.10 | 1.008 | ✅ | ltr 柳叶 |
| 北京 | 0.045 | 0.045 | **0°（同步对称）** | 0° | 0.04 | 1.008 | — | rtl 白鸽 |
| 重庆 | 0.025 | 0.055 | ∓5° | −2° | 0.14 | 1.015 | — | ltr 索道轿厢 |
| 上海 | 0.035 | 0.055 | ∓3° | 0° | 0.08 | 1.010 | — | ltr（无 l6 素材） |
| 成都 | 0.030 | 0.060 | ∓3° | −1° | 0.14 | 1.014 | — | ltr |
| 西安 | 0.050 | 0.050 | **0°（同步对称）** | 0° | 0.04 | 1.008 | — | ltr |
| 广州 | 0.030 | 0.050 | ∓2.5° | 0° | 0.11 | 1.015 | — | ltr |
| 南京 | 0.045 | 0.045 | ∓2° | 0° | 0.06 | 1.008 | — | rtl |
| 长沙 | 0.025 | 0.050 | ∓4° | −1.5° | 0.13 | 1.016 | — | ltr |
| 深圳 | 0.020 | 0.040 | **0°（极速直上）** | 0° | 0.05 | 1.006 | — | ltr |
| 武汉 | 0.040 | 0.060 | 0°（无中景） | −1° | 0.10 | 1.010 | — | rtl 樱瓣 |
| 昆明 | 0.040 | 0.060 | 0°（无中景） | 0° | 0.10 | 1.010 | — | ltr 红嘴鸥 |
| 厦门 | 0.040 | 0.060 | 0°（无中景） | −1° | 0.10 | 1.010 | ✅ | ltr |
| 哈尔滨 | 0.050 | 0.050 | 0°（无中景） | 0° | 0.06 | 1.004 | — | rtl |
| 三亚 | 0.050 | 0.050 | 0°（无中景） | 0° | 0.06 | 1.004 | ✅ | ltr |

数据源：JSON `cities[].motion`（= owner 评审原型逐城旋钮实值）。**Ardot 分镜板（Page 5 Frame A–D）的数值必须与本表逐项一致**；Web 端如再调参，先改 JSON 再重生成两侧。

---

## 4. html_to_ardot 矢量导入可导入性检查清单

对每一个待导入 SVG（小样 2 个先行，通过后才放量）逐条打勾：

**结构完整性**
- [ ] 每条 `<path>` `d` 闭合（首尾点重合或 `Z` 结尾）；开放路径仅允许 L0.5 轨迹线与影线类，且必须 `fill:none`；
- [ ] 镂空一律 `fill-rule="evenodd"` 复合路径（真挖空透下层纸色），**禁「盖白色矩形」假镂空**；导入后回读确认 evenodd 未被压平（压平即触发 style-conversion-research §5 风险 1 兜底：拆单层 SVG 桌面拖入）；
- [ ] 无 `<image>`、无 `<foreignObject>`、无内嵌位图（R:I7：单层不嵌位图）；
- [ ] 无 `<feTurbulence>`/`<feGaussianBlur>` 等滤镜噪点（纸纹只在全卷 L0 一张，R:I4）；
- [ ] 无外部引用：无 `<use href="http…">`、无外链 CSS/字体/图片；`<defs>/<use>` 仅限文档内 `#id`；
- [ ] 渐变白名单：同色相 ΔL≤12%、Δhue≤20° 的线性渐变，且单城 ≤2 处；跨色相渐变 / blur>40 / 外发光 = 0 处（R:C2/C3）。

**Token 对齐**
- [ ] 所有填色用 design-tokens.json 的最终 hex（或 rgba），并在形状上带 `data-zx-token="zx/<scope>/…"` 属性；导入后绑定脚本按属性名 `ApplyVariables`，hex 作为回退校验（裸色值 = 0 处，S6/S10）；
- [ ] 投影不画进 SVG（不用阴影色块/半透明底垫），导入后统一挂 `PaperShadow/*` 预设；
- [ ] SVG 内文字 = 0 处（文字全部画布原生 L7 层，字号用 `fs/*` 档）。

**几何与预算**
- [ ] 画布尺寸与锚点对齐：导出前按 390×844 视口与 §1.1 锚框归一化（viewBox 或节点 x/y/w/h 对齐 JSON `layerProfile`；L4 重心落 y=322±6px）；
- [ ] 路径预算：Hero 地标 ≤35 path（洪崖洞放宽 ≤45 且须含 `<defs><use>` 复用）/ Midground ≤20 / Foreground ≤12；单地标拐点 8–20（极繁 ≤40）；
- [ ] 负形镂空短边 ≥4px @1x、细线间距 ≥4px、最细构件 ≥1.5px（390 宽小屏可读底线）；
- [ ] 节点命名全部语义化 `city/{id}/{tier}-{slug}`（如 `city/beijing/hero-temple-of-heaven`），**禁 `Frame 12` / `Rectangle 34` 裸名**（K7）；
- [ ] `<g id>` 分层语义 = 景深层（layer-far / mid / hero-body / hero-detail / accent），与 §1.1 z 序一一对应，不做「按颜色」分组。

**导入操作红线**
- [ ] 严禁对样本（原稿）详情页 URL 用 `html_to_ardot`（原稿视觉隔离）；
- [ ] 每次导入 1 城为一批，导入后立即 `batch_read` 回读节点树：确认子节点是可编辑 Vector 路径组（非整图 IMAGE）、层数与 z 序正确，再 `batch_edit` 改名 + 绑变量 + 挂影；
- [ ] 导入失败/压平 → 启用兜底：按层拆单 SVG 桌面端拖入，保留原多层 SVG 直供 Web 动效。

---

## 5. 合稿自检清单（对齐 `CaptureLayout(frameId, { problemsOnly: true })`）

每 3 城跑一次，交付前全卷清零。**剪纸长卷的「重叠」多为有意咬合**，判据如下：

### 5.1 重叠（overlap）
- [ ] 有意咬合白名单核对：L2/L3 ↔ L4 水平重叠 10–20%W；L5 压 L4 下缘 10–18%；L5.5 立于 L5 上沿；split L5 两片中缝对接 ≤2px 缝隙。此四类报重叠属预期，忽略；
- [ ] 白名单之外的任何两几何体重叠 = 问题（尤其 L7 文本区 566–780px 内不得有任何纸层侵入；L6 不得压 L4 视觉中心 322px±60px 圆域）；
- [ ] 双城相邻槽（无间奏隔开）锚点不共占黄金线（0.12S 重叠窗口内上一城 L4 已上移 ≥25% 离心区）。

### 5.2 裁剪（clip）
- [ ] L2/L3/L4 宝顶、飞檐尖角、台基完整无截断（素材四边本就留空边，画布裁剪必是锚框错）；
- [ ] L1 底边渐隐 mask 起点不高于 80% 高度；L5 渐隐不早于 72%；
- [ ] split 城市 L5 两片重叠区不露白缝（背衬完整）。

### 5.3 溢出（overflow）
- [ ] 所有纸层不出 390×844 视口（L2 允许刻意出血到 x<0 的仅上海/广州/深圳 v2 三处，值见 §1.2 覆盖表，负 x 属预期）；
- [ ] L7 文本区高 ≤206px（4 行层级装得下，字号按 `fs/*` 档）；城市大名 34px 单行不折行；
- [ ] 单城活跃动画元素 ≤25 个（分镜板标注核对）。

### 5.4 层序（z-order）
- [ ] 逐城回读 z 链 = §1.1 总表 + §1.2 特例（深圳 L2=33、广州 L3=34、split L5 39/40/41）；无同 z 冲突、无倒挂（远层不得盖中景）；
- [ ] 全卷层：L0/L0.5 全程贯通无断层（15 城连接处轨迹线连续）；L0.5 在所有纸层之下、L0 纸纹之上。

### 5.5 变量与命名（合稿后终检）
- [ ] `FetchVariables()` 回读 `ZHEXING2026` 计数 = 251；
- [ ] 全画布裸色值 = 0 处（全部 COLOR 走变量、投影走 `PaperShadow/*`）；
- [ ] 无裸名节点（`Frame 12` 类 = 0）；
- [ ] 每城截图缩至 50%：1 秒认出地标 + 留白 ≥40% + 相邻两城主色不同族（防撞表见 Token 集 §7）；
- [ ] `CaptureLayout(problemsOnly:true)` 返回 `[]`（白名单咬合项按 §5.1 判据人工复核后清零）。

---

## 6. 与 Web 原型的同源约定

- 本规范所有数值（z 序、锚框、时序、素材映射）与 `prototype/longscroll.html` / `prototype/index.html` 一字不差；任何一侧先改动，**以 JSON 为中介同步**：改原型 → 重跑 `python scripts/generate_design_tokens.py` 重新提取 → 再按 JSON 改画布（或反向）。禁止两侧各改各的；
- 纸厚边、投影在 Web 端是 CSS `drop-shadow` / 几何裁切条，在画布端是 `PaperShadow/*` 预设，视觉基准 = 本文档 §1.1 数值；
- `prefers-reduced-motion` 时 Web 切全展开静态落位态；画布分镜板 Frame B（p=0.48 落位态）即该静态态的基准帧。
