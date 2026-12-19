# Ardot「救救我的 AI 味儿」参赛材料终稿预检报告（Submission Readiness Audit）

> **预检时间**：2026-12-17 18:10（GMT+8）｜ **距离截稿（2026-12-20 23:59）**：约 **77.8 小时（3 天）**（建议最晚 **12-20 20:00** 提交，留足 4 小时余量）
> **预检视角**：大赛评委（70% 审美体验 / 25% 一致规范完整 / 5% 改造说明 + BONUS ①/②）× 报名审核者（硬性门槛核查）
> **审计范围**：全仓库文档、配置、脚本、原型代码与磁盘素材（只读清点；未修改任何既有文件、未动素材、未操作 Ardot 画布、未查看 `docs/assets/samples/` 原稿视觉）

---

## 0. 结论先行

### 0.1 能不能现在提交？

**❌ 不能提交（红灯 🔴 ｜ 提交视角整体就绪度：~42%）**

项目在**上游研究、15 城分层素材（磁盘 106 张 / 原型在用 82 张）与本地双 Web 原型**上完成度极高（约 85%），但**比赛硬性受理与得分所需的官方交付物几乎全处于“未落盘”或“占位草稿”状态**：

| 维度 | 准备度 | 状态 | 一句话实情 |
| --- | --- | --- | --- |
| 设计研究与 15 城分层素材库 | **92%** | ✅ 基本齐备 | 15 城 106 张成品 PNG 落盘（82 张在用，0 断链），经过 v2/v3/v4 与上海 P0-2 多轮视觉验收 |
| 本地交互原型（`index.html` / `longscroll.html`） | **82%** | ⚠ 双轨分叉 | 两页视觉层位已同步到 v4+P0-2，但城市顺序、间奏数、旅伴（L5.5）与小玩意儿（L6.5）尚未归一 |
| **Ardot 平台正式设计稿（硬性门槛）** | **0%** | **❌ 缺失** | 本地 MCP 仅跑通连通测试（留有一份探针测试文件），**正式参赛 5 页架构尚未在 Ardot 内建稿，无作品链接** |
| **设计说明 & 报名表字段（硬性门槛）** | **15%** | **❌ 缺失** | `submit-drafts.md` 仍为 12-14 赛道未定占位模板；`submit-checklist.md` §6 报名表字段空白待 owner 抄回 |
| **BONUS ① `design.md` / 设计 Skill** | **70%** | **⚠ 部分** | `docs/design.md` 已有 448 行深度初稿，但缺 Ardot 链接、缺 R1 原稿实测数、含 5 处待拍板、未同步 v3/v4/11,520 口径 |
| **BONUS ② 社媒传播物料与发布** | **10%** | **❌ 缺失** | 文案仍为 UI 占位稿；仓库内 **0 条 60fps 动效录屏、0 张前后对比图、无 `social-evidence/`、尚未发帖** |

---

### 0.2 最关键的三件事（按生死优先级排序）

1. **【P0 · 阻塞提交】立刻冻结 4 项输入并启动 Ardot 5 页分层建稿（目标 12-18 晚跑通样板、12-19 晚全卷清零）**
   - **现状**：`TODO.md` ⑤/⑥ 均未勾选，仓库中不存在任何参赛 Ardot 文件链接；且合稿规范 `docs/design-tokens.json` 与 `docs/layer-assembly-spec.md` 停在 **v2（76 张素材）**，若直接照它建稿会把 Owner 已推翻的 v2 深圳/上海/广州旧构图搬进画布。
   - **关键动作**：① Owner 拍板最后 4 项未决（品牌名、旅伴 2D 纸偶 vs 3D 连帽手办路线、Mode A 唯一 15 城上卷顺序、R1 打开样本）；② 补跑 `R1` 原稿纯文字只读提取产出 `docs/research/sample-mkt2-content-brief.md`；③ 刷新 `design-tokens.json` 与 `layer-assembly-spec.md` 对齐 v4+P0-2（82 张在用 PNG）；④ 用 `ardot-local` MCP 建 5 页完整图层拆分稿并无痕验收权限。
2. **【P0 · 阻塞提交】12-18 前打开报名表回填真实字段 + 彻底重写「折行 2026」设计说明与 `design.md` 终稿**
   - **现状**：`submit-checklist.md` §6 腾讯文档报名表字段未抄回；`submit-drafts.md` 满篇仍是「KPI 卡 / 抽象几何 / `【样本名】` / `【数字】`」；`design.md` 仍标 `v1 草稿`。
   - **关键动作**：Owner 5 分钟打开报名收集表抄回真实字段与字数限制 → `agy-neon` 立刻按「折行 2026」定稿重写 ≤600 字设计说明（标准版 + 250 字精简版），并在 R1 与 Ardot 落盘后完成 `docs/design.md` 终稿封版（去草稿标签、补实测数字、填链接）。
