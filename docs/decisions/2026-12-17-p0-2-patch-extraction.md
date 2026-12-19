# 决策记录：P0-2 上海层位修复提取为独立补丁（2026-12-17）

> 任务性质：**只做安全提取，不做合并决策**；不 `git commit`、不改动任何现有文件（仅新增本文件与补丁文件）、不动任何 PNG。
> 产物：补丁 `prototype/qa/p0-2-shanghai-seam.patch`（本文件为说明文档）。
> 关联：[2026-12-17-p0-2-shanghai-seam-fix.md](2026-12-17-p0-2-shanghai-seam-fix.md)（P0-2 修复本身的问题复测/改法/验证）、[2026-12-17-owner-four-city-v4-revision.md](2026-12-17-owner-four-city-v4-revision.md)（v4 坐标基线）、`docs/spec-fix-shanghai.md`（任务来源）。

## 1. 补丁产物摘要

- **文件**：`prototype/qa/p0-2-shanghai-seam.patch`
- **格式**：标准 git diff（`diff --git` + `@@` 统一 diff），补丁头部以 `#` 注释写明基线、范围、行数、与 rudderfish `163287a` 的数值对比；头部注释可被 `git apply` 正常跳过
- **基线 commit**：`3bde200`（`feat(prototype): 四城 v4 修订——上海右侧武康大楼、广州骑楼带放大、哈尔滨纪念塔放大出血、深圳改还原版春笋 + 春茧/海滨栈道`）
- **适用范围**：`prototype/index.html`、`prototype/longscroll.html`（2 个文件、2 个 hunk）
- **改动行数**：**+23 / -0**（纯新增，不改任何已有行）

| 文件 | hunk | 行数 | 新增内容 |
| --- | --- | --- | --- |
| `prototype/index.html` | `@@ -729,6 +729,18 @@` | **+12 / -0** | 1 个前导空行 + 7 行注释 + 4 条上海覆盖规则（追加在广州段之后、`/* 序章卡片微纸雕预览 */` 之前） |
| `prototype/longscroll.html` | `@@ -193,6 +193,17 @@` | **+11 / -0** | 7 行注释 + 4 条上海覆盖规则（追加在广州段之后、`.pc-img` 之前；原文件此处已有 2 个空行，故无空行新增） |

两页新增的 4 条规则内容相同（追加在 v4 段之后，靠后写生效）：

```css
.city-scene[data-city="shanghai"] .layer-l5 { top: 382px; height: 170px; }
.city-scene[data-city="shanghai"] .layer-l5 .pc-fg { object-position: left bottom; }
.city-scene[data-city="shanghai"] .layer-l2 { left: -70px; top: 345px; width: 300px; height: 143px; }
.city-scene[data-city="shanghai"] .layer-l3 { left: 170px; top: 312px; width: 225px; height: 150px; z-index: 21; }
```

- **不包含**：连帽小旅伴相关改动（`hooded-companion.js`、`ws-hood-switch`、`ws-3d-hint` 替换、`.ws-preview-stage` height clamp、`ws-count`、`choosePart`/`HOOD_OFF`、`scripts/export_hooded_companion.py`、`TODO.md` 与 docs 改动）、任何 PNG 素材、`cities-data.js`、其余 14 城层位、动效参数
- **补丁生成与校验**：
  - 从工作区逐行摘出上海段后，**基于 `3bde200` 基线重建**补丁（hunk 行号对基线精确：index `-729,6 +729,18`、longscroll `-193,6 +193,17`），不是直接把工作区 diff（index 偏移 +8 行）照搬
  - `git apply --check --cached prototype/qa/p0-2-shanghai-seam.patch`：**退出码 0**（对索引里的 `3bde200` 可干净应用）
  - 临时目录模拟：对 `3bde200` 的两个基线文件执行 `git apply`，结果与预期一致；`longscroll.html` 应用结果与当前工作区**逐字节一致**（工作区该文件只有这一处改动），`index.html` 应用结果与当前工作区的剩余差异 **+45 / -19 行、零 shanghai 引用**（恰为连帽小旅伴改动）
  - 对模拟结果 `git apply -R --check` 反向校验通过
  - 行尾：仓库 `core.autocrlf=true`，当前两个文件为 LF 无 BOM；补丁按 LF 生成

