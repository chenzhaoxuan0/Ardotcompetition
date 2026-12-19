# 变更记录：design-tokens.json 与 layer-assembly-spec.md 刷新到 v4+P0-2 基线（2026-12-17）

> 来源：参赛材料预检 P0-1 第 ③ 项（Orca 任务 task_8ce2eb4cf467，ZCode 执行档 `docs/spec-tokens-refresh.md`）
> 性质：**规范文档与生成脚本刷新**，不改素材、不改 prototype 代码、不碰 Ardot 画布、不改 PLAN.md / TODO.md / 另三份被核对文档
> 关联：[2026-12-17-p0-2-shanghai-seam-fix.md](2026-12-17-p0-2-shanghai-seam-fix.md)（上海 P0-2 修复）、[2026-12-17-owner-four-city-v4-revision.md](2026-12-17-owner-four-city-v4-revision.md)（v4 坐标基线）、[2026-12-17-p0-2-patch-extraction.md](2026-12-17-p0-2-patch-extraction.md)（P0-2 补丁存档）

## 1. 基线判定（先核实、后刷新）

| 项 | 结论 |
| --- | --- |
| 在用 PNG 权威口径 | **82 张** = `prototype/longscroll.html` CITIES.assets 全集（owner 评审版长卷，索引里 `docs/design-tokens.json` 亦以它为提取源），逐张磁盘校验 **82/82 存在、0 缺失** |
| 与 cities-data.js 的关系 | `prototype/cities-data.js`（index.html 四模式引擎）引用 80 张，是上述 82 张的**真子集**；差集 = `hangzhou/l5_fg.png`、`sanya/l5_fg.png`（split 前景的整版衬底，仅长卷构建 DOM 引用，index.html 的 inline `<img>` 不新增引用） |
| 版本定位 | **v4+P0-2**：main @ `3bde200`（四城 v4 修订）+ 工作区未提交改动（longscroll.html +11 = P0-2 上海段；index.html 含 P0-2 上海 hunk + 另一 agent 的连帽小旅伴 hunk） |
| 刷新前规范状态 | `design-tokens.json`（generatedAt 2026-12-16）与 `layer-assembly-spec.md` v1.0 均停在 **v2 口径（76 张）**：上海 l2/l3 还是 v2 盒位、深圳 l2Z=33 / 广州 l3Z=34 特例、厦门 l5 top=376、哈尔滨/昆明无中景记录、广州 l3 写作 v2 |

## 2. 实际改动清单

### 2.1 `scripts/generate_design_tokens.py`（改脚本而非手改 JSON）
- **删除手抄 `LAYER_OVERRIDES` 常量**，新增 `extract_layer_css()` + `compose_city_overrides()`：直接从 `longscroll.html` `<style>` 按 CSS 级联顺序（去注释、同 selector 后写生效）提取 `.layer-*` 默认档、`.layer-l4.hero-tall/hero-solo` 变体、逐城覆盖、`z-index`，以及位姿规则（`.pc-fg` object-position、`.pc-mid` scaleX(-1) 镜像），与城内默认档逐层求差得到「生效覆盖」。
- **内置基线断言**：上海 l5/l2/l3 必须 = P0-2 值（[0,382,390,170] / [−70,345,300,143] / [170,312,225,150]）、上海/深圳位姿、哈尔滨 l5、广州骑楼带、在用资产数必须 = 82——原型层位再动时脚本会显式失败，杜绝「规范落后于素材」静默复发。
- `GENERATED_AT` → 2026-12-17；`LAYER_DEFAULTS.l5.variants` 键名 `splitL/splitR` 统一为 `left/right`。
- 投影 9 档、字号 16 档、间距、stagger、时长档经与原型逐一复核**全部未变**，未动。