3. **【P1 · 窗口急迫】12-18 晚前产出 60fps 动效录屏 + 组图并抢发 BONUS ② 首波/主帖**
   - **现状**：距截稿仅 3 天，公开可索引池仍零参赛作品（见 `docs/research/social-scan-1216.md`），但发帖需要 24–48 小时发酵数据；当前 0 视频、0 图、文案未重写。
   - **关键动作**：`zcode / mcode` 用 Playwright + FFmpeg 基于原型确定性录出 9:16 60fps 长卷演示视频并导出 3:4 对比/分镜图 → `agy-neon` 重写适配「折行 2026」的小红书/视频号/抖音文案（锁死 3 话题 + `@腾讯设计Ardot`）→ Owner 于 **12-18 晚**首发并建立 `social-evidence/` 留档。

---

## 1. 参赛提交物逐项核对清单（评委 / 审核者视角）

> 状态图例：`✅ 齐备` ｜ `⚠ 部分` ｜ `❌ 缺失` ｜ `⏳ 待 owner`

| 编号 | 提交项 | 比赛硬性/加分要求 | 当前状态 | 核查实情与证据 | 距离可提交还差什么 |
| --- | --- | --- | --- | --- | --- |
| **①** | **Ardot 平台作品链接** | 必须在 Ardot 平台内完成；提交评审可访问的 Ardot 文件链接（**硬性门槛**） | **❌ 缺失** | **尚未建稿。** `TODO.md` L24–25（⑤ Phase 3 标杆建稿 / ⑥ 批量落地）均未勾选；`docs/local-mcp-test.md` L60/86 仅有一份含 2 个测试探针的空白测试文件 `758039407578236`；`docs/decisions/2026-12-17-owner-four-city-v4-revision.md` L152 明确记载「新增素材尚未经 `ardot-local` MCP `upload_images` 置入画布」；全文检索 `ardot.tencent.com/file/` 仅出现官方 8 个公开样本链接，无我方参赛链接。 | 1. Owner 在客户端复制 MKT-2 样本到自有 `readwrite` 文件并点亮本地 MCP；<br>2. 通过 `ardot-local` MCP 落地 Page 1–5 完整分层稿；<br>3. 生成公开分享链接并用无痕窗口验证可读。 |
| **②** | **设计说明** | 简短清晰的设计说明（建议 ≤600 字，占评分 **5%**，**硬性门槛**） | **❌ 缺失** | `docs/submit-drafts.md` 仍为 **2026-12-14 赛道未定 v1.0 模板**（UI 版与营销通用版并列，正文充斥「KPI 卡 / 抽象几何 / 提案 PPT / `【样本名】` / `【数字】`」占位符）；虽然 12-16 对齐 pass 在文件头部加了「须按折行 2026 重写」口径注（L4），但**正文一字未改**。 | 1. 删除 UI 版与通用占位模板；<br>2. 按「折行 2026」定稿方案重写 500 字标准版 + 250 字精简版 + 80 字超短版；<br>3. R1 回读与 Ardot 建稿后回填实测数字（原稿问题数、Token 数、图层数、链接）。 |
| **③** | **BONUS ① `design.md` / 设计 Skill** | 提交「去 AI 味儿、有审美」的 `design.md` 或可复用设计 Skill（**加分项 ①**） | **⚠ 部分** | `docs/design.md` 已成文 448 行，覆盖「审美判断（D1–D8 + 5 真实取舍）+ 6 大系统 30 条规则 + 6 段 SOP + 复用指南 + 诚实边界」，质量骨架极强。**但当前仍为 `v1 草稿`（L3），尚未达提交级**：<br>① 头部缺最终 Ardot 参赛链接（L4）；<br>② §2.1 `D1–D8` 缺 MKT-2 原稿实测证据（L24/423，因 R1 尚未回读）；<br>③ §6.4 留有 **5 项 `【待 Owner 拍板】`** 未清空（L430–436）；<br>④ 内容停留在 12-16 v2 返工前（写三城 v2「挂起返工」L424、素材停在「70 主/74 文件」L412、旅伴停在「2,304 组合」L14/255、未同步 v3 七城与 v4 四城修订及 `design-tokens.json` 251 变量体系）；<br>⑤ 篇幅约 1.4 万字，偏长（`design-md-skeleton.md` L19 建议正文 1,500–3,000 字 + 附录）；<br>⑥ 若冲 Skill 加分，尚无封装好的 `SKILL.md` 包。 | 1. 清空全部 5 处 `【待 Owner 拍板】` 并去掉 `v1 草稿` 标记；<br>2. 填入 Ardot 链接与 R1 原稿实测数据；<br>3. 同步 v2/v3/v4 实绩、106/82 素材口径、251 Token 与最终旅伴组合口径；<br>4. 增补一页执行摘要（控制评委前 3 分钟阅读成本）；<br>5. （可选）按官方 Skill 规范打包 `SKILL.md`。 |
| **④** | **BONUS ② 社媒素材与发布** | 小红书 / 视频号 / 抖音任一（鼓励多平台）发布作品 + 思路；必带 `#腾讯设计Ardot #救救我的AI味儿 #AI设计工具` + `@腾讯设计Ardot`；无版权/肖像风险（**加分项 ②**） | **❌ 缺失** | **四要素几乎全空**：<br>① **文案**：`docs/social-copy-drafts.md` 仍为 12-14 UI 占位模板（L29–60 仍是「KPI 卡 / 卡片边框 / `【数字】`」），未按「折行 2026」重写；<br>② **动效录屏**：全仓库（除 `.work` Chrome 扩展自带文件外）**0 条 `.mp4/.mov/.gif`** 录屏视频；<br>③ **前后对比图与组图**：无 3:4 小红书首图/拆解图，也无从 Ardot 导出的画布截图；且因视觉隔离政策，若要发「前后对比」需确认如何合规获取原稿对比截图或改用「品类痛点对比 vs 折行成品」叙事；<br>④ **发布与留档**：无 `social-evidence/` 目录，`social-plan.md` §6 台账全空；`social-scan-1216.md` 建议的 3 分钟 App 内话题扫描亦未完成。 | 1. 重写适配「折行 2026」的 3 平台文案包（保留 3 必带话题 + `@腾讯设计Ardot`）；<br>2. 确定性录制 60fps 9:16 动效大片（Playwright + FFmpeg）并加字幕；<br>3. 制作 6 张 3:4 组图（封面/核心判断/纸雕分层/4 模式/Ardot 图层面板证据）；<br>4. Owner 12-18 晚起发布并建 `social-evidence/` 留档（含时间戳截图）。 |
| **⑤** | **作品说明 / 图层级联完整性** | **硬性门槛**：必须为图层拆分的完整设计稿，**整图（扁平化单图层）提交不受理** | **⚠ 部分** | **本地素材与原型端 ✅ 满足图层化条件，但 Ardot 画布端 ❌ 未落地且合稿规范已过期**：<br>① 磁盘 `prototype/assets/cities/` 有 **106 张**独立透明通道 RGBA PNG（单城已拆 `L1 远层 / L2 中景左 / L3 中景右 / L4 主锚点 / L5 前景（含左右拆分）/ L6 飞行`），原型实际引用 **82 张**，0 缺失，完全可分图层通过 `upload_images` 置入并叠加原生矢量 `L0.5`、`L5.5` 与原生文本 `L7`；<br>② **但致命隐患在于**：合稿蓝图 `docs/layer-assembly-spec.md` 与 `docs/design-tokens.json` 建于 12-16 v2 阶段，仅映射 **76 张 PNG**（缺 16 张 v3/v4 新在用图、仍指 10 张已停用旧图），且保留了 Owner 在 v3 明确否决的「`light 5 城无 L2/L3`」「深圳 `l2 z=33`、广州 `l3 z=34` 压在主体前」等过时参数；<br>③ Ardot 内尚未真正置入任何城市图层，未跑 `CaptureLayout` 与裸名/裸色审计；<br>④ `R1` 原稿纯文字回读未完成（仅 `sample-mkt2-content-brief-skeleton.md` 存在，`sample-mkt2-content-brief.md` 缺失），`Page 1` 映射对照表无法成实。 | 1. 立即重跑/更新 `scripts/generate_design_tokens.py` 及 `design-tokens.json` / `layer-assembly-spec.md`，同步 v3/v4/P0-2 全部 82 张在用 PNG 与最新锚框/z-order；<br>2. 完成 R1 纯文字只读提取；<br>3. 在 Ardot 画布按 5 页架构分层装配并执行 `CaptureLayout(problemsOnly: true) == []`、裸色=0、默认名=0 清零审计。 |
| **⑥** | **报名表单所需字段清单** | 腾讯文档收集表提交（`https://doc.weixin.qq.com/forms/AJEAIQdfAAoAJsAbgY0AAgCNkcvrjSLSf`） | **⏳ 待 owner** | `docs/submit-checklist.md` §1–§5 的官方四步流程、硬门槛、提交前 30 分钟核查项框架完整够用，**但 §6「报名表问题字段」仍为完全空白（仅有 2 行 `待填写`）**。因为收集表为 JS 渲染且需微信登录，Agent 无法匿名读出实际必填项、字数上限、是否要求单独上传 `design.md` 附件/链接、社媒链接填写格式等。 | Owner 用微信打开报名收集表，逐项抄回字段名、是否必填、格式与字数限制，回填 `docs/submit-checklist.md` §6 与 `docs/submit-drafts.md` §6（约 5 分钟即可解除全队盲写风险）。 |

