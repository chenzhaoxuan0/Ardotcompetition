# 全库成品素材逐张登记表（asset-ledger）

> **盘点日期**：2026-12-17（数据取自磁盘当前状态；生成日期 = 成品 PNG 文件修改时间 mtime，精确到分钟）
> **数据源**：`prototype/assets/cities/` 实际扫描（PIL 读尺寸/透明通道 + MD5），与 `docs/asset-production-guide.md` §3.1 台账、`docs/production-report-mcode-p0p1.md`、`docs/production-report-mcode-p2.md`、`docs/decisions/2026-12-16-v2-upgrade-spec.md`、`docs/decisions/2026-12-16-owner-seven-city-v3-composition.md` 交叉核对。
> **配套原图索引**：[asset-raw-registry.md](asset-raw-registry.md)（`prototype/assets/_raw/` 133 张 PNG 的逐张编目）
> **增量提示**：2026-12-17 Owner 四城 v4 修订批次后，磁盘成品为 **106 张**（+6）、`_raw/` PNG 为 **138 张**（+5）；§1–§7 为 100 / 133 张快照，v4 批次增量见 **§8**；2026-12-17 深圳实拍派生再 +2（**108 张**），见 **§9**；2026-12-18 深圳中景两层改矢量抽象稿再 +2（**110 张**），见 **§10**。

## 1. 口径与总账

- 磁盘实际成品 PNG：**100 张**（15 城，含 v1/v2/v3/v4/v5 多版本与左右拆分件；任意两张 MD5 均不同）。
- 本登记表逐张登记：**100 张**（§2，无遗漏无重复）。
- 原型当前引用（`prototype/cities-data.js`、`prototype/longscroll.html`、`prototype/index.html` 内出现的 `assets/cities/...` 路径去重）：**81 张**，全部指向盘上真实文件；未引用留档 **19 张**（停用/历史版 16、中间版未接入 2、未接入未登记 1）。
- 制作任务书里的「86 张」为 **v3 七城返工批次之前的快照数**：v3 批次新增 13 张 + 未登记的 `guangzhou/l4_hero_v3.png` 1 张 = 当前 100 张，差 **+14**（逐条见 §5）。
- 与 `docs/asset-production-guide.md` §3.1 台账交叉核对：**逐项列出 91 张**、仅在附注提及 2 张（`shanghai/l1_far_v3` / `_v4`）、**台账缺失 7 张**（见 §3、§4）。

### 1.1 版本与批次构成（100 张）

| 口径 | 张数 | 说明 |
| --- | --- | --- |
| 无版本后缀（v1 命名，含拆分件） | 82 | = 首版批次 76 张（按 mtime ≤ 00:34:59 快照：70 主素材 + 6 张 `--split-lr` 对推拆分〔杭州 2、厦门 2、三亚 2〕）+ v3 批次新增无后缀件 6 张（`harbin` l2/l3、`kunming` l2/l3、`xiamen` l2/l3） |
| 带 `_v2`–`_v5` 后缀（含 v2 拆分件） | 18 | v2 批次 10 张（上海 3、深圳 4、广州 3）+ v3 批次新增带后缀件 8 张（`shanghai/l1_far_v3`/`v4`/`v5`、`shenzhen/l2_mid_left_v3`、`xiamen/l5_fg_v2` + `_left`/`_right`、`guangzhou/l4_hero_v3`〔未登记〕） |
| 合计 | **100** | 无重复 MD5 |

### 1.2 QA 证据链（复用现有记录 + 本次自动复检）

- **P0/P1 报告**（`docs/production-report-mcode-p0p1.md`）：39 张新增逐张登记 task_id/尺寸/体积/后处理；`_raw/audit.py` 39/39 通过；`qa_contact_sheet.png`（53 张）。
- **P2 报告**（`docs/production-report-mcode-p2.md`）：21 个文件（17 主 + 4 拆分）；`_raw/audit_p2.py` 21/21 通过；`qa_contact_sheet.png`（70 张）。
- **基线样板/早期件**（杭州全部 8 张、北京 l1/l4/l5/l6、重庆 l1/l4/l5/l6，共 16 张）：`_raw/audit_legacy.py` 覆盖该三城目录全部文件；生产报告未对这 16 张逐张登记 task_id，且这 16 张均无直系原图（14 张直接不可考 + 杭州 l5 左右拆分件，见 §6）。
- **v2 批次**：10 张，`qa_v2_contact_sheet.png`；报告记录边缘绿溢 0–5px，宣纸底目检零可见绿边。
- **v3 批次**：8 张生图 + 派生件，`qa_v3_seven_city_sheet.png` + 决策书 §5 的实机逐城核验。
- **本次自动复检**（2026-12-17，脚本 `.work/qa_metrics.py`）：对 100 张按各自色度幕统计透明通道像素（alpha>60）中的色度优势 `dom>60`；100 张均为 RGBA 带透明通道；**99 张 ≤650KB**，唯一超线 `shanghai/l1_far_v4.png`（720.6KB，中间版未接入，决策书已注明）。

### 1.3 分城市汇总

| 城市 | 磁盘张数 | 在用 | 停用/历史/中间版/未登记 | 直接来自原图 | 派生自有源成品 | 来源不可考 |
| --- | --- | --- | --- | --- | --- | --- |
| 杭州 `hangzhou` | 8 | 8 | 0 | 0 | 2 | 6 |
| 北京 `beijing` | 6 | 6 | 0 | 2 | 0 | 4 |
| 重庆 `chongqing` | 6 | 6 | 0 | 2 | 0 | 4 |
| 上海 `shanghai` | 11 | 4 | 7 | 8 | 3 | 0 |
| 成都 `chengdu` | 5 | 5 | 0 | 5 | 0 | 0 |
| 西安 `xian` | 5 | 5 | 0 | 5 | 0 | 0 |
| 广州 `guangzhou` | 9 | 5 | 4 | 8 | 1 | 0 |
| 南京 `nanjing` | 5 | 5 | 0 | 5 | 0 | 0 |
| 长沙 `changsha` | 5 | 5 | 0 | 5 | 0 | 0 |
| 深圳 `shenzhen` | 10 | 5 | 5 | 9 | 1 | 0 |
| 武汉 `wuhan` | 4 | 4 | 0 | 4 | 0 | 0 |
| 昆明 `kunming` | 6 | 6 | 0 | 6 | 0 | 0 |
| 厦门 `xiamen` | 10 | 7 | 3 | 6 | 4 | 0 |
| 哈尔滨 `harbin` | 5 | 5 | 0 | 5 | 0 | 0 |
| 三亚 `sanya` | 5 | 5 | 0 | 3 | 2 | 0 |
| **合计** | **100** | **81** | **19** | **73** | **13** | **14** |

> 「直接来自原图」= 成品直接由某张 `_raw` 原图抠出/拆分；「派生自有源成品」= 由另一张可溯源成品再合成/调色/拆分；「来源不可考」= 直接原图缺失且无父件可回溯（§6）。

## 2. 全量成品逐张登记（100 张，按台账城市顺序：杭州→北京→重庆→上海→成都→西安→广州→南京→长沙→深圳→武汉→昆明→厦门→哈尔滨→三亚）

> 状态口径：**在用** = 当前原型有引用；**停用/历史版** = 盘上保留、原型不再引用（备查/回滚，含被新版本取代的 v1/v2 件）；**中间版·未接入** = 决策书注明未接入；**未接入·未登记** = 无文档/无引用/无台账。

