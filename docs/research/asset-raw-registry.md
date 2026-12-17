# 全库生图原图索引（asset-raw-registry）

> **盘点日期**：2026-12-17（数据取自磁盘当前状态；规格 = 原图像素尺寸与文件体积，MD5 取前 10 位）
> **范围**：`prototype/assets/_raw/` 目录下全部 PNG 133 张（目录内另有 16 个 `.py` 工具脚本，不属原图，见 §5）。
> **配套成品登记**：[asset-ledger.md](asset-ledger.md)（`prototype/assets/cities/` 100 张成品逐张登记）
> **增量提示**：2026-12-17 Owner 四城 v4 修订批次后，`_raw/` PNG 为 **138 张**（+5，已采用生图原图 74 → 79）、成品为 **106 张**；§1–§6 为 133 / 100 张快照，v4 批次增量见 **§7**；2026-12-17 另在 `_raw/photo/` 新增 2 张**实拍原图（JPG，非生图）**，见 **§8**；2026-12-18 再新增 2 张**实拍参考图（仅用于量形 / 核对结构，不做像素派生）**，见 **§9**。

## 1. 口径与盘点结果

| 类别 | 张数 | 判定规则 |
| --- | --- | --- |
| **已采用（生图原图）** | **74** | 被 `scripts/cutout_pipeline.py` 抠成成品，或作为 v3 批次 `zcode_*` 原图投入生产：66 张 `{city}_{layer}[_vN].png` + 8 张 `zcode_*.png` |
| **被替换（`_prev_` 前缀）** | **56** | 旧版成品的留档预览（RGB 无透明通道、暖宣纸底 `#F7F1E3`、最大边 780/960px），**非生图原图**；已被新原图重抠的现行版取代 |
| **未采用** | **3** | 审图放大裁切件（`_zoom_cd_l3.png`、`_zoom_l5.png`、`zoom_l5_v2.png`），非生图产出；`zoom_l5_v2.png` 与 `_zoom_l5.png` MD5 完全相同（重复副本） |
| **合计（PNG）** | **133** | = 74 + 56 + 3 ✅ |

**校验等式**：原图 PNG 总数 133 = 采用 74 + 被替换 56 + 未采用 3；无遗漏、无重复计入（`_zoom_l5.png` / `zoom_l5_v2.png` 为不同文件名、同一内容的两张文件，在「未采用」中各计 1）。

**采用 → 成品映射口径**：74 张采用原图中，66 张普通原图产出成品 70 张（其中 `xiamen_l5_fg.png`、`sanya_l5_fg.png` 各产出主件 + `_left`/`_right` 3 张），8 张 `zcode_*` 原图产出成品 12 张（其中 `zcode_shanghai_l1_far_v3.png` 对应 `l1_far_v3`/`v4`/`v5` 3 张，`zcode_xiamen_l5_fg_v2.png` 对应主件 + 拆分 3 张）。**由原图直接/拆分产出的成品共 82 张**；另有 2 张二次派生成品（`shenzhen/l2_mid_left_v3.png`、`guangzhou/l4_hero_v3.png`）父件可溯源；余下 16 张成品「来源不可考」（14 张早期件 + 2 张由其拆分的杭州 l5 左右件），成品侧清单见 [asset-ledger.md](asset-ledger.md) §6。

**图例**：城市列用 `city_id`（hangzhou 杭州 / beijing 北京 / chongqing 重庆 / shanghai 上海 / chengdu 成都 / xian 西安 / guangzhou 广州 / nanjing 南京 / changsha 长沙 / shenzhen 深圳 / wuhan 武汉 / kunming 昆明 / xiamen 厦门 / harbin 哈尔滨 / sanya 三亚）；成品状态：**在用** = 当前原型有引用，**停用** = 盘上保留但原型不再引用，**中间版** = 未接入的过渡版本。

## 2. 表 A · 已采用的生图原图（74 张）