---

## 2. 全项目一致性复核

### 2.1 15 城口径是否全文档统一（15 城主线 + Top20 附注）

- **总体结论**：**✅ 基本统一（仅存 1 处极轻微历史表述残留，无执行歧义）**
- **已验证对齐处**：经 `2026-12-16-owner-three-decisions-doc-alignment.md` 19 处落盘修改后，`AGENTS.md`、`README.md`、`PLAN.md`、`TODO.md`、`docs/design-spec-v1.md`、`docs/city-design-principles.md`、`docs/direction-decision.md`、`docs/research/cities-landmarks.md`、`docs/research/city-landmarks-atlas.md`、`docs/research/visual-motion-references.md`（L598 实列 17 城处已补口径注）均已明确「产品城市池为 **15 城主线**，Top20 保留为规范页附注」。
- **微小残留**：`docs/research/visual-motion-references.md` L15 速览表仍写「22 城批量复制的边际成本最低」（属 Phase 1 研究期原文，不影响下游）；`docs/research/mascot-avatar-research.md` 仍偶见「15–20 城」研究期表述。对外提交文档（`design.md`、`submit-drafts.md`、`social-copy-drafts.md`）统一锁死「15 城主线（规范页附 Top20 资产矩阵）」即可。

---

### 2.2 视觉方向是否只有一处权威（`design-spec-v1.md` 定稿正文为准）