### 2.2 `docs/design-tokens.json`（重生成，非手改）
- **变量总数 251 不变**（COLOR 115 / FLOAT 69 / BOOLEAN 33 / STRING 34）；payload 唯一变化 = `zx/global/layer/l5-fade-72`(72) → **`zx/global/layer/l5-fade-px`(40)**：v2 的「72% 起渐隐」百分比写法在前景盒变高后会渐隐实体，v3 起原型已改固定 40px 渐隐带（`.pc-fg` 注释同源），其余 250 个变量逐键值 0 变化（palette/motion/stagger 全稳定）。
- `cities[].assets`：7 城版本刷新（上海 l1_v5/l3_v3、深圳 l2_v4/l3_v3/l4_v3/l5_v3、广州 l3 回归 v1、厦门 l5 v2 族、哈尔滨/昆明新增 l2/l3），82 条全部 `exists:true`。
- `layerProfile.defaults`：改为提取值（数值与原手抄一致，`l5SplitDefaults` 显式化 base/left/right z=39/40/41）。
- `layerProfile.cityOverrides`：**12 城**生效覆盖重写（新增上海 l1/l4/l5+pose、深圳 l2/l3/l4/l5+镜像 pose、广州 l2 v4/l4/l5+pose、哈尔滨/昆明 l2/l3/l4/l5、厦门 l2/l3/l4+`l5Split`、三亚 `l5Split`）；**`l2Z/l3Z` 字段消失**（v3/v4 返工后全卷无 z 特例）；`l5VariantsTop/Height` 改为显式 `l5Split` 三变体盒。
- `layerProfile.v2AssetRule` → `assetBaseline`（v4+P0-2 标签 + 逐城版本件清单 + 口径说明）+ `layerCascadeNote`（live 提取机制 + z 特例废除说明）；`lightCityRule` 改为「无 l2/l3 的只有武汉/三亚」。
- 顶层新增 **`baseline`** 字段：label/date/commit/inUsePng=82/口径说明。
- `consistency` 更新：`prototypeUiColors` 补昆明/哈尔滨 accent 差异；新增 `specAlignment`（三份文档交叉核对结论，见 §4）。

### 2.3 `docs/layer-assembly-spec.md`（v1.0 → v1.1 重写陈旧段）
- 头部基线行 = **v4+P0-2（2026-12-17，3bde200 + P0-2 工作区补丁）** + v1.0→v1.1 变更摘要。
- §0：82 张分 **5 批**（≤20/批：20｜20+10｜20+12，或按城组包）。
- §1.1：L5 渐隐改「固定 40px 带」；split 前景补 z39 整版衬底正式层语义。
- §1.2：无 L2/L3 城修正为武汉/三亚两城；逐城生效覆盖表全量重写（12 城 + pose 列）；「深圳 L2=33、广州 L3=34」层序特例废除改为「全卷无 z 特例」。
- §2.1：卷序保留 owner 评审版 A_SLOTS，新增「顺序口径待 owner 拍板」警示框。
- §2.2：82 张新表（含版本件加粗、广州 l3 回归 v1、整版衬底三层语义、不在用版本件保留清单、5 批上传表）。
- §5：出血白名单改 7 处负 x（重庆 −6/厦门 −8/昆明 −42/上海 −70/广州 −70/深圳 −80/哈尔滨 −118）+ 深圳 L3 右出 2px；z 链检查改「无特例」；变量计数 251 + fade token 更名注记。
- §6：同源约定补「脚本 live 提取 + 基线断言」与「规范不得再落后于素材」纪律。

### 2.4 `docs/design-tokens.md`（JSON 说明文档，最小修补）
- 4 处「76 张」改为「82 张（基线 v4+P0-2）」；§4 层级摘要「逐城覆盖 10 城」改「12 城（无 z 特例）」并指向 §1.2 新表。仅口径同步，不涉及其余结论。

## 3. 与 v2 规范的主要差异（照旧规范建稿会踩的坑）