| # | 原图文件名 | 归属城市 | 对应层级 | 版本 | 规格 (px / KB) | 是否已被采用 | 采用的成品（`prototype/assets/cities/…`） | 备注 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `beijing_l2_mid_left.png` | beijing | l2_mid_left | v1 | 1024×1536 / 1919.9KB | 是 | `beijing/l2_mid_left.png`（在用） | 第 1 次生图 SSL EOF 失败，同 prompt 重试成功（P0/P1 报告 §3） | `2f6043a0eb` |
| 2 | `beijing_l3_mid_right.png` | beijing | l3_mid_right | v1 | 1024×1536 / 1418.2KB | 是 | `beijing/l3_mid_right.png`（在用） | — | `7f34f8bce0` |
| 3 | `chongqing_l2_mid_left.png` | chongqing | l2_mid_left | v1 | 1024×1536 / 2308.2KB | 是 | `chongqing/l2_mid_left.png`（在用） | — | `feeee9e805` |
| 4 | `chongqing_l3_mid_right.png` | chongqing | l3_mid_right | v1 | 1024×1536 / 1858.9KB | 是 | `chongqing/l3_mid_right.png`（在用） | — | `44e2ed58ea` |
| 5 | `shanghai_l1_far.png` | shanghai | l1_far | v1 | 1536×1024 / 1498.4KB | 是 | `shanghai/l1_far.png`（停用/历史版） | — | `f14f7c7c7e` |
| 6 | `shanghai_l1_far_v2.png` | shanghai | l1_far_v2 | v2 | 1536×1024 / 1081.7KB | 是 | `shanghai/l1_far_v2.png`（停用/历史版） | — | `20f6f4b31e` |
| 7 | `zcode_shanghai_l1_far_v3.png` | shanghai | l1_far_v3 | v3（原图） | 1536×1024 / 1894.5KB | 是 | `shanghai/l1_far_v3.png`（中间版·未接入）<br>`shanghai/l1_far_v4.png`（中间版·未接入）<br>`shanghai/l1_far_v5.png`（在用） | v3 新增；直接抠图得 `l1_far_v3`（中间版）；`l1_far_v4` / `l1_far_v5` 由 v3 调色延展派生（v5 在用） | `b4b64e6103` |
| 8 | `shanghai_l2_mid_left.png` | shanghai | l2_mid_left | v1 | 1024×1536 / 1493.2KB | 是 | `shanghai/l2_mid_left.png`（停用/历史版） | — | `bea36c7d4b` |
| 9 | `shanghai_l2_mid_left_v2.png` | shanghai | l2_mid_left_v2 | v2 | 1536×1024 / 1432.7KB | 是 | `shanghai/l2_mid_left_v2.png`（在用） | — | `43a028b595` |
| 10 | `shanghai_l3_mid_right.png` | shanghai | l3_mid_right | v1 | 1024×1536 / 1831.8KB | 是 | `shanghai/l3_mid_right.png`（停用/历史版） | — | `846ef44fa6` |
| 11 | `shanghai_l3_mid_right_v2.png` | shanghai | l3_mid_right_v2 | v2 | 1024×1536 / 1612.0KB | 是 | `shanghai/l3_mid_right_v2.png`（停用/历史版） | — | `c1c57cfaf2` |
| 12 | `shanghai_l4_hero.png` | shanghai | l4_hero | v1 | 1024×1536 / 1154.5KB | 是 | `shanghai/l4_hero.png`（在用） | 第 1 次生图 SSL EOF 失败，同 prompt 重试成功 | `40ee29fead` |
| 13 | `shanghai_l5_fg.png` | shanghai | l5_fg | v1 | 1536×1024 / 1748.9KB | 是 | `shanghai/l5_fg.png`（在用） | — | `c4b58fadc0` |
| 14 | `chengdu_l1_far.png` | chengdu | l1_far | v1 | 1536×1024 / 1593.7KB | 是 | `chengdu/l1_far.png`（在用） | — | `2e5c001c27` |
| 15 | `chengdu_l2_mid_left.png` | chengdu | l2_mid_left | v1 | 1024×1536 / 2142.6KB | 是 | `chengdu/l2_mid_left.png`（在用） | — | `43a600cc8a` |
| 16 | `chengdu_l3_mid_right.png` | chengdu | l3_mid_right | v1 | 1024×1536 / 1631.3KB | 是 | `chengdu/l3_mid_right.png`（在用） | — | `73e7ca3cd0` |
| 17 | `chengdu_l4_hero.png` | chengdu | l4_hero | v1 | 1024×1536 / 2668.0KB | 是 | `chengdu/l4_hero.png`（在用） | — | `1007cceec3` |
| 18 | `chengdu_l5_fg.png` | chengdu | l5_fg | v1 | 1536×1024 / 1987.3KB | 是 | `chengdu/l5_fg.png`（在用） | — | `75a67431ed` |
| 19 | `xian_l1_far.png` | xian | l1_far | v1 | 1536×1024 / 1328.0KB | 是 | `xian/l1_far.png`（在用） | — | `603d34fc1a` |
| 20 | `xian_l2_mid_left.png` | xian | l2_mid_left | v1 | 1024×1536 / 1635.2KB | 是 | `xian/l2_mid_left.png`（在用） | — | `9c2f7cc566` |
| 21 | `xian_l3_mid_right.png` | xian | l3_mid_right | v1 | 1024×1536 / 1366.2KB | 是 | `xian/l3_mid_right.png`（在用） | — | `75c9a716ec` |
| 22 | `xian_l4_hero.png` | xian | l4_hero | v1 | 1024×1536 / 1548.0KB | 是 | `xian/l4_hero.png`（在用） | — | `fa0f755c47` |
| 23 | `xian_l5_fg.png` | xian | l5_fg | v1 | 1536×1024 / 1627.3KB | 是 | `xian/l5_fg.png`（在用） | — | `9f15720089` |
| 24 | `guangzhou_l1_far.png` | guangzhou | l1_far | v1 | 1536×1024 / 1213.7KB | 是 | `guangzhou/l1_far.png`（在用） | — | `761de66adb` |
| 25 | `guangzhou_l2_mid_left.png` | guangzhou | l2_mid_left | v1 | 1024×1536 / 1648.7KB | 是 | `guangzhou/l2_mid_left.png`（停用/历史版） | 第 1 次生图 SSL EOF 失败，同 prompt 重试成功；首抠 680KB 超限后重抠 | `2eda3b08a9` |
| 26 | `guangzhou_l2_mid_left_v2.png` | guangzhou | l2_mid_left_v2 | v2 | 1536×1024 / 1716.0KB | 是 | `guangzhou/l2_mid_left_v2.png`（在用） | — | `64824dccb6` |
| 27 | `guangzhou_l3_mid_right.png` | guangzhou | l3_mid_right | v1 | 1024×1536 / 1685.9KB | 是 | `guangzhou/l3_mid_right.png`（在用） | 第 1 次生图 SSL EOF 失败，同 prompt 重试成功 | `fb76cab8a0` |
| 28 | `guangzhou_l3_mid_right_v2_r2.png` | guangzhou | l3_mid_right_v2 | v2 | 1024×1536 / 1394.2KB | 是 | `guangzhou/l3_mid_right_v2.png`（停用/历史版） | v2 批次第 1 次 SSL EOF 失败，同 prompt 重试（`_r2`）成功；成品为 `l3_mid_right_v2.png`（v3 停用） | `a89cfa3870` |
| 29 | `guangzhou_l4_hero.png` | guangzhou | l4_hero | v1 | 1024×1536 / 1190.3KB | 是 | `guangzhou/l4_hero.png`（停用/历史版） | — | `03904cd840` |
| 30 | `guangzhou_l4_hero_v2.png` | guangzhou | l4_hero_v2 | v2 | 1024×1536 / 1115.5KB | 是 | `guangzhou/l4_hero_v2.png`（在用） | — | `104d2a8695` |
| 31 | `guangzhou_l5_fg.png` | guangzhou | l5_fg | v1 | 1536×1024 / 1376.1KB | 是 | `guangzhou/l5_fg.png`（在用） | — | `20977945bd` |
| 32 | `nanjing_l1_far.png` | nanjing | l1_far | v1 | 1536×1024 / 1483.7KB | 是 | `nanjing/l1_far.png`（在用） | — | `266a5717bc` |
| 33 | `nanjing_l2_mid_left.png` | nanjing | l2_mid_left | v1 | 1024×1536 / 1792.6KB | 是 | `nanjing/l2_mid_left.png`（在用） | — | `ce6bb5d3a9` |
| 34 | `nanjing_l3_mid_right.png` | nanjing | l3_mid_right | v1 | 1024×1536 / 947.2KB | 是 | `nanjing/l3_mid_right.png`（在用） | — | `70e3873cfb` |
| 35 | `nanjing_l4_hero.png` | nanjing | l4_hero | v1 | 1024×1536 / 1758.1KB | 是 | `nanjing/l4_hero.png`（在用） | — | `541e052fb8` |
| 36 | `nanjing_l5_fg.png` | nanjing | l5_fg | v1 | 1536×1024 / 1548.8KB | 是 | `nanjing/l5_fg.png`（在用） | — | `6b5ac70152` |
| 37 | `changsha_l1_far.png` | changsha | l1_far | v1 | 1536×1024 / 1672.2KB | 是 | `changsha/l1_far.png`（在用） | — | `0fb9a16dae` |
| 38 | `changsha_l2_mid_left.png` | changsha | l2_mid_left | v1 | 1024×1536 / 2050.2KB | 是 | `changsha/l2_mid_left.png`（在用） | — | `5c077cbb8e` |
| 39 | `changsha_l3_mid_right.png` | changsha | l3_mid_right | v1 | 1024×1536 / 1836.1KB | 是 | `changsha/l3_mid_right.png`（在用） | — | `8a3149e231` |
| 40 | `changsha_l4_hero.png` | changsha | l4_hero | v1 | 1024×1536 / 2139.7KB | 是 | `changsha/l4_hero.png`（在用） | — | `26e3c4cff9` |
| 41 | `changsha_l5_fg.png` | changsha | l5_fg | v1 | 1536×1024 / 1890.0KB | 是 | `changsha/l5_fg.png`（在用） | — | `5b7c7d87ec` |
| 42 | `shenzhen_l1_far.png` | shenzhen | l1_far | v1 | 1536×1024 / 1467.4KB | 是 | `shenzhen/l1_far.png`（在用） | — | `c574955f81` |
| 43 | `shenzhen_l2_mid_left.png` | shenzhen | l2_mid_left | v1 | 1024×1536 / 1388.4KB | 是 | `shenzhen/l2_mid_left.png`（停用（作 l2_mid_left_v3 合成底图）） | — | `cda80b6b10` |
| 44 | `shenzhen_l2_mid_left_v2.png` | shenzhen | l2_mid_left_v2 | v2 | 1536×1024 / 1059.7KB | 是 | `shenzhen/l2_mid_left_v2.png`（停用（作 l2_mid_left_v3 合成素材）） | — | `e62752063b` |
| 45 | `shenzhen_l3_mid_right.png` | shenzhen | l3_mid_right | v1 | 1024×1536 / 1477.0KB | 是 | `shenzhen/l3_mid_right.png`（在用） | — | `4d44bbb202` |
| 46 | `shenzhen_l3_mid_right_v2.png` | shenzhen | l3_mid_right_v2 | v2 | 1024×1536 / 1267.3KB | 是 | `shenzhen/l3_mid_right_v2.png`（停用/历史版） | — | `55dad89ff7` |
| 47 | `shenzhen_l4_hero.png` | shenzhen | l4_hero | v1 | 1024×1536 / 1306.9KB | 是 | `shenzhen/l4_hero.png`（在用） | — | `ad5a66f9bb` |
| 48 | `shenzhen_l4_hero_v2.png` | shenzhen | l4_hero_v2 | v2 | 1024×1536 / 1417.9KB | 是 | `shenzhen/l4_hero_v2.png`（停用/历史版） | — | `a5fcbdea84` |
| 49 | `shenzhen_l5_fg.png` | shenzhen | l5_fg | v1 | 1536×1024 / 1837.7KB | 是 | `shenzhen/l5_fg.png`（停用/历史版） | — | `f09c8c4d69` |
| 50 | `shenzhen_l5_fg_v2.png` | shenzhen | l5_fg_v2 | v2 | 1536×1024 / 1400.5KB | 是 | `shenzhen/l5_fg_v2.png`（在用） | — | `bab00db5ef` |
| 51 | `wuhan_l1_far.png` | wuhan | l1_far | v1 | 1536×1024 / 1215.9KB | 是 | `wuhan/l1_far.png`（在用） | — | `9a19d51c16` |
| 52 | `wuhan_l4_hero.png` | wuhan | l4_hero | v1 | 1024×1536 / 1976.4KB | 是 | `wuhan/l4_hero.png`（在用） | — | `546618ff02` |
| 53 | `wuhan_l5_fg.png` | wuhan | l5_fg | v1 | 1536×1024 / 1609.2KB | 是 | `wuhan/l5_fg.png`（在用） | — | `3dc87648c6` |
| 54 | `wuhan_l6_fly.png` | wuhan | l6_fly | v1 | 1536×1024 / 1121.7KB | 是 | `wuhan/l6_fly.png`（在用） | — | `507a765dbd` |
| 55 | `kunming_l1_far.png` | kunming | l1_far | v1 | 1536×1024 / 1291.9KB | 是 | `kunming/l1_far.png`（在用） | — | `8914a5676f` |
| 56 | `zcode_kunming_l2_mid_left.png` | kunming | l2_mid_left | v1（v3 批次新产物） | 1024×1536 / 2758.0KB | 是 | `kunming/l2_mid_left.png`（在用） | v3 新增；昆明 l2 首版（在用） | `686795de2f` |
| 57 | `zcode_kunming_l3_mid_right.png` | kunming | l3_mid_right | v1（v3 批次新产物） | 1024×1536 / 1771.8KB | 是 | `kunming/l3_mid_right.png`（在用） | v3 新增；昆明 l3 首版（在用） | `06a1b0e4e9` |
| 58 | `kunming_l4_hero.png` | kunming | l4_hero | v1 | 1024×1536 / 1927.2KB | 是 | `kunming/l4_hero.png`（在用） | — | `f053c5c13c` |
| 59 | `kunming_l5_fg.png` | kunming | l5_fg | v1 | 1536×1024 / 1543.0KB | 是 | `kunming/l5_fg.png`（在用） | — | `4fe475a727` |
| 60 | `kunming_l6_fly.png` | kunming | l6_fly | v1 | 1536×1024 / 1129.7KB | 是 | `kunming/l6_fly.png`（在用） | — | `37e42dd60a` |
| 61 | `xiamen_l1_far.png` | xiamen | l1_far | v1 | 1536×1024 / 1165.8KB | 是 | `xiamen/l1_far.png`（在用） | — | `f4e4dec51d` |
| 62 | `zcode_xiamen_l2_mid_left.png` | xiamen | l2_mid_left | v1（v3 批次新产物） | 1024×1536 / 1789.2KB | 是 | `xiamen/l2_mid_left.png`（在用） | v3 新增；厦门 l2 首版（在用） | `4397e86c41` |
| 63 | `zcode_xiamen_l3_mid_right.png` | xiamen | l3_mid_right | v1（v3 批次新产物） | 1024×1536 / 1749.3KB | 是 | `xiamen/l3_mid_right.png`（在用） | v3 新增；厦门 l3 首版（在用） | `f6e568bf92` |
| 64 | `xiamen_l4_hero.png` | xiamen | l4_hero | v1 | 1024×1536 / 1883.7KB | 是 | `xiamen/l4_hero.png`（在用） | — | `88a21299d3` |
| 65 | `xiamen_l5_fg.png` | xiamen | l5_fg | v1 | 1536×1024 / 1528.5KB | 是 | `xiamen/l5_fg.png`（停用/历史版）<br>`xiamen/l5_fg_left.png`（停用/历史版）<br>`xiamen/l5_fg_right.png`（停用/历史版） | 主件 + `_left` / `_right` 同源拆分；成品自 v3 起停用 | `d99bd339ba` |
| 66 | `zcode_xiamen_l5_fg_v2.png` | xiamen | l5_fg_v2 | v2 | 1536×1024 / 1548.1KB | 是 | `xiamen/l5_fg_v2.png`（在用）<br>`xiamen/l5_fg_v2_left.png`（在用）<br>`xiamen/l5_fg_v2_right.png`（在用） | v3 新增；主件 + `_left` / `_right` 同源拆分（在用） | `1cdae824b3` |
| 67 | `harbin_l1_far.png` | harbin | l1_far | v1 | 1536×1024 / 1402.1KB | 是 | `harbin/l1_far.png`（在用） | 第 1 次上游 401 失败，同 prompt 重试成功 | `0ccfbdff8d` |
| 68 | `zcode_harbin_l2_mid_left.png` | harbin | l2_mid_left | v1（v3 批次新产物） | 1536×1024 / 2113.2KB | 是 | `harbin/l2_mid_left.png`（在用） | v3 新增；哈尔滨 l2 首版（在用） | `4d53d274c1` |
| 69 | `zcode_harbin_l3_mid_right.png` | harbin | l3_mid_right | v1（v3 批次新产物） | 1024×1536 / 1538.5KB | 是 | `harbin/l3_mid_right.png`（在用） | v3 新增；哈尔滨 l3 首版（在用） | `79679c0a94` |
| 70 | `harbin_l4_hero.png` | harbin | l4_hero | v1 | 1024×1536 / 1760.1KB | 是 | `harbin/l4_hero.png`（在用） | — | `643d6e43c3` |
| 71 | `harbin_l5_fg.png` | harbin | l5_fg | v1 | 1536×1024 / 1406.2KB | 是 | `harbin/l5_fg.png`（在用） | — | `d078bc79a0` |
| 72 | `sanya_l1_far.png` | sanya | l1_far | v1 | 1536×1024 / 1282.5KB | 是 | `sanya/l1_far.png`（在用） | 第 1 次 SSL EOF 失败，重试成功 | `d7b78d8a8e` |
| 73 | `sanya_l4_hero.png` | sanya | l4_hero | v1 | 1024×1536 / 1449.4KB | 是 | `sanya/l4_hero.png`（在用） | — | `8440d60b7b` |
| 74 | `sanya_l5_fg.png` | sanya | l5_fg | v1 | 1536×1024 / 1525.2KB | 是 | `sanya/l5_fg.png`（在用）<br>`sanya/l5_fg_left.png`（在用）<br>`sanya/l5_fg_right.png`（在用） | 主件 + `_left` / `_right` 同源拆分 | `2b212faf70` |