- **总体结论**：**⚠ 口头已统一，但存在 3 处实质性未收口分叉（开工建 Ardot 前必须拍板）**
  1. **引用节号悬空（`§2.5` 不存在）**：`2026-12-16-owner-three-decisions-doc-alignment.md` L11/15 已注明 Owner 原话指向「`design-spec-v1.md` 正文 §2.5」，但现行 `docs/design-spec-v1.md` 只有 `§1–§5` 与 `§2.1`，**无 `§2.5` 小节**。当前靠「以定稿正文为准」兜底，建议在 `design-spec-v1.md` 明确确认或补齐对应节号。
  2. **旅伴视觉媒介与形态分裂（最大视觉分叉）**：
     - 权威定稿 `docs/design-spec-v1.md`（L20/79）与 `docs/design.md`（`AVA-01`–`AVA-04`）规定的是 **2D 多层剪纸旅人**（2.5 头身、19 主组件/24 图层、4 套低饱和纸色板 `Kraft/MistBlue/Moss/Terracotta`、2,304 组合）；
     - 而当前主交互原型 `prototype/index.html` 已切换为 `prototype/hooded-companion.js` 驱动的 **3D 搪胶盲盒「连帽小旅伴 A」**（含戴帽/脱帽、4 套糖果粉彩配色 `蜜桃/海盐/葡萄/青提`、**11,520 种组合**，并有 9 个 `.glb`/`.blend` 3D 模型文件）；
     - 另一原型 `prototype/longscroll.html` 则**完全没有 L5.5 旅伴层**（也无 `hooded-companion.js`）。
     - **后果**：进入 Ardot `Page 2` 与 `Page 4` 时，Worker 不知道该画 2D 剪纸旅人组件库还是放 3D 连帽小旅伴渲染立绘。
  3. **15 城专属小玩意儿动画（`L6.5`）边界未冻结**：`prototype/index.html` 已接入 `prototype/city-toys.js`（15 城循环微动画），`prototype/longscroll.html` 未接入；该层与 `rules-library.md` `M1`（循环装饰动画 = 0）的张力在 `docs/design.md` §6.3/6.4 仍标 `【待 Owner 拍板】`。

---

### 2.3 素材台账与磁盘是否一致（`asset-ledger.md` 100 张 vs 磁盘实际）

- **磁盘实测（2026-12-17 18:10 扫描）**：
  - `prototype/assets/cities/**/*.png`：**106 张**（15 城分布：上海 12、深圳 15、厦门 10、广州 9、杭州 8、北京/重庆/昆明各 6、成都/西安/南京/长沙/哈尔滨/三亚各 5、武汉 4）。
  - `prototype/assets/_raw/`：**138 张 PNG**（+ 16 个 `.py` 脚本 = 154 文件）。
  - `prototype/assets/companion/`：**34 个文件**（含 GLB/Blend 与多视角预览图）。
  - 原型实际引用（去重）：**82 张**（`cities-data.js` 引用 80 张、`longscroll.html` 引用 82 张〔多出 `hangzhou/l5_fg.png` 与 `sanya/l5_fg.png` 作对推合拢补底〕、`index.html` 内联 3 张，**缺失链接 = 0**）。
- **逐份台账核对结论（⚠ `asset-ledger.md` 靠 §8 增量追平磁盘，但上游/下游 5 处文档严重脱节）**：

| 文档 / 数据源 | 记载张数 | 与磁盘（106 张）/ 原型在用（82 张）的差异 | 影响评级 |
| --- | --- | --- | --- |
| `docs/research/asset-ledger.md` | §1–§7 快照 **100 张** + §8 增量 **+6 = 106 张** | ✅ **与磁盘 106 张一致**（§8 已逐张登记 v4 新增 6 张，`_raw` 138 张亦在 `asset-raw-registry.md` 头部同步）；但 §1–§7 正文「在用 81 张」未随 v4 更新为 82 张 | 低（可读懂，建议补注） |
| **`docs/design-tokens.json` & `design-tokens.md` & `layer-assembly-spec.md`** | **76 张（v2 快照）** | ❌ **严重过期！** 缺 **16 张 v3/v4 新在用图**（哈尔滨/昆明/厦门 L2&L3、上海 `l1_far_v5`/`l3_mid_right_v3`、深圳 `l2_v4`/`l3_v3`/`l4_v3`/`l5_v3`、厦门 `l5_fg_v2*`、广州 `l3` 回退 v1），且仍指 **10 张已停用旧图**（含上海/深圳/广州 v2、厦门 v1 `l5`）；且 `layerOverrides` 仍保留 v2 的 `深圳 l2 z=33 / 广州 l3 z=34` 与上海旧坐标（未含 P0-2 修复） | **高（直接误导 Ardot 建稿！）** |
| `docs/asset-production-guide.md` | 头部写「73 张」；§3.1 逐项缺 7 张 | ⚠ 头部「73 张」已过期；§3.1 已补入 v4 的 5 张在用件，但仍缺 `beijing/l6_fly.png`、`hangzhou/l6_fly.png`（在用！）及 5 张历史/未登记件（见 `asset-ledger.md` §4） | 中 |
| `docs/design.md` L412 | 「70 张主素材（含左右拆分共 74 个文件）」 | ⚠ 漏计 2 张杭州拆分件（首版实为 76 文件），且未更新至 v2/v3/v4（106 张成品 / 82 张在用） | 中（影响 BONUS ① 可信度） |
| `TODO.md` L16 / `README.md` L77 | `TODO` 写「73 张」；`README` 目录树写「杭州 5/5、北京 3/5、重庆 4/6」 | ⚠ 历史快照未刷新 | 低 |
| 未决单件与边缘 QA 遗留 | `guangzhou/l4_hero_v3.png`（未接入未登记）；`shenzhen/l4_hero_v3b.png`（备选未接入）；16 张早期基线件来源不可考；`beijing/l4_hero.png`(14px) / `hangzhou/l3_mid_right.png`(11px) 残留偏高 | ⚠ 均记录在 `asset-ledger.md` §6–§8，进入 Ardot 前建议决定 `guangzhou/l4_hero_v3.png` 是否启用，并放大复核上述 2 张早期件 | 中 |