| # | 城市 | 层级 | 文件路径 | 尺寸 (px) | 体积 | 版本 | 原型状态 | 来源原图 | 生成模型 | 生成日期 | QA 结论 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 杭州 | `l1_far.png` | `prototype/assets/cities/hangzhou/l1_far.png` | 900×256 | 260.6 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=0px、260.6KB → 通过 | `0e490342ab` |
| 2 | 杭州 | `l2_mid_left.png` | `prototype/assets/cities/hangzhou/l2_mid_left.png` | 581×720 | 632.3 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=6px、632.3KB → 通过（微量残留，<=7px） | `72ec48c52d` |
| 3 | 杭州 | `l3_mid_right.png` | `prototype/assets/cities/hangzhou/l3_mid_right.png` | 480×720 | 342.9 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=11px、342.9KB → 目检判过；残留偏高，建议人工复核 | `64f7849599` |
| 4 | 杭州 | `l4_hero.png` | `prototype/assets/cities/hangzhou/l4_hero.png` | 720×541 | 602.3 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=0px、602.3KB → 通过 | `096fb1b535` |
| 5 | 杭州 | `l5_fg.png` | `prototype/assets/cities/hangzhou/l5_fg.png` | 900×386 | 391.5 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:37 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=0px、391.5KB → 通过 | `584ff6781a` |
| 6 | 杭州 | `l5_fg_left.png` | `prototype/assets/cities/hangzhou/l5_fg_left.png` | 900×386 | 396.4 KB | v1 拆分件 | 在用 | 无直系原图；派生自 `hangzhou/l5_fg.png`（split-lr 对推拆分） | —（衍生/后处理，未二次生图） | 2026-12-15 23:40 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=0px、396.4KB → 通过 | `916107b2aa` |
| 7 | 杭州 | `l5_fg_right.png` | `prototype/assets/cities/hangzhou/l5_fg_right.png` | 900×386 | 395.3 KB | v1 拆分件 | 在用 | 无直系原图；派生自 `hangzhou/l5_fg.png`（split-lr 对推拆分） | —（衍生/后处理，未二次生图） | 2026-12-15 23:40 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=0px、395.3KB → 通过 | `fc244aef5c` |
| 8 | 杭州 | `l6_fly.png` | `prototype/assets/cities/hangzhou/l6_fly.png` | 471×106 | 17.7 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-16 00:08 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 magenta 幕 dom>60=0px、17.7KB → 通过 | `ac879550d3` |
| 9 | 北京 | `l1_far.png` | `prototype/assets/cities/beijing/l1_far.png` | 900×302 | 322.4 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=0px、322.4KB → 通过 | `f61ac3b1e3` |
| 10 | 北京 | `l2_mid_left.png` | `prototype/assets/cities/beijing/l2_mid_left.png` | 642×720 | 634.0 KB | v1 | 在用 | `beijing_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:06 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、634.0KB → 通过 | `807d51cf84` |
| 11 | 北京 | `l3_mid_right.png` | `prototype/assets/cities/beijing/l3_mid_right.png` | 720×367 | 319.8 KB | v1 | 在用 | `beijing_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:05 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、319.8KB → 通过 | `e9ea82f893` |
| 12 | 北京 | `l4_hero.png` | `prototype/assets/cities/beijing/l4_hero.png` | 720×630 | 445.4 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=14px、445.4KB → 目检判过；残留偏高，建议人工复核 | `3143be5e23` |
| 13 | 北京 | `l5_fg.png` | `prototype/assets/cities/beijing/l5_fg.png` | 900×273 | 319.7 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=0px、319.7KB → 通过 | `3003c9dd7a` |
| 14 | 北京 | `l6_fly.png` | `prototype/assets/cities/beijing/l6_fly.png` | 225×146 | 19.7 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-16 00:08 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=0px、19.7KB → 通过 | `c78f6315e2` |
| 15 | 重庆 | `l1_far.png` | `prototype/assets/cities/chongqing/l1_far.png` | 900×353 | 374.5 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=0px、374.5KB → 通过 | `30285a6dcc` |
| 16 | 重庆 | `l2_mid_left.png` | `prototype/assets/cities/chongqing/l2_mid_left.png` | 569×700 | 627.0 KB | v1 | 在用 | `chongqing_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:07 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=1px、627.0KB → 通过（微量残留，<=7px） | `f4d0e44983` |
| 17 | 重庆 | `l3_mid_right.png` | `prototype/assets/cities/chongqing/l3_mid_right.png` | 564×720 | 519.3 KB | v1 | 在用 | `chongqing_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:07 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、519.3KB → 通过 | `2ac9942165` |
| 18 | 重庆 | `l4_hero.png` | `prototype/assets/cities/chongqing/l4_hero.png` | 543×720 | 606.0 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:38 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=5px、606.0KB → 通过（微量残留，<=7px） | `b51b7c4225` |
| 19 | 重庆 | `l5_fg.png` | `prototype/assets/cities/chongqing/l5_fg.png` | 900×276 | 372.8 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=0px、372.8KB → 通过 | `3d71ef328b` |
| 20 | 重庆 | `l6_fly.png` | `prototype/assets/cities/chongqing/l6_fly.png` | 552×583 | 399.3 KB | v1 | 在用 | 来源不可考（_raw 无对应原图） | 不可考（_raw 无原图） | 2026-12-15 23:36 | 已审计：基线批次（audit_legacy.py 覆盖该城目录；QA 拼图 53 张）；复检 green 幕 dom>60=0px、399.3KB → 通过 | `83e7ac78e4` |
| 21 | 上海 | `l1_far.png` | `prototype/assets/cities/shanghai/l1_far.png` | 900×372 | 254.1 KB | v1 | 停用/历史版 | `shanghai_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:11 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、254.1KB → 通过 | `819f788fbe` |
| 22 | 上海 | `l1_far_v2.png` | `prototype/assets/cities/shanghai/l1_far_v2.png` | 900×285 | 168.3 KB | v2 | 停用/历史版 | `shanghai_l1_far_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、168.3KB → 通过 | `8a9740eb03` |
| 23 | 上海 | `l1_far_v3.png` | `prototype/assets/cities/shanghai/l1_far_v3.png` | 900×424 | 427.5 KB | v3 | 中间版·未接入 | `zcode_shanghai_l1_far_v3.png`（直接抠图，未调色） | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 21:56 | 未接入中间版，无单独 QA 记录；自动复检 dom>60=1px、427.5KB | `f22a2d9ba1` |
| 24 | 上海 | `l1_far_v4.png` | `prototype/assets/cities/shanghai/l1_far_v4.png` | 900×762 | 720.6 KB | v4 | 中间版·未接入 | 派生自 `shanghai/l1_far_v3.png`；源头原图 `zcode_shanghai_l1_far_v3.png` | —（衍生/后处理，未二次生图） | 2026-12-16 22:07 | 未接入中间版，无 QA 记录；720.6KB **超出 SOP ≤650KB 红线**（决策书已注明由 v5 取代） | `1b50688ece` |
| 25 | 上海 | `l1_far_v5.png` | `prototype/assets/cities/shanghai/l1_far_v5.png` | 900×762 | 389.4 KB | v5 | 在用 | 派生自 `shanghai/l1_far_v3.png`；源头原图 `zcode_shanghai_l1_far_v3.png` | —（衍生/后处理，未二次生图） | 2026-12-16 22:23 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 green 幕 dom>60=0px、389.4KB → 通过 | `4d6b955cc5` |
| 26 | 上海 | `l2_mid_left.png` | `prototype/assets/cities/shanghai/l2_mid_left.png` | 720×518 | 363.5 KB | v1 | 停用/历史版 | `shanghai_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:08 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、363.5KB → 通过 | `f373f52f12` |
| 27 | 上海 | `l2_mid_left_v2.png` | `prototype/assets/cities/shanghai/l2_mid_left_v2.png` | 900×429 | 347.2 KB | v2 | 在用 | `shanghai_l2_mid_left_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、347.2KB → 通过 | `66dd86f77c` |
| 28 | 上海 | `l3_mid_right.png` | `prototype/assets/cities/shanghai/l3_mid_right.png` | 432×720 | 331.6 KB | v1 | 停用/历史版 | `shanghai_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:09 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、331.6KB → 通过 | `c0f601f494` |
| 29 | 上海 | `l3_mid_right_v2.png` | `prototype/assets/cities/shanghai/l3_mid_right_v2.png` | 393×720 | 315.2 KB | v2 | 停用/历史版 | `shanghai_l3_mid_right_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、315.2KB → 通过 | `8e2b6a656a` |
| 30 | 上海 | `l4_hero.png` | `prototype/assets/cities/shanghai/l4_hero.png` | 244×720 | 116.0 KB | v1 | 在用 | `shanghai_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:09 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、116.0KB → 通过 | `29068eaff4` |
| 31 | 上海 | `l5_fg.png` | `prototype/assets/cities/shanghai/l5_fg.png` | 900×322 | 345.4 KB | v1 | 在用 | `shanghai_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:11 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、345.4KB → 通过 | `f5720d5082` |
| 32 | 成都 | `l1_far.png` | `prototype/assets/cities/chengdu/l1_far.png` | 900×274 | 265.3 KB | v1 | 在用 | `chengdu_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:13 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、265.3KB → 通过 | `76c8bcec82` |
| 33 | 成都 | `l2_mid_left.png` | `prototype/assets/cities/chengdu/l2_mid_left.png` | 640×650 | 634.0 KB | v1 | 在用 | `chengdu_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:13 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、634.0KB → 通过 | `bd799b221c` |
| 34 | 成都 | `l3_mid_right.png` | `prototype/assets/cities/chengdu/l3_mid_right.png` | 720×427 | 437.1 KB | v1 | 在用 | `chengdu_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:12 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=44px、437.1KB → 通过（报告已说明：44px 放大目视不可见） | `4657585233` |
| 35 | 成都 | `l4_hero.png` | `prototype/assets/cities/chengdu/l4_hero.png` | 498×720 | 573.2 KB | v1 | 在用 | `chengdu_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:11 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、573.2KB → 通过 | `3a81df6f6d` |
| 36 | 成都 | `l5_fg.png` | `prototype/assets/cities/chengdu/l5_fg.png` | 900×353 | 470.6 KB | v1 | 在用 | `chengdu_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:13 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=2px、470.6KB → 通过（微量残留，<=7px） | `06d7cfeaca` |
| 37 | 西安 | `l1_far.png` | `prototype/assets/cities/xian/l1_far.png` | 900×281 | 304.8 KB | v1 | 在用 | `xian_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:15 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、304.8KB → 通过 | `a9319aa44a` |
| 38 | 西安 | `l2_mid_left.png` | `prototype/assets/cities/xian/l2_mid_left.png` | 643×720 | 571.0 KB | v1 | 在用 | `xian_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:14 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=2px、571.0KB → 通过（微量残留，<=7px） | `5569c1006d` |
| 39 | 西安 | `l3_mid_right.png` | `prototype/assets/cities/xian/l3_mid_right.png` | 720×491 | 425.4 KB | v1 | 在用 | `xian_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:14 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=7px、425.4KB → 通过（微量残留，<=7px） | `78eff3e7f8` |
| 40 | 西安 | `l4_hero.png` | `prototype/assets/cities/xian/l4_hero.png` | 434×720 | 283.9 KB | v1 | 在用 | `xian_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:14 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、283.9KB → 通过 | `3267d1020c` |
| 41 | 西安 | `l5_fg.png` | `prototype/assets/cities/xian/l5_fg.png` | 900×307 | 415.7 KB | v1 | 在用 | `xian_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:16 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、415.7KB → 通过 | `c248fe07c1` |
| 42 | 广州 | `l1_far.png` | `prototype/assets/cities/guangzhou/l1_far.png` | 900×281 | 249.8 KB | v1 | 在用 | `guangzhou_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:17 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、249.8KB → 通过 | `61113fe15d` |
| 43 | 广州 | `l2_mid_left.png` | `prototype/assets/cities/guangzhou/l2_mid_left.png` | 670×490 | 592.8 KB | v1 | 停用/历史版 | `guangzhou_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:17 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、592.8KB → 通过 | `9c3a5d41aa` |
| 44 | 广州 | `l2_mid_left_v2.png` | `prototype/assets/cities/guangzhou/l2_mid_left_v2.png` | 900×391 | 517.7 KB | v2 | 在用 | `guangzhou_l2_mid_left_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、517.7KB → 通过 | `8539336b73` |
| 45 | 广州 | `l3_mid_right.png` | `prototype/assets/cities/guangzhou/l3_mid_right.png` | 528×720 | 450.6 KB | v1 | 在用 | `guangzhou_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:17 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、450.6KB → 通过 | `bbc5bde260` |
| 46 | 广州 | `l3_mid_right_v2.png` | `prototype/assets/cities/guangzhou/l3_mid_right_v2.png` | 720×631 | 484.3 KB | v2 | 停用/历史版 | `guangzhou_l3_mid_right_v2_r2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、484.3KB → 通过 | `21f1e39bd1` |
| 47 | 广州 | `l4_hero.png` | `prototype/assets/cities/guangzhou/l4_hero.png` | 223×720 | 129.3 KB | v1 | 停用/历史版 | `guangzhou_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:17 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、129.3KB → 通过 | `4719bf2e0b` |
| 48 | 广州 | `l4_hero_v2.png` | `prototype/assets/cities/guangzhou/l4_hero_v2.png` | 164×720 | 106.9 KB | v2 | 在用 | `guangzhou_l4_hero_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、106.9KB → 通过 | `ef47cadeef` |
| 49 | 广州 | `l4_hero_v3.png` | `prototype/assets/cities/guangzhou/l4_hero_v3.png` | 164×720 | 108.3 KB | v3 | 未接入·未登记 | 派生自 `guangzhou/l4_hero_v2.png`（313 px 塔冠环修色）；源头原图 `guangzhou_l4_hero_v2.png` | —（衍生/后处理，未二次生图） | 2026-12-16 20:43 | 有本地目检留档（`qa_v3_crown_before_after.png` 4× 放大，塔冠修色）；未接入、未记入生产报告；自动复检 dom>60=0px、108.3KB | `34296ba25b` |
| 50 | 广州 | `l5_fg.png` | `prototype/assets/cities/guangzhou/l5_fg.png` | 900×438 | 314.2 KB | v1 | 在用 | `guangzhou_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:18 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=4px、314.2KB → 通过（微量残留，<=7px） | `f052a14d6f` |
| 51 | 南京 | `l1_far.png` | `prototype/assets/cities/nanjing/l1_far.png` | 900×278 | 352.7 KB | v1 | 在用 | `nanjing_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:19 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、352.7KB → 通过 | `59f595ce75` |
| 52 | 南京 | `l2_mid_left.png` | `prototype/assets/cities/nanjing/l2_mid_left.png` | 496×720 | 355.0 KB | v1 | 在用 | `nanjing_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:18 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、355.0KB → 通过 | `a7a12eefc0` |
| 53 | 南京 | `l3_mid_right.png` | `prototype/assets/cities/nanjing/l3_mid_right.png` | 720×257 | 182.3 KB | v1 | 在用 | `nanjing_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:19 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、182.3KB → 通过 | `c4413e8f90` |
| 54 | 南京 | `l4_hero.png` | `prototype/assets/cities/nanjing/l4_hero.png` | 680×656 | 631.1 KB | v1 | 在用 | `nanjing_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:19 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=1px、631.1KB → 通过（微量残留，<=7px） | `94b0c19bdc` |
| 55 | 南京 | `l5_fg.png` | `prototype/assets/cities/nanjing/l5_fg.png` | 900×302 | 385.0 KB | v1 | 在用 | `nanjing_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:19 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、385.0KB → 通过 | `f4f7ed22a6` |
| 56 | 长沙 | `l1_far.png` | `prototype/assets/cities/changsha/l1_far.png` | 900×250 | 312.8 KB | v1 | 在用 | `changsha_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:22 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、312.8KB → 通过 | `1644fa0690` |
| 57 | 长沙 | `l2_mid_left.png` | `prototype/assets/cities/changsha/l2_mid_left.png` | 639×660 | 613.1 KB | v1 | 在用 | `changsha_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:20 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、613.1KB → 通过 | `f38916217c` |
| 58 | 长沙 | `l3_mid_right.png` | `prototype/assets/cities/changsha/l3_mid_right.png` | 700×683 | 619.0 KB | v1 | 在用 | `changsha_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:21 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、619.0KB → 通过 | `f85abd840d` |
| 59 | 长沙 | `l4_hero.png` | `prototype/assets/cities/changsha/l4_hero.png` | 600×680 | 615.5 KB | v1 | 在用 | `changsha_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:20 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、615.5KB → 通过 | `1e667b8ce9` |
| 60 | 长沙 | `l5_fg.png` | `prototype/assets/cities/changsha/l5_fg.png` | 900×313 | 412.7 KB | v1 | 在用 | `changsha_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:22 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、412.7KB → 通过 | `dbc8e94a66` |
| 61 | 深圳 | `l1_far.png` | `prototype/assets/cities/shenzhen/l1_far.png` | 900×272 | 235.9 KB | v1 | 在用 | `shenzhen_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:23 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、235.9KB → 通过 | `33226adff4` |
| 62 | 深圳 | `l2_mid_left.png` | `prototype/assets/cities/shenzhen/l2_mid_left.png` | 211×720 | 160.7 KB | v1 | 停用（作 l2_mid_left_v3 合成底图） | `shenzhen_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:23 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、160.7KB → 通过 | `b7777558c2` |
| 63 | 深圳 | `l2_mid_left_v2.png` | `prototype/assets/cities/shenzhen/l2_mid_left_v2.png` | 900×330 | 152.9 KB | v2 | 停用（作 l2_mid_left_v3 合成素材） | `shenzhen_l2_mid_left_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、152.9KB → 通过 | `77db6971c2` |
| 64 | 深圳 | `l2_mid_left_v3.png` | `prototype/assets/cities/shenzhen/l2_mid_left_v3.png` | 900×691 | 275.1 KB | v3 | 在用 | 派生：`cities/shenzhen/l2_mid_left.png`（v1）+ `cities/shenzhen/l2_mid_left_v2.png`（v2）；源头原图 `shenzhen_l2_mid_left.png` / `shenzhen_l2_mid_left_v2.png` | —（衍生/后处理，未二次生图） | 2026-12-16 22:07 | 已 QA：v3 派生合成（`derive_sz.py`，随 v3 同批目检与实机验证）；复检 green 幕 dom>60=0px、275.1KB → 通过 | `3409600ea2` |
| 65 | 深圳 | `l3_mid_right.png` | `prototype/assets/cities/shenzhen/l3_mid_right.png` | 281×720 | 194.8 KB | v1 | 在用 | `shenzhen_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:23 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、194.8KB → 通过 | `16e8af2d59` |
| 66 | 深圳 | `l3_mid_right_v2.png` | `prototype/assets/cities/shenzhen/l3_mid_right_v2.png` | 561×720 | 250.0 KB | v2 | 停用/历史版 | `shenzhen_l3_mid_right_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、250.0KB → 通过 | `036383d9bf` |
| 67 | 深圳 | `l4_hero.png` | `prototype/assets/cities/shenzhen/l4_hero.png` | 226×720 | 118.7 KB | v1 | 在用 | `shenzhen_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:22 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、118.7KB → 通过 | `0dfff07603` |
| 68 | 深圳 | `l4_hero_v2.png` | `prototype/assets/cities/shenzhen/l4_hero_v2.png` | 528×720 | 314.4 KB | v2 | 停用/历史版 | `shenzhen_l4_hero_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、314.4KB → 通过 | `f8152c15e0` |
| 69 | 深圳 | `l5_fg.png` | `prototype/assets/cities/shenzhen/l5_fg.png` | 900×320 | 330.5 KB | v1 | 停用/历史版 | `shenzhen_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:24 | 已 QA：P0/P1 报告（audit.py 39/39 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、330.5KB → 通过 | `dce44354f4` |
| 70 | 深圳 | `l5_fg_v2.png` | `prototype/assets/cities/shenzhen/l5_fg_v2.png` | 900×374 | 303.0 KB | v2 | 在用 | `shenzhen_l5_fg_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 12:33 | 已 QA：v2 批次（`qa_v2_contact_sheet.png` 10 张，宣纸底目检无可见绿边）；复检 green 幕 dom>60=0px、303.0KB → 通过 | `067a128f4b` |
| 71 | 武汉 | `l1_far.png` | `prototype/assets/cities/wuhan/l1_far.png` | 900×309 | 272.3 KB | v1 | 在用 | `wuhan_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:28 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、272.3KB → 通过 | `72f7be797d` |
| 72 | 武汉 | `l4_hero.png` | `prototype/assets/cities/wuhan/l4_hero.png` | 515×720 | 525.3 KB | v1 | 在用 | `wuhan_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:27 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、525.3KB → 通过 | `b0d4ad4a21` |
| 73 | 武汉 | `l5_fg.png` | `prototype/assets/cities/wuhan/l5_fg.png` | 900×357 | 445.0 KB | v1 | 在用 | `wuhan_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:28 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、445.0KB → 通过 | `0b3596046d` |
| 74 | 武汉 | `l6_fly.png` | `prototype/assets/cities/wuhan/l6_fly.png` | 720×436 | 203.7 KB | v1 | 在用 | `wuhan_l6_fly.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:33 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、203.7KB → 通过 | `59a1d1958c` |
| 75 | 昆明 | `l1_far.png` | `prototype/assets/cities/kunming/l1_far.png` | 900×272 | 263.1 KB | v1 | 在用 | `kunming_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:29 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、263.1KB → 通过 | `4bbf4616ea` |
| 76 | 昆明 | `l2_mid_left.png` | `prototype/assets/cities/kunming/l2_mid_left.png` | 474×720 | 609.6 KB | v1 | 在用 | `zcode_kunming_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 21:57 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 magenta 幕 dom>60=4px、609.6KB → 通过（微量残留，<=7px） | `f4c24721c8` |
| 77 | 昆明 | `l3_mid_right.png` | `prototype/assets/cities/kunming/l3_mid_right.png` | 720×605 | 607.0 KB | v1 | 在用 | `zcode_kunming_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 21:57 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 green 幕 dom>60=6px、607.0KB → 通过（微量残留，<=7px） | `dd89b484e7` |
| 78 | 昆明 | `l4_hero.png` | `prototype/assets/cities/kunming/l4_hero.png` | 509×720 | 429.0 KB | v1 | 在用 | `kunming_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:28 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、429.0KB → 通过 | `22713eb3de` |
| 79 | 昆明 | `l5_fg.png` | `prototype/assets/cities/kunming/l5_fg.png` | 900×377 | 391.8 KB | v1 | 在用 | `kunming_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:29 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、391.8KB → 通过 | `939c59a874` |
| 80 | 昆明 | `l6_fly.png` | `prototype/assets/cities/kunming/l6_fly.png` | 720×421 | 116.4 KB | v1 | 在用 | `kunming_l6_fly.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:33 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、116.4KB → 通过 | `56d23e7076` |
| 81 | 厦门 | `l1_far.png` | `prototype/assets/cities/xiamen/l1_far.png` | 900×262 | 214.8 KB | v1 | 在用 | `xiamen_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:30 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、214.8KB → 通过 | `56b7187870` |
| 82 | 厦门 | `l2_mid_left.png` | `prototype/assets/cities/xiamen/l2_mid_left.png` | 325×720 | 291.1 KB | v1 | 在用 | `zcode_xiamen_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 22:04 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 green 幕 dom>60=0px、291.1KB → 通过 | `ce2d297351` |
| 83 | 厦门 | `l3_mid_right.png` | `prototype/assets/cities/xiamen/l3_mid_right.png` | 373×720 | 290.7 KB | v1 | 在用 | `zcode_xiamen_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 22:04 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 green 幕 dom>60=0px、290.7KB → 通过 | `1578b0c129` |
| 84 | 厦门 | `l4_hero.png` | `prototype/assets/cities/xiamen/l4_hero.png` | 493×720 | 464.3 KB | v1 | 在用 | `xiamen_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:29 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、464.3KB → 通过 | `2fb97e7845` |
| 85 | 厦门 | `l5_fg.png` | `prototype/assets/cities/xiamen/l5_fg.png` | 900×442 | 373.9 KB | v1 | 停用/历史版 | `xiamen_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:30 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、373.9KB → 通过 | `a8dc24e14f` |
| 86 | 厦门 | `l5_fg_left.png` | `prototype/assets/cities/xiamen/l5_fg_left.png` | 900×442 | 376.0 KB | v1 拆分件 | 停用/历史版 | `xiamen_l5_fg.png`（与主件同源，split-lr 拆分） | —（衍生/后处理，未二次生图） | 2026-12-16 00:30 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、376.0KB → 通过 | `2d8472b4d3` |
| 87 | 厦门 | `l5_fg_right.png` | `prototype/assets/cities/xiamen/l5_fg_right.png` | 900×442 | 377.4 KB | v1 拆分件 | 停用/历史版 | `xiamen_l5_fg.png`（与主件同源，split-lr 拆分） | —（衍生/后处理，未二次生图） | 2026-12-16 00:30 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、377.4KB → 通过 | `976f59ff8f` |
| 88 | 厦门 | `l5_fg_v2.png` | `prototype/assets/cities/xiamen/l5_fg_v2.png` | 900×338 | 260.2 KB | v2 | 在用 | `zcode_xiamen_l5_fg_v2.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 21:57 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 magenta 幕 dom>60=4px、260.2KB → 通过（微量残留，<=7px） | `fdfd110eee` |
| 89 | 厦门 | `l5_fg_v2_left.png` | `prototype/assets/cities/xiamen/l5_fg_v2_left.png` | 900×338 | 258.5 KB | v2 拆分件 | 在用 | `zcode_xiamen_l5_fg_v2.png`（与主件同源，split-lr 拆分） | —（衍生/后处理，未二次生图） | 2026-12-16 21:57 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 magenta 幕 dom>60=2px、258.5KB → 通过（微量残留，<=7px） | `3a42667f59` |
| 90 | 厦门 | `l5_fg_v2_right.png` | `prototype/assets/cities/xiamen/l5_fg_v2_right.png` | 900×338 | 258.5 KB | v2 拆分件 | 在用 | `zcode_xiamen_l5_fg_v2.png`（与主件同源，split-lr 拆分） | —（衍生/后处理，未二次生图） | 2026-12-16 21:57 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 magenta 幕 dom>60=2px、258.5KB → 通过（微量残留，<=7px） | `8905e5ee22` |
| 91 | 哈尔滨 | `l1_far.png` | `prototype/assets/cities/harbin/l1_far.png` | 900×325 | 351.8 KB | v1 | 在用 | `harbin_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:31 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、351.8KB → 通过 | `d1d69a851b` |
| 92 | 哈尔滨 | `l2_mid_left.png` | `prototype/assets/cities/harbin/l2_mid_left.png` | 900×428 | 632.1 KB | v1 | 在用 | `zcode_harbin_l2_mid_left.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 21:56 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 green 幕 dom>60=0px、632.1KB → 通过 | `041b15a515` |
| 93 | 哈尔滨 | `l3_mid_right.png` | `prototype/assets/cities/harbin/l3_mid_right.png` | 581×720 | 273.8 KB | v1 | 在用 | `zcode_harbin_l3_mid_right.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 21:56 | 已 QA：v3 批次（`qa_v3_seven_city_sheet.png` + 决策书 §5 目检）；复检 green 幕 dom>60=0px、273.8KB → 通过 | `ccd8047963` |
| 94 | 哈尔滨 | `l4_hero.png` | `prototype/assets/cities/harbin/l4_hero.png` | 504×720 | 458.7 KB | v1 | 在用 | `harbin_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:30 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、458.7KB → 通过 | `2f849dd5b5` |
| 95 | 哈尔滨 | `l5_fg.png` | `prototype/assets/cities/harbin/l5_fg.png` | 900×398 | 336.1 KB | v1 | 在用 | `harbin_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:30 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 green 幕 dom>60=0px、336.1KB → 通过 | `61041aeb52` |
| 96 | 三亚 | `l1_far.png` | `prototype/assets/cities/sanya/l1_far.png` | 900×278 | 237.9 KB | v1 | 在用 | `sanya_l1_far.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:33 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、237.9KB → 通过 | `0cb35dbfa7` |
| 97 | 三亚 | `l4_hero.png` | `prototype/assets/cities/sanya/l4_hero.png` | 340×720 | 247.1 KB | v1 | 在用 | `sanya_l4_hero.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:31 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、247.1KB → 通过 | `f20bcf4c10` |
| 98 | 三亚 | `l5_fg.png` | `prototype/assets/cities/sanya/l5_fg.png` | 900×398 | 377.8 KB | v1 | 在用 | `sanya_l5_fg.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-16 00:32 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、377.8KB → 通过 | `261028ae39` |
| 99 | 三亚 | `l5_fg_left.png` | `prototype/assets/cities/sanya/l5_fg_left.png` | 900×398 | 378.9 KB | v1 拆分件 | 在用 | `sanya_l5_fg.png`（与主件同源，split-lr 拆分） | —（衍生/后处理，未二次生图） | 2026-12-16 00:32 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、378.9KB → 通过 | `5f783d0e49` |
| 100 | 三亚 | `l5_fg_right.png` | `prototype/assets/cities/sanya/l5_fg_right.png` | 900×398 | 377.3 KB | v1 拆分件 | 在用 | `sanya_l5_fg.png`（与主件同源，split-lr 拆分） | —（衍生/后处理，未二次生图） | 2026-12-16 00:32 | 已 QA：P2 报告（audit_p2.py 21/21 + `qa_contact_sheet.png`）；复检 magenta 幕 dom>60=0px、377.3KB → 通过 | `9c3803488a` |

## 3. 与 `docs/asset-production-guide.md` §3.1 台账交叉核对

### 3.1 核对方法

把 §3.1 每城「目标分层清单与当前状态」列中逐一点名的文件（含「l5_fg（+左右拆分）」这类对拆分件的概括表述）与磁盘 100 个文件逐一对表；再对账 §3.1 头部与正文中的汇总数字。

### 3.2 台账逐项覆盖结果

| 城市 | 磁盘张数 | §3.1 逐项列出 | §3.1 仅附注提及 | §3.1 缺失（未出现） | 缺失明细 |
| --- | --- | --- | --- | --- | --- |
| 杭州 `hangzhou` | 8 | 7 | — | 1 | l6_fly（§3.1 写「5/5 满配完工」，但 cities-data.js 引用的 l6_fly.png 未列入） |
| 北京 `beijing` | 6 | 5 | — | 1 | l6_fly（同上：原型在用，§3.1 只列 l1–l5） |
| 重庆 `chongqing` | 6 | 6 | — | 0 | — |
| 上海 `shanghai` | 11 | 7 | 2 | 2 | l1_far_v2（v2 批次产物，§3.1 未列）；l3_mid_right_v2（v2 批次产物，§3.1 未列） |
| 成都 `chengdu` | 5 | 5 | — | 0 | — |
| 西安 `xian` | 5 | 5 | — | 0 | — |
| 广州 `guangzhou` | 9 | 8 | — | 1 | l4_hero_v3（塔冠修色派生件，§3.1 未列；§3.1 只写 l4_hero_v2 为 v3 在用） |
| 南京 `nanjing` | 5 | 5 | — | 0 | — |
| 长沙 `changsha` | 5 | 5 | — | 0 | — |
| 深圳 `shenzhen` | 10 | 10 | — | 0 | — |
| 武汉 `wuhan` | 4 | 4 | — | 0 | — |
| 昆明 `kunming` | 6 | 6 | — | 0 | — |
| 厦门 `xiamen` | 10 | 8 | — | 2 | l5_fg_left（v1 对推拆分件，§3.1 只在 v2 行写了「+左右拆分」，v1 行未列）；l5_fg_right（同上） |
| 哈尔滨 `harbin` | 5 | 5 | — | 0 | — |
| 三亚 `sanya` | 5 | 5 | — | 0 | — |
| **合计** | **100** | **91** | **2** | **7** | 见 §4 |

> 附注提及（未逐项列入清单，未计入缺失）：`shanghai/l1_far_v3.png`、`shanghai/l1_far_v4.png` —— §3.1 写「`_v3` / `_v4` 为未接入中间版」，有文字说明但未作为独立条目列出。

### 3.3 汇总数字对账（§3.1 头部/报告数字 vs 磁盘）

| 位置 | 原文数字 | 磁盘核对 | 差异说明 |
| --- | --- | --- | --- |
| 指南头部状态行 | 「15 城首版 73 张透明 PNG」 | 首版批次磁盘快照（mtime ≤ 2026-12-16 00:34:59）共 **76 个文件** = 70 主素材 + 6 张对推拆分（杭州 2、厦门 2、三亚 2）；现盘无版本后缀命名 82 张 | 「73」为过期/少计口径（同篇与 P2 报告为「70 张主素材」），建议改为「15 城 70 张主素材（含对推拆分 76 个文件）」 |
| P2 报告 | 「15 城 70 张主素材」「含左右拆分共 74 个文件」 | 70 张主素材与 mtime 快照完全一致（含 `beijing/l6_fly`、`hangzhou/l6_fly`、`chongqing/l6_fly`、`wuhan/l6_fly`、`kunming/l6_fly` 5 张 l6）；加上杭州 2 + 厦门 2 + 三亚 2 共 6 张拆分，实为 **76 个文件** | 「74 个文件」（见 `docs/design.md` 第 412 行）疑漏计 2 张杭州 l5 拆分件，建议统一改为 76 |
| 任务书 | 「86 张成品」 | 100 张 | v3 批次新增 13 张 + `guangzhou/l4_hero_v3.png` 1 张 = +14（见 §5） |
| §3.1 各城行 | 逐项点名 91 张 | 100 张 | 缺失 7 张（§3.2 / §4），附注提及 2 张 |

## 4. 台账缺失项明细（7 张，建议补入 §3.1）

| # | 文件 | 尺寸 / 体积 | 来源 | 状态 | 建议在 §3.1 的写法 |
| --- | --- | --- | --- | --- | --- |
| 1 | `prototype/assets/cities/hangzhou/l6_fly.png` | 471×106 / 17.7KB | 来源不可考（_raw 无对应原图） | 在用 | 杭州行补列 `l6_fly`（飞行活气·柳叶，原型在用） |
| 2 | `prototype/assets/cities/beijing/l6_fly.png` | 225×146 / 19.7KB | 来源不可考（_raw 无对应原图） | 在用 | 北京行补列 `l6_fly`（飞行活气·白鸽，原型在用） |
| 3 | `prototype/assets/cities/shanghai/l1_far_v2.png` | 900×285 / 168.3KB | `shanghai_l1_far_v2.png` | 停用/历史版 | 上海行「历史版」补列 `l1_far_v2`（v2 批次产物，已被 v5 取代） |
| 4 | `prototype/assets/cities/shanghai/l3_mid_right_v2.png` | 393×720 / 315.2KB | `shanghai_l3_mid_right_v2.png` | 停用/历史版 | 上海行「历史版」补列 `l3_mid_right_v2`（v2 批次产物，v3 停用） |
| 5 | `prototype/assets/cities/guangzhou/l4_hero_v3.png` | 164×720 / 108.3KB | 派生自 `guangzhou/l4_hero_v2.png`（313 px 塔冠环修色）；源头原图 `guangzhou_l4_hero_v2.png` | 未接入·未登记 | 广州行补注：`l4_hero_v3` 为塔冠修色派生件（未接入，建议接入或明确废弃） |
| 6 | `prototype/assets/cities/xiamen/l5_fg_left.png` | 900×442 / 376.0KB | `xiamen_l5_fg.png`（与主件同源，split-lr 拆分） | 停用/历史版 | 厦门行 v1 `l5_fg` 后补「（+左右拆分，v3 随 v1 停用）」 |
| 7 | `prototype/assets/cities/xiamen/l5_fg_right.png` | 900×442 / 377.4KB | `xiamen_l5_fg.png`（与主件同源，split-lr 拆分） | 停用/历史版 | 厦门行 v1 `l5_fg` 后补「（+左右拆分，v3 随 v1 停用）」 |

## 5. 三口径一致性校验（成品数 / 台账数 / 登记表数）

| 口径 | 数字 | 定义与来源 |
| --- | --- | --- |
| 成品数（磁盘） | **100** | `prototype/assets/cities/**/*.png` 实际扫描，MD5 两两不同 |
| 台账数（§3.1） | **91** 逐项 + **2** 附注 + **7** 缺失 = **100** | 见 §3.2 |
| 登记表数（本文件） | **100** | §2 逐张登记 100 行，无遗漏无重复 |

**差异逐条说明（磁盘 100 vs 任务书 86 = +14）**

| # | 新增文件 | 批次 | 依据 |
| --- | --- | --- | --- |
| 1–3 | `shanghai/l1_far_v3.png`、`l1_far_v4.png`、`l1_far_v5.png` | v3 批次 | 七城 v3 决策书 §3（新原图 `zcode_shanghai_l1_far_v3.png`；v5 在用，v3/v4 中间版） |
| 4–5 | `harbin/l2_mid_left.png`、`l3_mid_right.png` | v3 批次 | 同上（哈尔滨升为 5/5） |
| 6–7 | `kunming/l2_mid_left.png`、`l3_mid_right.png` | v3 批次 | 同上（昆明升为 6/6） |
| 8–10 | `xiamen/l5_fg_v2.png`、`_left.png`、`_right.png` | v3 批次 | 同上（厦门前景换无塔海浪，含拆分） |
| 11–12 | `xiamen/l2_mid_left.png`、`l3_mid_right.png` | v3 批次 | 同上（厦门升为 5/5） |
| 13 | `shenzhen/l2_mid_left_v3.png` | v3 批次 | 同上（地王 + 市民中心屋顶 PIL 派生合成） |
| 14 | `guangzhou/l4_hero_v3.png` | 未登记 | 20:43 落盘的塔冠修色派生件（与 `qa_v3_crown_before_after.png` 同时间戳）；未接入、未见于任何报告/决策书/§3.1 |

其余差异：

- 任务书写 `_raw/` 149 张生图原图：目录实际 149 个**文件** = 133 张 PNG + 16 个 `.py` 工具脚本；133 张 PNG 中只有 74 张是生图原图，另 56 张 `_prev_*` 是被替换旧版的宣纸底预览、3 张是审图放大裁切（详见 [asset-raw-registry.md](asset-raw-registry.md)）。
- 任务书写「63 张 v1 成品无逐张登记」：本次已按 100 张全量补齐（其中 60 张此前有 P0/P1/P2 报告的逐张 task_id 级登记，v2 10 张 + v3 10 张有批次级/逐张登记，其余在 §2 补齐「来源原图 / 生成模型 / QA」列）。

## 6. 「来源不可考」清单（不臆造，如实单列）

### 6.1 直接来源不可考（14 张：`_raw/` 无对应原图，生产报告/决策书均无登记）

| # | 文件路径 | 尺寸 / 体积 | mtime | 现状 | 共同特征 |
| --- | --- | --- | --- | --- | --- |
| 1 | `prototype/assets/cities/hangzhou/l1_far.png` | 900×256 / 260.6KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 2 | `prototype/assets/cities/hangzhou/l2_mid_left.png` | 581×720 / 632.3KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 3 | `prototype/assets/cities/hangzhou/l3_mid_right.png` | 480×720 / 342.9KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 4 | `prototype/assets/cities/hangzhou/l4_hero.png` | 720×541 / 602.3KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 5 | `prototype/assets/cities/hangzhou/l5_fg.png` | 900×386 / 391.5KB | 2026-12-15 23:37 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 6 | `prototype/assets/cities/hangzhou/l6_fly.png` | 471×106 / 17.7KB | 2026-12-16 00:08 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 7 | `prototype/assets/cities/beijing/l1_far.png` | 900×302 / 322.4KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 8 | `prototype/assets/cities/beijing/l4_hero.png` | 720×630 / 445.4KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 9 | `prototype/assets/cities/beijing/l5_fg.png` | 900×273 / 319.7KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 10 | `prototype/assets/cities/beijing/l6_fly.png` | 225×146 / 19.7KB | 2026-12-16 00:08 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 11 | `prototype/assets/cities/chongqing/l1_far.png` | 900×353 / 374.5KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 12 | `prototype/assets/cities/chongqing/l4_hero.png` | 543×720 / 606.0KB | 2026-12-15 23:38 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 13 | `prototype/assets/cities/chongqing/l5_fg.png` | 900×276 / 372.8KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |
| 14 | `prototype/assets/cities/chongqing/l6_fly.png` | 552×583 / 399.3KB | 2026-12-15 23:36 | 在用 | 杭州/北京/重庆早期批次（2026-12-15 23:36–23:40 或 12-16 00:08 落盘），早于 `_raw` 归档起点 |

- 这些早期主件按 SOP 锁定后端推断同为 `gpt-image-2`，但**无原图 / 无 task_id / 无日期级记录可举证，统一记为「来源不可考」**，不臆造。
- `beijing/l6_fly.png`、`hangzhou/l6_fly.png`（均 2026-12-16 00:08:49 落盘）：原型在用，但不在 70 张主素材清单、不在任何生产报告与 §3.1；仅被 `audit_legacy.py` 的目录级残留统计覆盖，无独立目检记录。

### 6.2 因上游不可考而不可考的拆分件（2 张）

| # | 文件路径 | 尺寸 / 体积 | 派生关系 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | `prototype/assets/cities/hangzhou/l5_fg_left.png` | 900×386 / 396.4KB | 派生自 `hangzhou/l5_fg.png`（split-lr） | 父件来源不可考，故原图链路不可考；本身被 audit_legacy.py 覆盖、在用 |
| 2 | `prototype/assets/cities/hangzhou/l5_fg_right.png` | 900×386 / 395.3KB | 派生自 `hangzhou/l5_fg.png`（split-lr） | 父件来源不可考，故原图链路不可考；本身被 audit_legacy.py 覆盖、在用 |

**来源不可考合计 16 张** = 直接不可考 14 张 + 不可考父件拆分 2 张。

### 6.3 有明确派生链路、最终可回溯到原图的成品（不计入不可考）

| 文件 | 派生父件 | 最终原图 |
| --- | --- | --- |
| `shanghai/l1_far_v3.png` | `zcode_shanghai_l1_far_v3.png` 直接抠图 | `zcode_shanghai_l1_far_v3.png` |
| `shanghai/l1_far_v4.png` / `l1_far_v5.png` | `shanghai/l1_far_v3.png`（PIL 调色 + 江水延展） | `zcode_shanghai_l1_far_v3.png` |
| `shenzhen/l2_mid_left_v3.png` | `shenzhen/l2_mid_left.png` + `l2_mid_left_v2.png`（PIL 合成） | `shenzhen_l2_mid_left.png` / `shenzhen_l2_mid_left_v2.png` |
| `guangzhou/l4_hero_v3.png` | `guangzhou/l4_hero_v2.png`（313 px 塔冠环修色，y=131–147） | `guangzhou_l4_hero_v2.png` |
| `xiamen/l5_fg_left/right.png` | `xiamen/l5_fg.png` 拆分 | `xiamen_l5_fg.png` |
| `xiamen/l5_fg_v2_left/right.png` | `xiamen/l5_fg_v2.png` 拆分 | `zcode_xiamen_l5_fg_v2.png` |
| `sanya/l5_fg_left/right.png` | `sanya/l5_fg.png` 拆分 | `sanya_l5_fg.png` |

## 7. 异常发现与人工复核建议

1. **`guangzhou/l4_hero_v3.png` 未登记**：164×720 / 108.3KB，与 `l4_hero_v2.png` 仅差 313 px（bbox x=50–113, y=131–147，塔冠环由青灰 `RGB≈(200,222,219)` 修为纸白 `RGB≈(217,216,204)`，alpha 完全一致），同时间戳有 `prototype/assets/qa_v3_crown_before_after.png`（左右并排 4× 放大，标「BEFORE l4_hero_v2 / AFTER l4_hero_v3」）。但 `cities-data.js`、`longscroll.html`、§3.1、v2/v3 决策书均仍指 `l4_hero_v2` 且未提 v3。**需 Owner/协调者拍板：接入 v3 并补台账，或记为废弃实验件。**
2. **`beijing/l6_fly.png`、`hangzhou/l6_fly.png` 无来源与独立 QA 记录**：原型在用，但不在 70 张主素材与任何报告/§3.1，`_raw/` 无原图。
3. **`shanghai/l1_far_v3.png` / `l1_far_v4.png` 死文件**：中间版未接入；v4 为 720.6KB 超 SOP ≤650KB。按禁覆盖铁律保留，建议在 §3.1 明确标注。
4. **自动复检残留偏高（dom>60 >7px）3 张**：`chengdu/l3_mid_right.png` 44px（P0/P1 报告已说明放大目视不可见、判过）；`beijing/l4_hero.png` 14px、`hangzhou/l3_mid_right.png` 11px（均早期基线件，历史报告未逐张说明）——建议宣纸底放大目视复核一次。其余 97 张 dom>60 ≤7px。
5. **§3.1 汇总数字过期**：头部「73 张」与磁盘/报告不符（见 §3.3）；另 7 张缺失项建议补齐（见 §4）。
6. **本次未修改任何素材/代码**：仅新增本文件与 `asset-raw-registry.md`，未重生成、未覆盖任何 PNG，未改 `prototype/`、Ardot 画布与 `PLAN.md`。


## 8. 2026-12-17 增量登记 · Owner 四城 v4 修订批次（ZCode）

> 本节为 §1–§7 盘点（100 张快照）之后的增量，口径与 §2 相同；数据取自磁盘当前状态（PIL + MD5）。批次决策书：[2026-12-17-owner-four-city-v4-revision.md](../decisions/2026-12-17-owner-four-city-v4-revision.md)。

- 磁盘成品 PNG：**100 → 106 张**（本节 +6：生图抠图 5 + 派生 1）。其中 **在用 5 张**、**未接入备选 1 张**（`shenzhen/l4_hero_v3b.png`）。
- 本批次引起的「原型状态」变更（§2 既有行不再改写，以本节为准）：`shanghai/l3_mid_right_v2.png`、`shenzhen/l2_mid_left_v2.png`、`shenzhen/l2_mid_left_v3.png`、`shenzhen/l3_mid_right.png`、`shenzhen/l3_mid_right_v2.png`、`shenzhen/l4_hero.png`、`shenzhen/l4_hero_v2.png`、`shenzhen/l5_fg_v2.png` 由「在用 / v3 在用」转为 **v4 停用**（文件全部保留，供回滚）；`guangzhou/l2_mid_left_v2.png`、`harbin/l3_mid_right.png` 素材未变、仅层位放大。
- §3.1 台账已同步补入本节 5 张在用件（`docs/asset-production-guide.md` §3.1 上海 / 深圳 / 广州 / 哈尔滨行）。

| # | 城市 | 层级 | 文件路径 | 尺寸 (px) | 体积 | 版本 | 原型状态 | 来源原图 | 生成模型 | 生成日期 | QA 结论 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 101 | 上海 | l3 | `prototype/assets/cities/shanghai/l3_mid_right_v3.png` | 720×479 | 549.7 KB | v3 | 在用（v4 批次） | `zcode_shanghai_l3_mid_right_v3.png`（`edit_image`，参考照片 `docs/assets/references/shanghai/wukang-1.jpg`） | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-17 12:25 | 已 QA：宣纸底目检 0 绿边（半透明边缘 green 占优 905px，均为金黄树叶过渡色，3× 放大无绿边）；549.7KB → 通过 | `6f0c4b19db` |
| 102 | 深圳 | l4 | `prototype/assets/cities/shenzhen/l4_hero_v3.png` | 165×720 | 145.2 KB | v3 | 在用（v4 批次，主体） | `zcode_shenzhen_l4_hero_v3a.png`（纯文字 prompt） | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-17 12:25 | 已 QA：宣纸底目检 0 绿边（34px）；145.2KB → 通过 | `f04df1a15d` |
| 103 | 深圳 | l4 | `prototype/assets/cities/shenzhen/l4_hero_v3b.png` | 145×720 | 166.7 KB | v3b | 未接入·备选（v4 批次） | `zcode_shenzhen_l4_hero_v3b.png`（`edit_image`，参考照片 `chunshun-crtower-1.jpg`） | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-17 12:25 | 已 QA：宣纸底目检 0 绿边（87px）；偏夜景质感，文字版 v3 胜出，留档备选 | `753ccbc497` |
| 104 | 深圳 | l3 | `prototype/assets/cities/shenzhen/l3_mid_right_v3.png` | 720×177 | 198.6 KB | v3 | 在用（v4 批次） | `zcode_shenzhen_l3_mid_right_v3.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-17 12:28 | 已 QA：宣纸底目检 0 绿边（70px）；198.6KB → 通过 | `f8b1f59151` |
| 105 | 深圳 | l2 | `prototype/assets/cities/shenzhen/l2_mid_left_v4.png` | 720×372 | 290.4 KB | v4 | 在用（v4 批次，`magenta`） | `zcode_shenzhen_l2_mid_left_v4.png` | gpt-image-2（image-gen MCP @ apilio.ai，quality=high） | 2026-12-17 12:28 | 已 QA：宣纸底目检 0 品红边（半透明边缘 magenta 占优 3501px，均为黄绿叶片过渡色）；290.4KB → 通过 | `104ac66218` |
| 106 | 深圳 | l5 | `prototype/assets/cities/shenzhen/l5_fg_v3.png` | 900×374 | 302.7 KB | v3 | 在用（v4 批次，派生） | 派生自 `shenzhen/l5_fg_v2.png`（抹掉右下角小白弧，左侧桥面按坡度平移补齐）；源头原图 `shenzhen_l5_fg_v2.png` | —（衍生/后处理，未二次生图） | 2026-12-17 12:30 | 已 QA：宣纸底接缝连续（`.work/v4/qa_l5_fg_v3_seam.png`）；302.7KB → 通过 | `613c59bb61` |