## 3. 表 B · 被替换的旧版（`_prev_` 前缀，56 张）

> 说明：这 56 张**不是生图原图**，而是旧版成品的宣纸底合成预览留档（RGB、无 alpha、背景 `#F7F1E3`、最大边 780px 或 960px）；`_prev_` 后缀缩写：`cs`=changsha、`gz`=guangzhou、`hb`=harbin、`km`=kunming、`nj`=nanjing、`sy`=sanya、`sz`=shenzhen、`wh`=wuhan、`xm`=xiamen。它们均已被新原图重抠的现行版取代，原型无引用（故计入「被替换数」）。

| # | 原图文件名 | 归属城市 | 对应层级 | 版本 | 规格 (px / KB) | 是否已被采用 | 采用的成品 | 备注 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `_prev_beijing_l2.png` | beijing | l2_mid_left | 旧版（被替换） | 702×780 / 572.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/beijing/l2_mid_left.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `99292083ad` |
| 2 | `_prev_beijing_l3.png` | beijing | l3_mid_right | 旧版（被替换） | 780×427 / 290.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/beijing/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `4d9b58cced` |
| 3 | `_prev_chongqing_l2.png` | chongqing | l2_mid_left | 旧版（被替换） | 645×780 / 595.3KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/chongqing/l2_mid_left.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `f7518c9001` |
| 4 | `_prev_chongqing_l3.png` | chongqing | l3_mid_right | 旧版（被替换） | 624×780 / 469.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/chongqing/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `360663becf` |
| 5 | `_prev_shanghai_l1.png` | shanghai | l1_far | 旧版（被替换） | 960×432 / 236.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shanghai/l1_far.png`，停用/历史版） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `dd41ce8ec3` |
| 6 | `_prev_shanghai_l2.png` | shanghai | l2_mid_left | 旧版（被替换） | 780×578 / 328.7KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shanghai/l2_mid_left.png`，停用/历史版） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `1f2a3d7471` |
| 7 | `_prev_shanghai_l3.png` | shanghai | l3_mid_right | 旧版（被替换） | 492×780 / 299.4KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shanghai/l3_mid_right.png`，停用/历史版） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `fcdf659554` |
| 8 | `_prev_shanghai_l4.png` | shanghai | l4_hero | 旧版（被替换） | 304×780 / 102.4KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shanghai/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `784e51893e` |
| 9 | `_prev_shanghai_l5.png` | shanghai | l5_fg | 旧版（被替换） | 960×382 / 321.9KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shanghai/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `6d546c5306` |
| 10 | `_prev_chengdu_l1.png` | chengdu | l1_far | 旧版（被替换） | 960×334 / 250.2KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/chengdu/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `61fe09d6a9` |
| 11 | `_prev_chengdu_l2.png` | chengdu | l2_mid_left | 旧版（被替换） | 769×780 / 691.5KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/chengdu/l2_mid_left.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `1b5b9d26d5` |
| 12 | `_prev_chengdu_l3.png` | chengdu | l3_mid_right | 旧版（被替换） | 780×487 / 383.3KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/chengdu/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `8c8b985eef` |
| 13 | `_prev_chengdu_l4.png` | chengdu | l4_hero | 旧版（被替换） | 558×780 / 515.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/chengdu/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `d747b90f62` |
| 14 | `_prev_chengdu_l5.png` | chengdu | l5_fg | 旧版（被替换） | 960×413 / 428.7KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/chengdu/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `c6611da6ac` |
| 15 | `_prev_xian_l1.png` | xian | l1_far | 旧版（被替换） | 960×341 / 292.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xian/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `08c99a5b92` |
| 16 | `_prev_xian_l2.png` | xian | l2_mid_left | 旧版（被替换） | 703×780 / 515.8KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xian/l2_mid_left.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `682f4f6f5a` |
| 17 | `_prev_xian_l3.png` | xian | l3_mid_right | 旧版（被替换） | 780×551 / 382.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xian/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `18e42351bf` |
| 18 | `_prev_xian_l4.png` | xian | l4_hero | 旧版（被替换） | 494×780 / 259.5KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xian/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `98a0a893cf` |
| 19 | `_prev_xian_l5.png` | xian | l5_fg | 旧版（被替换） | 960×367 / 391.4KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xian/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `7d5a71ba1d` |
| 20 | `_prev_gz_l1.png` | guangzhou | l1_far | 旧版（被替换） | 960×341 / 240.2KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/guangzhou/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `209160acbd` |
| 21 | `_prev_gz_l2.png` | guangzhou | l2_mid_left | 旧版（被替换） | 780×586 / 609.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/guangzhou/l2_mid_left.png`，停用/历史版） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `2ea7f5d636` |
| 22 | `_prev_gz_l3.png` | guangzhou | l3_mid_right | 旧版（被替换） | 588×780 / 409.4KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/guangzhou/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `565bd1a420` |
| 23 | `_prev_gz_l4.png` | guangzhou | l4_hero | 旧版（被替换） | 283×780 / 115.6KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/guangzhou/l4_hero.png`，停用/历史版） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `3437f3f606` |
| 24 | `_prev_gz_l5.png` | guangzhou | l5_fg | 旧版（被替换） | 960×498 / 283.5KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/guangzhou/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `a61983017d` |
| 25 | `_prev_nj_l1.png` | nanjing | l1_far | 旧版（被替换） | 960×338 / 330.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/nanjing/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `deea1ab21c` |
| 26 | `_prev_nj_l2.png` | nanjing | l2_mid_left | 旧版（被替换） | 556×780 / 311.9KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/nanjing/l2_mid_left.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `50235b9dd5` |
| 27 | `_prev_nj_l3.png` | nanjing | l3_mid_right | 旧版（被替换） | 780×317 / 153.3KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/nanjing/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `88a96798b9` |
| 28 | `_prev_nj_l4.png` | nanjing | l4_hero | 旧版（被替换） | 780×755 / 636.7KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/nanjing/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `4682126738` |
| 29 | `_prev_nj_l5.png` | nanjing | l5_fg | 旧版（被替换） | 960×362 / 355.2KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/nanjing/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `0ebe97de80` |
| 30 | `_prev_cs_l1.png` | changsha | l1_far | 旧版（被替换） | 960×310 / 293.5KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/changsha/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `628451f820` |
| 31 | `_prev_cs_l2.png` | changsha | l2_mid_left | 旧版（被替换） | 699×720 / 546.5KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/changsha/l2_mid_left.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `070bee9452` |
| 32 | `_prev_cs_l3.png` | changsha | l3_mid_right | 旧版（被替换） | 780×763 / 584.6KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/changsha/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `416c5a6beb` |
| 33 | `_prev_cs_l4.png` | changsha | l4_hero | 旧版（被替换） | 696×780 / 620.7KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/changsha/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `27e770709a` |
| 34 | `_prev_cs_l5.png` | changsha | l5_fg | 旧版（被替换） | 960×373 / 378.7KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/changsha/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `ea3ae59b80` |
| 35 | `_prev_sz_l1.png` | shenzhen | l1_far | 旧版（被替换） | 960×332 / 226.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shenzhen/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `41cb35a337` |
| 36 | `_prev_sz_l2.png` | shenzhen | l2_mid_left | 旧版（被替换） | 271×780 / 150.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shenzhen/l2_mid_left.png`，停用（作 l2_mid_left_v3 合成底图）） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `6627ebfecd` |
| 37 | `_prev_sz_l3.png` | shenzhen | l3_mid_right | 旧版（被替换） | 341×780 / 173.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shenzhen/l3_mid_right.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `536717e002` |
| 38 | `_prev_sz_l4.png` | shenzhen | l4_hero | 旧版（被替换） | 286×780 / 113.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shenzhen/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `138754eb16` |
| 39 | `_prev_sz_l5.png` | shenzhen | l5_fg | 旧版（被替换） | 960×380 / 295.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/shenzhen/l5_fg.png`，停用/历史版） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `662b1f6525` |
| 40 | `_prev_wh_l1.png` | wuhan | l1_far | 旧版（被替换） | 960×369 / 258.4KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/wuhan/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `9421888c5c` |
| 41 | `_prev_wh_l4.png` | wuhan | l4_hero | 旧版（被替换） | 575×780 / 461.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/wuhan/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `ecb8c398ca` |
| 42 | `_prev_wh_l5.png` | wuhan | l5_fg | 旧版（被替换） | 960×417 / 383.4KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/wuhan/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `bda5fd802e` |
| 43 | `_prev_wh_l6.png` | wuhan | l6_fly | 旧版（被替换） | 780×496 / 174.2KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/wuhan/l6_fly.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `354334ba83` |
| 44 | `_prev_km_l1.png` | kunming | l1_far | 旧版（被替换） | 960×332 / 249.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/kunming/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `821635823f` |
| 45 | `_prev_km_l4.png` | kunming | l4_hero | 旧版（被替换） | 569×780 / 387.9KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/kunming/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `fa8de8ee62` |
| 46 | `_prev_km_l5.png` | kunming | l5_fg | 旧版（被替换） | 960×437 / 352.2KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/kunming/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `fe6bee0647` |
| 47 | `_prev_km_l6.png` | kunming | l6_fly | 旧版（被替换） | 780×481 / 88.8KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/kunming/l6_fly.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `048c330030` |
| 48 | `_prev_xm_l1.png` | xiamen | l1_far | 旧版（被替换） | 960×322 / 199.6KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xiamen/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `74eb82b790` |
| 49 | `_prev_xm_l4.png` | xiamen | l4_hero | 旧版（被替换） | 553×780 / 422.3KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xiamen/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `44d121ca3b` |
| 50 | `_prev_xm_l5.png` | xiamen | l5_fg | 旧版（被替换） | 960×502 / 344.3KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/xiamen/l5_fg.png`，停用/历史版） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `db1f73f75d` |
| 51 | `_prev_hb_l1.png` | harbin | l1_far | 旧版（被替换） | 960×385 / 328.9KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/harbin/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `f4501dcfb6` |
| 52 | `_prev_hb_l4.png` | harbin | l4_hero | 旧版（被替换） | 564×780 / 410.4KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/harbin/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `a94f6021ef` |
| 53 | `_prev_hb_l5.png` | harbin | l5_fg | 旧版（被替换） | 960×458 / 304.8KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/harbin/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `95a09c8ea8` |
| 54 | `_prev_sy_l1.png` | sanya | l1_far | 旧版（被替换） | 960×338 / 225.0KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/sanya/l1_far.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `fe8dd9e886` |
| 55 | `_prev_sy_l4.png` | sanya | l4_hero | 旧版（被替换） | 400×780 / 222.1KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/sanya/l4_hero.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `a7014cd51e` |
| 56 | `_prev_sy_l5.png` | sanya | l5_fg | 旧版（被替换） | 960×458 / 336.6KB | 否（被替换旧版） | —（对应现行成品 `prototype/assets/cities/sanya/l5_fg.png`，在用） | 被替换的旧版：暖宣纸底预览留档，非生图原图 | `1210b3de18` |