---

### 2.4 文档间关键数字与结构打架抽查

| 抽查项 | 基准值 | 抽查覆盖文件 | 一致性 | 冲突明细与定位 |
| --- | --- | --- | --- | --- |
| **总天数 / 住宿晚数** | **48 天 / 36 晚** | `design-spec-v1`、`design.md`、`narrative-storyboard-v1`、`cities-data.js`、`index.html`、`longscroll.html` | **✅ 一致** | 全文档一致；且脚本实算 `cities-data.js` 与 `longscroll.html` 15 城 `stay` 加和均为 **48 天 / 36 晚**，100% 闭环。 |
| **全年总里程 / 步数 / 出行次数 / 敦煌遗憾** | **23,860 km / 684,200 步 / 18 次 / 214 天** | `design-spec-v1`、`design.md`、`narrative-storyboard-v1`、`2026-12-16-longscroll-prototype.md`、`cities-data.js`、`index.html`、`longscroll.html` | **✅ 一致** | 全部文件与两套原型代码完全一致，0 处打架。 |
| **旅伴组合数** | 未冻结 | 11 份文档 + 2 个 JS/HTML | **❌ 严重打架（三口径）** | ① **`2,304`**：`design-spec-v1.md` L23/79、`design.md` L14/255、`PLAN.md` L11、`TODO.md` L12/18、`mascot-avatar-research.md`、`figurine-3d.js`；<br>② **`9,216`**：`TODO.md` L20、`2026-12-16-hooded-companion-hair.md` L6；<br>③ **`11,520`**：`2026-12-16-hooded-companion-hair.md` L15 与 **`prototype/index.html` 实机实时渲染值**（`hooded-companion.js`：`4配色×5兜帽×4发型×3表情×4雨衣×3鞋履×4随身物 = 11,520`）。 |
| **Token 变量数** | **251** | `design-tokens.json`、`design-tokens.md`、`layer-assembly-spec.md`、`design.md` | **⚠ 数值一致但内容过期** | `design-tokens.json` 实测 `applyVariablesPayload` 确为 **251**（115 COLOR + 69 FLOAT + 33 BOOLEAN + 34 STRING），与 `design-tokens.md`、`layer-assembly-spec.md` 一致；但 JSON 内素材与层位覆盖停在 v2，且 `design.md` 尚未写入 251 与 `ZHEXING2026` 集合名。 |
| **Mode A 15 城上卷顺序 & 间奏次数** | 未冻结 | `design-spec-v1`、`narrative-storyboard-v1`、`design-tokens.json`、`layer-assembly-spec`、`cities-data.js`、`index.html`、`longscroll.html` | **❌ 严重打架（三版本）** | ① **`design-spec-v1.md` §2.1 & `design.md` COL-03**：`北京→上海→杭州→[间奏1·轨迹]→重庆→南京→西安→成都→[间奏2·之最]→长沙→深圳→广州→[间奏3·敦煌]→武汉→昆明→厦门→哈尔滨→三亚`（**3 间奏**）；<br>② **`narrative-storyboard-v1.md` §2 & `cities-data.js` / `index.html`**：`北京→杭州→武汉→重庆→长沙→厦门→成都→上海→南京→西安→深圳→广州→昆明→哈尔滨→三亚`（故事板写 **3 间奏**，但 `index.html` **未渲染间奏页**）；<br>③ **`longscroll.html` & `design-tokens.json` & `layer-assembly-spec.md`**：`杭州→北京→重庆→[间奏·那一天]→上海→成都→西安→广州→南京→长沙→深圳→[间奏·敦煌]→武汉→昆明→厦门→哈尔滨→三亚`（**2 间奏**，且 `layer-assembly-spec` 声明「不得重排」）。<br>**注**：建 Ardot `Page 2` 前必须只锁死 1 套顺序！ |
| **字阶与阴影参数** | 以 `design-tokens` 实值为准 | `city-design-principles.md`、`design.md`、`design-tokens.md` | **⚠ 存在两代参数** | `city-design-principles.md` & `design.md` 写 6 档字阶（`11/13/15/20/28/36px`）与 Hero 影 `0.17`；`design-tokens.md` 已按原型细化为 16 个角色档（`10–96px`）与 Hero 影 `0.22` 并声明取代旧值；`design.md` 终稿需同步避免自相矛盾。 |
| **R1 交付路径名** | `docs/research/sample-mkt2-content-brief.md` | `PLAN.md`、`direction-decision.md` | **⚠ 轻微笔误** | `direction-decision.md` L101 写作 `docs/sample-mkt2-content-brief.md`，其余所有文档写 `docs/research/sample-mkt2-content-brief.md`（当前两处均不存在）。 |
| **Git 工作区存档状态** | 代码已 commit | `git status --short` | **⚠ 待归档** | 最新 commit 为 `3bde200`（v4 四城修订），当前工作区另有 **6 个已修改文件**（`TODO.md`、`hooded-companion.js`、`index.html`、`longscroll.html` 等含上海 P0-2 修复与脱帽双形态）及多份新增决策/研究文件尚未 commit 存档。 |