## 2. 当前三方状态

| 状态代号 | 位置 | 内容 | 未提交/风险 |
| --- | --- | --- | --- |
| **A · 主检出工作区** | `main` @ `3bde200` + 未提交工作区 | ① `prototype/longscroll.html`：**仅** P0-2 上海段（+11/-0）；② `prototype/index.html`：共 9 个 hunk / 76 行变更，其中第 3 个 hunk `@@ -730,6 +738,18 @@` 是 P0-2 上海段（+12），其余 **8 个 hunk 共 +45/-19** 为另一 agent 的连帽小旅伴改动；③ 另有 `prototype/hooded-companion.js`、`scripts/export_hooded_companion.py`、`TODO.md`、`docs/decisions/2026-12-16-hooded-companion-hair.md` 改动与若干未跟踪 docs | 两类改动混在同一 `index.html`，无法整体安全提交；只提交工作区 `index.html` 会把连帽小旅伴一并带入 |
| **B · rudderfish 分支** | `chenzhaoxuan0/rudderfish`：`163287a`（上海层位 + 单一数据源重构）→ `c0914a5`（连帽小旅伴 sprite 步态 ±14°） | `163287a` 基于 `64108f1`，**落后 main 两个提交**（`8fc81f1` 七城 v3 返工、`3bde200` 四城 v4 修订）；大提交：`index.html` 1634 行、`longscroll.html` 718 行、`cities-data.js` 502 行变更，新增 `zx-shared.js` + `zx-tokens.css`（单一数据源）；其上海层位在 `zx-tokens.css`：`l5 top 338 / height 224`（上移 84px）、`l2 left -10 / top 320`（下移）、`l3 left 222 / top 228`（下移）+ l5 遮罩，基于 v3 前旧素材/旧盒位（`l1_far_v2`、`l3_mid_right_v2`、`l4 234×278`） | 与 main 的 v4 坐标（武康大楼 l3、l4 `300×336`）不兼容，**不可直接 cherry-pick**；实测停留态 l4 底 446.0 / 石栏顶 394.6 → 压住 51.4px = **18.5%**（略超 10%–18% 口径），放大的灯柱正挡在东方明珠下球体正中，外滩横带几乎被石栏吞没 |
| **C · 本补丁** | `prototype/qa/p0-2-shanghai-seam.patch`（未跟踪、未提交） | 仅从 A 摘出上海段 23 行，按 `3bde200` v4 坐标重建 | 需 owner 决定何时在 main 落盘；不含 B 的单一数据源重构 |

要点：P0-2 的「母本」是主检出工作区里那 23 行（v4 坐标、实测达标：停留态 53.4px = 15.9%，落在 10%–18%；灯柱横移至 x≈30 / x≈240 避开下球体 x≈171–219）；`163287a` 的上海数值是旧坐标系下的 18.5% 且灯柱穿球，不采用。

### 建议的合并顺序（供 owner 决策，本任务未执行）

1. **先把 P0-2 以本补丁落盘到 main**（23 行、独立可回滚、不依赖连帽小旅伴）：
   - 在 `3bde200` 干净状态：`git apply prototype/qa/p0-2-shanghai-seam.patch` → `git add prototype/index.html prototype/longscroll.html` → commit（此时只含 P0-2）。
   - 若 `index.html` 工作区已混有连帽小旅伴改动（当前就是这种状态）：**不要直接 `git add prototype/index.html`**。因为工作区 `index.html` 已包含 P0-2 区块，落盘 P0-2 需先确保提交的 `index.html` 只含 P0-2——可让另一 agent 先用 `git add -p` 只挑它的 8 个 hunk（排除 `@@ -730,6 +738,18 @@` 上海 hunk）提交，或在干净 worktree/index 上先提交本补丁，再让工作区其余改动以「已含 P0-2」的状态提交（同一段内容不会重复）。