## 4. 表 C · 未采用（3 张）

| # | 原图文件名 | 归属城市 | 对应层级 | 版本 | 规格 (px / KB) | 是否已被采用 | 采用的成品 | 备注 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `_zoom_cd_l3.png` | chengdu（推断：`cd`=成都） | —（审图辅助） | — | 675×423 / 374.4KB | 否（未采用） | — | 审图用局部放大裁切（成都 l3 相关检查），非生图产出，成品未采用 | `f9e5bb0edc` |
| 2 | `_zoom_l5.png` | —（通用 L5 审图） | —（审图辅助） | — | 1000×260 / 128.8KB | 否（未采用） | — | 审图用 L5 边缘放大裁切（边缘溢色检查），非生图产出，成品未采用 | `087ea834dd` |
| 3 | `zoom_l5_v2.png` | —（通用 L5 审图） | —（审图辅助） | — | 1000×260 / 128.8KB | 否（未采用） | — | 与 `_zoom_l5.png` 字节完全相同（MD5 同为 `087ea834dd`）的重复副本，未采用 | `087ea834dd` |

## 5. 非原图文件（16 个 `.py` 工具脚本，不计入 133）

目录实际共 **149 个文件** = **133 张 PNG**（表 A/B/C）+ **16 个 `.py`**：`audit.py`、`audit2.py`、`audit_legacy.py`、`audit_p2.py`、`check_green.py`、`clean_fringe.py`、`clean_green.py`、`clean_magenta.py`、`clean_tint.py`、`inspect_sy.py`、`inspect_sy2.py`、`preview.py`、`zoom.py`、`zoom2.py`、`zoom3.py`、`zoom_cd.py`。