---

## 3. 缺口清单（按三档分类 + 执行分工 + 倒排时间表）

> 截止线：**2026-12-20 23:59**（内部锁定提交线：**2026-12-20 20:00**）
> 执行者标识：`owner`（人工拍板/客户端/报名表/发帖）｜`zcode` / `mcode`（批量执行/MCP 建稿/录屏脚本）｜`agy-hydrogen`（执行类）｜`agy-neon`（起草/定稿/审计类）

### 3.1 第一档：阻塞提交（P0 — 缺任意一项将无法受理或直接出局）

| 编号 | 缺口项 | 建议具体动作 | 建议执行者 | 倒排截止时间 |
| --- | --- | --- | --- | --- |
| **B-01** | **Owner 最终拍板 + 打开报名表与 Ardot 样本** | 1. 一次拍板 4 项未决：① 品牌名锁「折行 2026」；② Ardot 交付稿旅伴走 **2D 纸偶（2,304）** 还是 **3D 连帽小旅伴 A（11,520）**；③ Mode A 15 城唯一上卷顺序（建议选 `longscroll.html` 杭州开场 2 间奏版或 `design-spec-v1` 北京开场 3 间奏版，并顺带确认 `guangzhou/l4_hero_v3.png` 是否启用 & `L6.5` 动画边界）；<br>2. 微信打开腾讯文档报名表，抄回真实字段与字数上限填进 `docs/submit-checklist.md` §6；<br>3. 在 Ardot 桌面端复制 MKT-2 样本（`748329585824890`）到自有 `readwrite` 文件并点亮右侧「本地 MCP → 已连接」（`adapters: 1`）。 | **owner** | **12-17 晚（今晚 23:00 前）** |
| **B-02** | **R1 原稿纯文字只读回读（`sample-mkt2-content-brief.md` 缺失）** | 在本地 MCP `adapters: 1` 且仅用只读白名单工具（禁截图/禁看图）下，按 `sample-mkt2-content-brief-skeleton.md` §6 对 MKT-2 样本跑完 Q0–Q17 纯文字提取与节点计数（颜色/圆角/字号/模块数），落盘 `docs/research/sample-mkt2-content-brief.md`。 | **mcode** 或 **agy-hydrogen** | **12-18 02:00 前**（拿到客户端连接后 30 分钟内完成） |
| **B-03** | **合稿蓝图 `design-tokens.json` & `layer-assembly-spec.md` 过期（停在 v2 76 张）** | 在 Ardot 批量建稿前，先按拍板的唯一 Mode A 顺序与当前原型 v4+P0-2 实值（82 张在用 PNG + 最新锚框/z-order，去除已否决的 `z=33/34`）重跑 `scripts/generate_design_tokens.py` 并更新 `docs/design-tokens.json`、`docs/design-tokens.md`、`docs/layer-assembly-spec.md`。 | **zcode** 或 **agy-hydrogen** | **12-18 09:00 前** |
| **B-04** | **Ardot 平台 5 页完整分层设计稿建稿（0% → 100%）** | 通过 `ardot-local` MCP 落地完整 5 页（`01_总览映射`、`02_连续长卷主稿`、`03_城市原则与15城资产矩阵`、`04_旅伴组件库`、`05_三态动效分镜板`）：先落 `ApplyVariables(ZHEXING2026)` + `ApplyStyles(PaperShadow/*)`，再分批 `upload_images`（≤20 张/批）独立置入 82 张分层素材 + 原生矢量 `L0.5` + 原生文本 `L7`，保留原稿对照页（不碰原稿视觉）。 | **zcode + mcode**（夜间并行分段） / **agy-hydrogen**（样板与装配） | **标杆 3 城：12-18 14:00**<br>**全 5 页合稿：12-19 14:00** |
| **B-05** | **Ardot 合稿清零审计 + 分享链接无痕权限验证** | 对全部主 Frame 跑 `CaptureLayout(problemsOnly: true) == []`、`FetchVariables()` 裸色=0 差集审计、默认名 `Frame/Rectangle + 数字 == 0` 扫描、字体核验；生成 Ardot 公开分享链接并由 Owner 在无痕窗口实测可完整打开（非无权限）。 | **mcode / agy-hydrogen**（脚本审计）+ **owner**（无痕验收） | **12-19 20:00 前** |
| **B-06** | **正式设计说明定稿（重写 `docs/submit-drafts.md`）** | 删除 UI 模板与全部 `【占位】`，按「折行 2026」定稿 + R1 原稿实测数 + Ardot 实测图层/Token 数，写出 **500 字标准版 + 250 字精简版 + 80 字超短版**（符合「一句话主张→原稿问题→核心取舍→结果与体系 + 保留/不做」，0 禁用词）。 | **agy-neon** | **初稿：12-18 12:00**<br>**填实测数终稿：12-19 22:00** |
| **B-07** | **填写并提交报名表单 + 留存提交回执** | 核对 `submit-checklist.md` §4 提交前 30 分钟检查项全部打勾，在腾讯文档收集表提交 Ardot 链接 + 设计说明 + BONUS ①/② 链接，并截图留存提交成功回执。 | **owner** | **12-20 20:00 前**（距官方 23:59 留 4h 缓冲） |