2. **再落连帽小旅伴**（另一 agent 归属）：`index.html` 剩余 8 个 hunk + `hooded-companion.js` + `scripts/export_hooded_companion.py` + `TODO.md` + `docs/decisions/2026-12-16-hooded-companion-hair.md`。工作区已含 P0-2 时**不要再 apply 本补丁**（区块已存在，`git apply` 会因上下文不匹配报错）。
3. **最后再考虑 rudderfish 的单一数据源能力**（如 owner 想要）：另立任务在 main（含 `3bde200` + P0-2 + 连帽小旅伴）之上重新移植 `zx-tokens.css` / `zx-shared.js`，移植时**上海段必须替换为本补丁 4 条规则**（或按 v4 坐标重新标定），不得沿用 `163287a` 的 `l5 top 338/height 224`、`l2 top 320`、`l3 top 228`；`163287a` 不应整包 cherry-pick（落后两个构图提交、6 文件 1733+/1487-）。

## 3. 合并时的注意事项

1. **`index.html` 的连帽小旅伴改动归属另一 agent，严禁被本补丁覆盖或误提交**。本补丁对 `index.html` 只有上海段 1 个 hunk（+12/-0），包含：
   - CSS：`.ws-preview-stage` 的 `height: 336px` → `height: clamp(220px, calc(100vh - 492px), 336px)`（容易误判为普通布局，实为工坊改动，**必须留给另一 agent**）
   - CSS：`.ws-3d-hint` 样式整体替换为 `.ws-hood-switch` / `.ws-hood-switch button` / `.ws-hood-switch [aria-pressed=true]`
   - HTML：`ws-kicker` 的「9,216 种组合」改为 `<span class="ws-count"></span>`；`ws-sub` 文案改为「拖动小旅伴转一圈，试试戴帽和脱帽的样子。」；`.ws-3d-hint` 换为 `wsHoodUp`/`wsHoodDown` 按钮组；`ins-note` 第 ① 条文案
   - JS：`HOOD_OFF` / `lastHood` / `comboCount` / `.ws-count` 填充 / `choosePart()` / `hoodUp`/`hoodDown` onclick / `buildWorkshopControls` 内 `wearing`、`aria-pressed`、过滤 `HOOD_OFF` 选项与改绑 `choosePart`
2. **`index.html` 可用 `git add -p` 精确拆 hunk**：该文件共 9 个 hunk，上海 hunk 是第 3 个（`@@ -730,6 +738,18 @@`），其余 8 个均属连帽小旅伴。拆提交时只需选中/排除这一块。
3. **已包含 P0-2 的工作区不要重复 apply**：若 `index.html` / `longscroll.html` 已含「上海 P0-2 层位修复」注释块，`git apply --check` 会失败，这是「已应用」而不是补丁损坏；可用 `git apply --check --cached` 只对索引校验，或对干净的 `3bde200` 工作树应用。
4. **不要动 PNG 素材**：P0-2 只改两页原型层位 CSS，未改 `cities-data.js` 路径；回滚同样只需删除两文件中「上海 P0-2 层位修复」注释 + 4 条规则（`index.html` 连同其前导空行），无需回退素材。
5. **跨页一致**：两页必须同进同退，否则长卷与 index 的上海构图会不一致（两页上海段共用同一套层位值）。
6. **与 `TODO.md` ⑬ 条、`docs/decisions/2026-12-17-p0-2-shanghai-seam-fix.md` 的对应**：文档记录的是修复内容与实测；本补丁是同一修复的可独立应用形式。本任务未修改 `TODO.md` 或任何现有文档。

## 4. 本任务未做 / 遗留

- 未 `git commit`、未改任何现有文件、未动 PNG（按要求）。
- 未做合并决策（由 owner 主导）；方案一/二/三为建议顺序。
- 若 owner 决定采纳 rudderfish 的 `zx-tokens.css` 单一数据源，需要另立任务把上海 4 条规则迁入 `zx-tokens.css` 并基于其中 `v4` 素材复核实测（`163287a` 的旧值不可沿用）。
- 工作区 .work/ 下临时脚本（已 gitignore）可随时清理，不影响仓库。