其中 `clean_green.py` / `clean_magenta.py` / `clean_fringe.py` / `clean_tint.py` 为抠图后小镂空溢色清理脚本，`audit*.py` 为自动审计，`preview.py` / `zoom*.py` / `inspect_sy*.py` 为目检辅助。

## 6. 汇总与异常提示

| 项目 | 数量 | 备注 |
| --- | --- | --- |
| `_raw/` 实际文件 | 149 | 133 PNG + 16 .py |
| 生图原图 PNG（已采用） | 74 | 66 张普通批次 + 8 张 `zcode_*`（v3 批次） |
| 被替换旧版（`_prev_`） | 56 | 14 城有 `_prev_`；杭州（样板城）无 `_prev_`、也无任何原图 |
| 未采用（审图裁切） | 3 | 含 1 张与另一张字节相同的重复副本 |
| 采用原图未产出任何成品的空跑原图 | 0 | 74 张全部有对应成品；失败重试未落盘（P0/P1 4 次 SSL EOF、P2 401/SSL 各 1 次） |

- **采用数口径细化**：74 张采用原图中，**60 张**对应成品当前**在用**（含 `zcode_shanghai_l1_far_v3.png` 派生出的在用 v5），**14 张**对应成品为**停用/历史版或中间版**（成品仍完整保留在 `cities/` 目录，见 [asset-ledger.md](asset-ledger.md) §2「原型状态」列）。
- **杭州样板城 0 原图**：`_raw/` 没有任何 `hangzhou_*` 原图或 `_prev_hangzhou_*`，其 8 个成品文件（l1–l5、l5 左右拆分、l6）来源不可考。
- **v3 批次 `zcode_*` 原图 8 张**：`zcode_shanghai_l1_far_v3`、`zcode_harbin_l2_mid_left`、`zcode_harbin_l3_mid_right`、`zcode_kunming_l2_mid_left`、`zcode_kunming_l3_mid_right`、`zcode_xiamen_l2_mid_left`、`zcode_xiamen_l3_mid_right`、`zcode_xiamen_l5_fg_v2`，与决策书《2026-12-16-owner-seven-city-v3-composition》§3 的 8 张生图一一对应。
- **无重复 MD5 的原图**：除 `_zoom_l5.png` / `zoom_l5_v2.png` 这一对审图副本外，其余 131 张 PNG MD5 互不相同。