---

### 3.2 第二档：影响评分（P1 — 不阻塞受理，但直接拉高 70% / 25% 评分与 BONUS ①/② 大幅加分）

| 编号 | 缺口项 | 建议具体动作 | 建议执行者 | 倒排截止时间 |
| --- | --- | --- | --- | --- |
| **S-01** | **BONUS ① `docs/design.md` 升级为提交级终稿** | ① 去 `v1 草稿` 标记、清空 5 项 `【待 Owner 拍板】`；② 填入 Ardot 正式链接与 R1 原稿实测数据（D1–D8 证据列）；③ 同步 v2/v3/v4/P0-2 实绩、106/82 素材账、251 Token 集（`ZHEXING2026`）、16 档实测字阶/投影、最终旅伴口径（2,304 或 11,520）；④ 开头增补 1 页「评审 2 分钟速览摘要」，降低 1.4 万字长文阅读阻力。 | **agy-neon** | **结构升级版：12-18 16:00**<br>**终稿封版：12-19 23:00** |
| **S-02** | **BONUS ② 社媒 60fps 动效演示大片录制（0 → 1）** | 先决定录屏载体（建议以 `longscroll.html` 补接 `L5.5` 或以 `index.html` 隐去调试壳纯手机 390×844 @2x 录制）；用 Playwright 逐帧步进 `10px` 截帧 + `ffmpeg -framerate 60` 合成 35–45 秒 9:16 丝滑演示大片（含 4 模式切换 + 15 城无缝聚拢），加干净大字字幕。 | **zcode** 或 **agy-hydrogen** | **12-18 15:00 前** |
| **S-03** | **BONUS ② 社媒文案重写 + 3:4 组图制作** | 彻底重写 `docs/social-copy-drafts.md`（告别 UI 模板，围绕「折行 2026 · 一条 15 城多层剪纸长卷」写出小红书 A 主帖 / B 过程干货帖 / 视频号&抖音 45 秒口播脚本，锁死 `#腾讯设计Ardot #救救我的AI味儿 #AI设计工具` + `@腾讯设计Ardot`）；制作 6 张 3:4 组图（首图冲击对比 / 纸雕分层拆解 / 4 套叙事含 Mode D 零空格 / Ardot 图层面板证据截图）。 | **agy-neon**（文案）+ **zcode / agy-hydrogen**（导图拼图） | **12-18 17:00 前** |
| **S-04** | **BONUS ② 首波 & 主帖抢发 + `social-evidence/` 建档** | Owner 先做 3 分钟小红书/抖音 App 内话题扫描回填 `social-scan-1216.md` §2；于 **12-18 18:00–21:00** 首发小红书/视频号主帖（抢「前 10 名」福利与 48h 流量发酵窗），12-19 晚发 Ardot 画布完成态 + 前后/分层拆解二波帖，建立 `social-evidence/` 按发布当天 / 提交前 / 公示前三次带时间戳截图留档。 | **owner** | **首波/主帖：12-18 21:00 前**<br>**二波收口：12-19 21:00 前** |
| **S-05** | **两套原型（`index.html` vs `longscroll.html`）功能与顺序归一** | 解决两页分叉：统一采用 Owner 拍板的唯一 Mode A 15 城顺序；确保用于录屏和评审演示的那一页同时具备「呼吸间奏 + L5.5 旅伴 + 15 城 v4+P0-2 最新构图」，避免录屏与 Ardot Page 2 长卷顺序对不上。 | **zcode** 或 **mcode** | **12-18 12:00 前** |
| **S-06** | **数字与台账微瑕收口 + Git 代码里程碑归档** | ① 将当前工作区 6 个未提交修改（上海 P0-2 + 脱帽双形态等）与文档归档为清晰语义化 commit；② 顺手修正 `asset-production-guide.md` 头部「73 张」与缺失 7 行（含在用 `beijing/l6_fly`、`hangzhou/l6_fly`）、`README.md` 过时目录注释、`direction-decision.md` L101 路径笔误；③ 放大复核 2 张早期基线图（`beijing/l4_hero.png`、`hangzhou/l3_mid_right.png`）。 | **mcode / agy-hydrogen** | **12-18 14:00 前** |