## 9. 2026-12-17 增量登记 · 深圳 v5 实拍派生（ZCode，2 张，零 AI 生图）

> Owner 指示深圳不用 AI 生图、改用可免费使用的实拍原图本机加工。工具 `scripts/photo_to_papercut.py`，配方 `scripts/papercut_recipes/`，图源与授权见该目录 README 与 [决策书](../decisions/2026-12-17-shenzhen-photo-derived-v5.md)。
> 磁盘成品：**106 → 108 张**；`_raw/` 下新增子目录 `photo/` 存放 2 张实拍原图（JPG，不在原 133 张 PNG 口径内）。原 `_raw/*.png` 仍为 138 张。
> 本批次引起的「原型状态」变更：`shenzhen/l4_hero_v3.png`、`l4_hero_v3b.png`、`l2_mid_left_v4.png` 转为 **v5 停用**（文件保留）。

| # | 城市 | 层级 | 文件路径 | 尺寸 (px) | 体积 | 版本 | 原型状态 | 来源原图 | 生成模型 | 生成日期 | QA 结论 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 107 | 深圳 | l4 | `prototype/assets/cities/shenzhen/l4_hero_v4.png` | 136×720 | 118.5 KB | v4 | 在用（v5 批次，主体） | `prototype/assets/_raw/photo/shenzhen_chunshun_commons_Nord794ub_CC-BY-SA-4.0.jpg`（Wikimedia Commons《China Resources Headquarters 2019》5010×3444 / 3457.6KB，MD5 `00190712ce`） | —（**非 AI**：本机 OpenCV 轮廓提取 + 色阶量化，`scripts/photo_to_papercut.py`） | 2026-12-17 | 已 QA：轮廓校验图全程贴合；宣纸底 + 场景内 7 态截图通过；118.5KB → 通过。**授权 CC BY-SA 4.0（作者 Nord794ub），派生件须署名并同授权** | `56abab2809` |
| 108 | 深圳 | l2 | `prototype/assets/cities/shenzhen/l2_mid_left_v5.png` | 661×349 | 125.4 KB | v5 | 在用（v5 批次，深圳湾文化广场白色巨石） | `prototype/assets/_raw/photo/shenzhen_bay_culture_plaza_commons_NAN_LIU_CC-BY-SA-4.0.jpg`（Wikimedia Commons《深圳湾文化广场》4032×3024 / 1822.4KB，MD5 `5dc9b7a681`） | —（**非 AI**：同上，`mode: bright`） | 2026-12-17 | 已 QA：亮部提取 + 树线以下补色无暗带；冷光青色残留 83px 不可见；125.4KB → 通过。**授权 CC BY-SA 4.0（作者 NAN LIU），派生件须署名并同授权** | `23bfe45ed3` |