> 数据获取：`.work/scan_assets.py`（PIL 读尺寸/模式 + 文件体积 / mtime / MD5）、`.work/analyze.py`（分类计数与映射校验）、`.work/qa_metrics.py`（成品色度残留复检）。本表只做登记，未移动/重命名/删除/覆盖任何 `_raw/` 文件。


## 7. 2026-12-17 增量登记 · Owner 四城 v4 修订批次（ZCode，5 张）

> 本节为 §1–§6 盘点（133 张快照）之后的增量，口径与表 A 相同。`_raw/` PNG：**133 → 138 张**；已采用生图原图：**74 → 79 张**。配套成品登记见 [asset-ledger.md](asset-ledger.md) §8。

| # | 原图文件名 | 归属城市 | 对应层级 | 版本 | 规格 (px / KB) | 是否已被采用 | 采用的成品（`prototype/assets/cities/…`） | 备注 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 75 | `zcode_shenzhen_l4_hero_v3a.png` | shenzhen | l4_hero_v3 | v3（原图） | 1024×1536 / 1279.7KB | 是 | `shenzhen/l4_hero_v3.png`（在用） | v4 新增；纯文字 prompt，还原版春笋（高≈5.8×底宽，银白细网格），胜出版 | `37c2190c76` |
| 76 | `zcode_shenzhen_l4_hero_v3b.png` | shenzhen | l4_hero_v3b | v3b（原图） | 1024×1536 / 1313.9KB | 是 | `shenzhen/l4_hero_v3b.png`（未接入·备选） | v4 新增；`edit_image` + 参考照片 `chunshun-crtower-1.jpg`，偏夜景质感，留档备选 | `5d6a4dc0fc` |
| 77 | `zcode_shanghai_l3_mid_right_v3.png` | shanghai | l3_mid_right_v3 | v3（原图） | 1536×1024 / 2360.9KB | 是 | `shanghai/l3_mid_right_v3.png`（在用） | v4 新增；`edit_image` + 参考照片 `wukang-1.jpg`，武康大楼 | `8d3ad28686` |
| 78 | `zcode_shenzhen_l3_mid_right_v3.png` | shenzhen | l3_mid_right_v3 | v3（原图） | 1536×1024 / 1311.4KB | 是 | `shenzhen/l3_mid_right_v3.png`（在用） | v4 新增；春茧横向地标，`green` | `ac5db7471d` |
| 79 | `zcode_shenzhen_l2_mid_left_v4.png` | shenzhen | l2_mid_left_v4 | v4（原图） | 1536×1024 / 1628.0KB | 是 | `shenzhen/l2_mid_left_v4.png`（在用） | v4 新增；深圳湾公园海滨栈道，`magenta`（含椰树 / 草坪） | `50f9fd7111` |