| # | v2 规范（旧） | v4+P0-2 实际（本次刷新后） |
| --- | --- | --- |
| 1 | 素材 76 张 | **82 张**（+哈尔滨/昆明中景 4 张、厦门 l5 v2 族 3 张净增、杭州/三亚衬底计入口径调整） |
| 2 | 上海 l2 (−10,300,256,150) / l3 (222,178,175,282)，无 l1/l4/l5 覆盖 | l1 (0,206,390,330) / l2 (−70,345,300,143) / l3 (170,312,225,150) / l4 (45,154,300,336) / l5 (0,382,390,170) + object-position left bottom（P0-2 修复后压合 15.9%） |
| 3 | 上海素材 l1_far_v2 / l3_mid_right_v2 | **l1_far_v5 / l3_mid_right_v3（武康大楼）** |
| 4 | 深圳 l2 (−24,296,262,166) **z=33**、素材 v2 套件 | l2 (−80,323,250,130) **z=20 + 水平镜像**、l3 (150,399,242,60) 镜像、l4/l5/l2 = v4/v3/v3/v4 套件（春笋+春茧+栈道+大桥） |
| 5 | 广州 l3 **z=34**、l4 (45,104,300,372)、素材 l3_v2 | l3 (212,262,173,235) **z=21**、l4 (45,154,300,356)、素材 **l3 回归 v1**、l2 (−70,359,360,157) 骑楼带放大 |
| 6 | 哈尔滨/昆明 = 无中景的 3–4 件轻城 | 各 +l2/l3 中景、l4/l5 v3 重标定（哈尔滨 l3 纪念塔出血、l5 (0,347,390,220) right bottom） |
| 7 | 厦门 l5 三变体 top=376 h=192（v1 件） | v2 族 + top=386 h=147 |
| 8 | 「前景底边 72% 起渐隐」 | **固定 40px 渐隐带**（token 更名 `l5-fade-px`=40） |
| 9 | split 城市整版 l5「仅回退展示」 | z39 **正式衬底层**，p=0.30 起淡入补中缝，画布必须建帧 |
| 10 | 「light 5 城无 L2/L3」 | 只有武汉/三亚无 L2/L3（昆明/哈尔滨已有） |

## 4. 交叉核对结论（只列不改，均如实标注在 JSON `consistency.specAlignment` 与规范 §2.1）

| 冲突/差异 | 详情 | 建议（未执行，待 owner 拍板） |
| --- | --- | --- |
| **A. 15 城上卷顺序三口径并存** | ① owner 评审版 `longscroll.html` A_SLOTS（杭州开场 + 2 间奏那一天/敦煌）= 本 JSON `assemblyOrder`，**组装基准**；② `design-spec-v1.md` §2.1 为 v1 叙事稿旧序（北京开场 + 3 间奏轨迹/之最/遗憾，中段南京→西安→成都）；③ `cities-data.js` Mode A citySeq（index.html 四模式引擎，北京→杭州→武汉…） | 三者只能留一个权威：建议维持 ① 为画布组装基准（其相邻防撞复验、间奏节奏均按它落地），design-spec §2.1 与 cities-data.js 由 owner 明示后再另行对齐文档 |
| **B. cities-data.js 昆明/哈尔滨 ui 色** | cities-data.js 昆明 `#5F716B`、哈尔滨 `#4E8FB6`，与 longscroll + city-landmarks.json（`#6F7B76` / `#6BAED3`）不一致；变量集已按后者 | 属 index.html 页面文字色差异，不影响纸层变量；owner 顺手在 cities-data.js 对齐即可（本任务不碰原型代码） |
| **C. motion-spec-v1.md §4 Frame B z 链笔误** | 注释写 `z = 10/20/21/30/40/42/45/50`，L7 实际 z=55（原型 `.layer-l7` 与本 JSON 一致） | 顺手把「50」更正为「55」；其余黄金线/S/STEP/重叠/时长档三源 100% 一致 |
| **D. 过时注释（原型内，只记录）** | `longscroll.html:503` 注释「素材直接复用现有 70 张」实际在用 82 张；哈尔滨 l5 盒底 567 与 L7 顶 566 相切 1px（40px 渐隐带末端透明度≈0，v3 评审判据内无实际遮挡） | 注释与层位属原型代码，本次不动；下次有人改 longscroll 时顺手更正即可 |

## 5. 回滚

- `git checkout HEAD -- docs/design-tokens.json docs/layer-assembly-spec.md docs/design-tokens.md scripts/generate_design_tokens.py` 即回到 v2 口径四件套（本文件保留作审计记录）；
- 重生成命令：`python scripts/generate_design_tokens.py`（断言失败 = 原型层位又动了，先刷新断言与本文档再生成）。

## 6. 本任务未做 / 边界重申

- 未改任何 PNG、未改 `prototype/`（cities-data.js 的 accent 差异与「70 张」过时注释均只记录）、未 git commit（工作区尚混有另一 agent 的连帽小旅伴改动，提交拆分见 [2026-12-17-p0-2-patch-extraction.md](2026-12-17-p0-2-patch-extraction.md) §2 建议顺序）；
- 未动 design-spec-v1.md / motion-spec-v1.md / city-landmarks.json / TODO.md / PLAN.md；
- 15 城顺序维持现状口径并在三处文档显式标注「待 owner 拍板」，未擅自统一。