## 10. 2026-12-18 增量登记 · 深圳 v6 矢量抽象稿（ZCode，2 张，零 AI 生图）

> Owner 指出 v5 巨石「像一坨烟雾」、右侧春茧「看不出是什么」。工具 `scripts/papercut_abstract.py`（实拍量形 → 矢量抽象纸片），配方 `scripts/papercut_recipes/shenzhen_{plaza_v6,cocoon_v4}.json`，详见 [决策书](../decisions/2026-12-18-shenzhen-abstract-v6.md)。
> 磁盘成品：**108 → 110 张**。本批次引起的「原型状态」变更：`shenzhen/l2_mid_left_v5.png`（夜景抠图巨石）、`l3_mid_right_v3.png`（AI 春茧）转为 **v6 停用**（文件保留）。

| # | 城市 | 层级 | 文件路径 | 尺寸 (px) | 体积 | 版本 | 原型状态 | 来源参考 | 生成方式 | 生成日期 | QA 结论 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 109 | 深圳 | l2 | `prototype/assets/cities/shenzhen/l2_mid_left_v6.png` | 504×468 | 219.1 KB | v6 | 在用（v6 批次，深圳湾文化广场抽象稿） | 量形参考 `prototype/assets/_raw/photo/shenzhen_bay_culture_plaza_commons_NAN_LIU_CC-BY-SA-4.0.jpg`（巨石顶部轮廓 36 点逐点量取；台基结构另参考 `…_plaza_stones_…jpg`） | 矢量抽象（`papercut_abstract.py`，不含照片像素） | 2026-12-18 | 已 QA | `10949aa427` |
| 110 | 深圳 | l3 | `prototype/assets/cities/shenzhen/l3_mid_right_v4.png` | 534×300 | 171.0 KB | v4 | 在用（v6 批次，春茧抽象稿） | 量形参考 `prototype/assets/_raw/photo/shenzhen_chunjian_commons_Charlie_fong_CC-BY-SA-4.0.jpg`（按东立面形态重画，高宽比夸张为约 2.2:1） | 矢量抽象（`papercut_abstract.py`，不含照片像素） | 2026-12-18 | 已 QA | `471b90e2ef` |