## 8. 2026-12-17 增量登记 · 深圳 v5 实拍原图（ZCode，`_raw/photo/` 2 张 JPG）

> 这两张不是生图产出，而是 Wikimedia Commons 上可免费使用的实拍照片（Owner 2026-12-17 指示：不要 AI 生图，用实拍原图加工）。授权均为 **CC BY-SA 4.0**，派生成品须署名并同授权。

| # | 原图文件名 | 归属城市 | 对应层级 | 版本 | 规格 (px / KB) | 是否已被采用 | 采用的成品 | 来源 / 作者 / 授权 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 80 | `photo/shenzhen_chunshun_commons_Nord794ub_CC-BY-SA-4.0.jpg` | shenzhen | l4_hero_v4 | 实拍（2019-07-04） | 5010×3444 / 3457.6KB | 是 | `shenzhen/l4_hero_v4.png`（在用） | [Commons File:China Resources Headquarters 2019.jpg](https://commons.wikimedia.org/wiki/File:China_Resources_Headquarters_2019.jpg) / Nord794ub / CC BY-SA 4.0 | `00190712ce` |
| 81 | `photo/shenzhen_bay_culture_plaza_commons_NAN_LIU_CC-BY-SA-4.0.jpg` | shenzhen | l2_mid_left_v5 | 实拍（2025 夜景） | 4032×3024 / 1822.4KB | 是 | `shenzhen/l2_mid_left_v5.png`（在用） | [Commons File:深圳湾文化广场.jpg](https://commons.wikimedia.org/wiki/File:%E6%B7%B1%E5%9C%B3%E6%B9%BE%E6%96%87%E5%8C%96%E5%B9%BF%E5%9C%BA.jpg) / NAN LIU / CC BY-SA 4.0 | `5dc9b7a681` |


## 9. 2026-12-18 增量登记 · 深圳 v6 实拍参考图（ZCode，`_raw/photo/` 2 张 JPG）

> 这两张是矢量抽象稿的**量形参考**：只从图里量轮廓与比例，成品不含照片像素。授权均为 **CC BY-SA 4.0**，本仓库按保守口径同样要求署名。

| # | 原图文件名 | 归属城市 | 对应层级 | 版本 | 规格 (px / KB) | 是否被采用 | 采用的成品 | 来源 / 作者 / 授权 | MD5(前10) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 82 | `photo/shenzhen_chunjian_commons_Charlie_fong_CC-BY-SA-4.0.jpg` | shenzhen | l3_mid_right_v4 | 实拍（2020-12-18，1920px 缩图） | 1920×1080 / 701.7KB | 是（量形参考） | `shenzhen/l3_mid_right_v4.png`（在用） | [Commons File:Shenzhen BaySports Center Exterior（east）.jpg](https://commons.wikimedia.org/wiki/File:Shenzhen_BaySports_Center_Exterior%EF%BC%88east%EF%BC%89.jpg) / Charlie fong / CC BY-SA 4.0 | `0f3fbbc856` |
| 83 | `photo/shenzhen_bay_culture_plaza_stones_commons_NAN_LIU_CC-BY-SA-4.0.jpg` | shenzhen | （仅参考） | 实拍（2025-10-04） | 4032×3024 / 2218.2KB | 否（仅核对台基结构：前景三块是石鸟雕塑而非建筑） | — | [Commons File:深圳湾文化广场 1.jpg](https://commons.wikimedia.org/wiki/File:%E6%B7%B1%E5%9C%B3%E6%B9%BE%E6%96%87%E5%8C%96%E5%B9%BF%E5%9C%BA_1.jpg) / NAN LIU / CC BY-SA 4.0 | `f52a158398` |