---

### 3.3 第三档：可选加分（P2 — 锦上添花，在 P0/P1 稳过后再做）

| 编号 | 缺口项 | 建议具体动作 | 建议执行者 | 倒排截止时间 |
| --- | --- | --- | --- | --- |
| **O-01** | **将 `design.md` 同步封装为 Anthropic / Ardot 规范设计 Skill（`SKILL.md`）** | 除 `docs/design.md` 外，把「中国城市多层剪纸长卷 + 自适应年报 + Ardot 本地 MCP 质检」提炼为可直接安装复用的独立 `skills/zhexing-papercut-report/SKILL.md`（+ 脚本索引），双保险拉满 BONUS ①。 | **agy-neon** | **12-19 下午** |
| **O-02** | **深圳 v4 微调（左缘椰树冠出血 / 春笋高度 356→372）** | 见 `2026-12-17-owner-four-city-v4-revision.md` §8 第 1–3 条，仅当 Owner 目检觉得需要再调时执行（保持 Append-Only，不覆盖旧图）。 | **owner 决定 → zcode 执行** | **12-18 上午前**（过时不折腾） |
| **O-03** | **2 个纯矢量 SVG 小样验证（祈年殿 + 洪崖洞 `html_to_ardot`）** | 若 Ardot 分层透明 PNG 已满足图层拆分合规且评审观感已够惊艳，本项可降级跳过；仅当时间充裕且希望把 1–2 个标杆主地标做成可编辑矢量路径以锦上添花时跑小样验证。 | **agy-hydrogen** 或 **zcode** | **12-19 上午**（可选，不挤占 P0） |
| **O-04** | **抖音同步分发 & 12-21~12-29 持续数据留档** | 直接复用视频号 9:16 动效视频发抖音覆盖第三平台，提交后继续回复评论并于 12-29 公示前截取最终传播数据图归档 `social-evidence/`。 | **owner** | **12-20 上午（发） / 12-29（截终数）** |

---

## 4. 倒排冲刺甘特摘要（12-17 晚 → 12-20 20:00）

```text
12-17 晚（今晚） : [Owner] 拍板 4 项未决 + 抄回报名表字段 + 打开复制 MKT-2 样本连上本地 MCP
                   [agy-neon] 立刻开工起草新版「折行 2026」设计说明草稿 & 新版三平台社媒文案包
12-18 上午       : [mcode/agy-hydrogen] 完成 R1 纯文字提取 → 刷新 design-tokens.json & layer-assembly-spec.md（v4+P0-2）
                   [zcode] 归一原型顺序 & 确定性录制 60fps 动效大片 + 导出 3:4 组图
12-18 下午~晚    : [zcode/mcode/agy-hydrogen] 启动 Ardot 本地 MCP 建稿（Page 1–5 标杆 3 城跑通 → 夜间放量全 15 城）
                   [agy-neon] 升级 docs/design.md 同步 v3/v4/251 Token 与执行摘要
                   [Owner] 18:00–21:00 首发小红书 + 视频号主帖（抢 48h 数据窗口），建 social-evidence/
12-19 全天       : [zcode/mcode] 完成 Ardot 5 页全量合稿 + CaptureLayout / 裸色 / 命名清零 + 导画布截图
                   [Owner] 无痕窗口验 Ardot 分享链接权限；发二波「Ardot 真图层拆解」社媒帖
                   [agy-neon] 填入 R1 实测数与 Ardot 链接，封版 submit-drafts.md & design.md（+ 可选 SKILL.md）
12-20 上午~18:00 : 终检 submit-checklist.md §4 全部勾选 + 补截社媒数据图 + 代码终版 git commit
12-20 20:00 前   : [Owner] 提交腾讯文档报名表并留存回执截图（留 4h 应急余量至 23:59）
```

---

## 5. 我（`agy-neon` 起草类）现在无需等待即可立刻开工的项

在等待 Owner 拍板与客户端建稿的空档，以下 3 项起草工作**今天就能直接动工**（先留 `[待回填: R1实测/链接]` 明确锚点，数据到位后 5 分钟替换成终稿）：

1. **重写 `docs/submit-drafts.md`（B-06 前置初稿）**：按「折行 2026」真实设计决策彻底替换掉 12-14 的 UI/提案占位模板，产出一版可直接贴进报名表的 500 字标准版 + 250 字精简版 + 80 字超短版（实测数字处标明精确回填槽）。
2. **重写 `docs/social-copy-drafts.md`（S-03 文案包）**：告别 UI 模板，产出适配「折行 2026 · 15 城多层剪纸长卷」的小红书主帖（A 帖）+ 过程/方法论帖（B 帖）+ 视频号/抖音 40 秒动效口播脚本（锁死 3 必带话题 + `@腾讯设计Ardot` + 6 张 3:4 配图分镜指令）。
3. **升级 `docs/design.md` 结构与实绩同步（S-01 前置版）**：同步 12-16/17 的 v2/v3/v4/P0-2 完整演进实绩、修正 106/82 素材账与 251 Token（`ZHEXING2026`）口径、增补开头 2 分钟评审执行摘要，只把 Owner 拍板项、R1 实测列与 Ardot 链接留作最后一键填空。
