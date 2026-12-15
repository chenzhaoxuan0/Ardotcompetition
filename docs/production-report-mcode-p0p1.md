# 城市纸雕素材批量生产汇报（MCode · P0 + P1）

- 生产时间：2026-12-16 00:04 – 00:25（约 21 分钟）
- 范围：P0 补齐 4 张 + P1 七城 35 张 = **39 张新素材**，均已落盘到 `prototype/assets/cities/<city>/<layer>.png`
- 结果：P0 北京、重庆与 P1 上海/成都/西安/广州/南京/长沙/深圳 **9 城全部满配**（连同样板杭州共 10 城、53 张素材）
- QA 拼图已重生成：`prototype/assets/qa_contact_sheet.png`（53 张，暖宣纸底，目视全部通过）

## 1. 生图后端（owner 已过审锁定）

| 项 | 值 |
| --- | --- |
| 调用工具 | `mcp__image-gen-mcp__generate_image`（image-gen MCP，任务式异步返回 task_id） |
| 后端 / 接口 | backend = `images`（OpenAI 兼容 `POST /v1/images/generations`），中转 `https://apicn.apilio.ai` |
| 模型 | `gpt-image-2` |
| 关键参数 | `quality=high`，`output_format=png`，`n=1`，`seed` 未设置；竖幅（L2/L3/L4）`size=1024x1536`，横幅（L1/L5）`size=1536x1024`（接口可选尺寸中唯一横版，3:2，经 `--bottom-anchor` 裁切后成 900px 宽横幅） |
| Prompt 组装 | P0 四张逐字复制指南 §4；P1 按指南 §2 Prompt DNA（【CRAFT STYLE LOCK】+ 对应【BACKGROUND CUTOUT LOCK】逐字原样复用）+ §3 台账 Chroma 列与构图铁律自拟主体段 |
| 未使用 | 未调用 mmx CLI，未更换任何其它模型（已在指南 §6 补后端说明一行） |

## 2. 完成清单与逐张登记（图层 → 后端 + 模型 + 参数）

所有行共同参数：后端 = image-gen MCP / gpt-image-2 @ apilio.ai（`/v1/images/generations`），`quality=high`、`output_format=png`、`n=1`。CV 列 = Chroma（green = #00FF00，magenta = #FF00FF）。生图任务 ID 为 MCP 返回的 task_id 末段。

| # | 图层文件（prototype/assets/cities/） | 内容 | CV | 请求尺寸 | 成品尺寸 | 成品大小 | task_id | 备注（重试/后处理） |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | beijing/l2_mid_left.png | 故宫角楼（P0 §4-1 原样） | green | 1024x1536 | 642x720 | 634.0KB | f79a4ef0…7a29deb | 第 1 次 SSL EOF 失败，同 prompt 重试 1 次成功 |
| 2 | beijing/l3_mid_right.png | 天安门纯建筑（P0 §4-2 原样） | green | 1024x1536 | 720x367 | 319.8KB | 8f60b20a…7f5ddd | — |
| 3 | chongqing/l2_mid_left.png | 李子坝轻轨穿楼（P0 §4-3 原样） | green | 1024x1536 | 569x700 | 627.0KB | 822519b6…c6501b | 首抠 662KB 超限 → `--max-dim 700` 重抠 |
| 4 | chongqing/l3_mid_right.png | 朝天门来福士（P0 §4-4 原样） | green | 1024x1536 | 564x720 | 519.3KB | f27aae21…bcf5cfe6 | — |
| 5 | shanghai/l1_far.png | 浦江远岸 | green | 1536x1024 | 900x372 | 254.1KB | 0a315d66…7eca1f0590 | `--bottom-anchor` |
| 6 | shanghai/l2_mid_left.png | 外滩万国建筑群立面 | green | 1024x1536 | 720x518 | 363.5KB | 8f70d653…e2186f9b8195 | — |
| 7 | shanghai/l3_mid_right.png | 陆家嘴三件套 | green | 1024x1536 | 432x720 | 331.6KB | d00fb31a…0a4eb076dd96 | — |
| 8 | shanghai/l4_hero.png | 东方明珠 | green | 1024x1536 | 244x720 | 116.0KB | b55f3884…6a8dc0898a68 | 第 1 次 SSL EOF 失败，重试 1 次成功 |
| 9 | shanghai/l5_fg.png | 外滩石堤与黄浦江波 | green | 1536x1024 | 900x322 | 345.4KB | 0425e2b8…03b8ab74b090 | `--bottom-anchor`；clean_green + clean_fringe 去小镂空残留绿像素 |
| 10 | chengdu/l1_far.png | 川西远山薄雾 | magenta | 1536x1024 | 900x274 | 265.3KB | 323d8555…ae0fb68464a2 | `--bottom-anchor` |
| 11 | chengdu/l2_mid_left.png | 宽窄巷子川西门头 | magenta | 1024x1536 | 640x650 | 634.0KB | 8f164de9…c78270effea8 | 首抠 778KB 超限 → `--max-dim 650` 重抠 |
| 12 | chengdu/l3_mid_right.png | 安顺廊桥 | magenta | 1024x1536 | 720x427 | 437.1KB | 3c2a754f…378b765082a7 | — |
| 13 | chengdu/l4_hero.png | 竹影红墙与剪纸大熊猫 | magenta | 1024x1536 | 498x720 | 573.2KB | 4355d806…e8c45cc41e06 | — |
| 14 | chengdu/l5_fg.png | 武侯祠红墙与竹叶基底 | magenta | 1536x1024 | 900x353 | 470.6KB | bdd60713…8e45166020bd | `--bottom-anchor` |
| 15 | xian/l1_far.png | 秦岭远山 | green | 1536x1024 | 900x281 | 304.8KB | 06d15c63…9e6a16da2d | `--bottom-anchor` |
| 16 | xian/l2_mid_left.png | 西安钟楼 | green | 1024x1536 | 643x720 | 571.0KB | a056f5af…7b04caa0b7f9 | — |
| 17 | xian/l3_mid_right.png | 大唐不夜城飞檐灯廊 | green | 1024x1536 | 720x491 | 425.4KB | 16e7bd77…b39be22e942b | — |
| 18 | xian/l4_hero.png | 大雁塔七层方塔 | green | 1024x1536 | 434x720 | 283.9KB | 62739285…d361ab0d0ac6 | — |
| 19 | xian/l5_fg.png | 永宁门明城墙青砖垛口 | green | 1536x1024 | 900x307 | 415.7KB | c3bd6200…bdff24211135 | `--bottom-anchor` |
| 20 | guangzhou/l1_far.png | 白云山远影 | green | 1536x1024 | 900x281 | 249.8KB | bf5f1ce0…127f63685e6c | `--bottom-anchor` |
| 21 | guangzhou/l2_mid_left.png | 陈家祠岭南灰塑镬耳墙 | green | 1024x1536 | 670x490 | 592.8KB | 2686d1b1…e3775838ae52 | 第 1 次 SSL EOF 失败，重试成功；首抠 680KB 超限 → `--max-dim 670` 重抠 |
| 22 | guangzhou/l3_mid_right.png | 镇海楼红楼 | green | 1024x1536 | 528x720 | 450.6KB | 0e2d35c0…df6d95aa522d | 第 1 次 SSL EOF 失败，重试成功 |
| 23 | guangzhou/l4_hero.png | 广州塔小蛮腰网格镂空 | green | 1024x1536 | 223x720 | 129.3KB | fd2e285e…64ad913cdcfd | 耗时 91s；格构镂空为真透明 |
| 24 | guangzhou/l5_fg.png | 珠江水波与五羊剪影 | green | 1536x1024 | 900x438 | 314.2KB | afb4c984…8a3256f01f55 | `--bottom-anchor` |
| 25 | nanjing/l1_far.png | 紫金山苍翠远岭 | magenta | 1536x1024 | 900x278 | 352.7KB | bef70e31…1f2bcbfc3222 | `--bottom-anchor` |
| 26 | nanjing/l2_mid_left.png | 鸡鸣寺药师佛塔 | magenta | 1024x1536 | 496x720 | 355.0KB | 8169ada5…aefced07c817 | — |
| 27 | nanjing/l3_mid_right.png | 南京长江大桥双桥头堡 | magenta | 1024x1536 | 720x257 | 182.3KB | aef1d119…ee9422a78767 | — |
| 28 | nanjing/l4_hero.png | 中山陵蓝瓦祭堂与长石阶 | magenta | 1024x1536 | 680x656 | 631.1KB | f3452182…046c31395525 | 首抠 705KB 超限 → `--max-dim 680` 重抠 |
| 29 | nanjing/l5_fg.png | 秦淮河画舫与明城墙 | magenta | 1536x1024 | 900x302 | 385.0KB | 02178ca7…0fb8b466191a | `--bottom-anchor` |
| 30 | changsha/l1_far.png | 岳麓山秋枫远岭 | green | 1536x1024 | 900x250 | 312.8KB | d264b14d…5237844d8270 | `--bottom-anchor` + clean_green(183px) |
| 31 | changsha/l2_mid_left.png | 爱晚亭重檐八角亭 | green | 1024x1536 | 639x660 | 613.1KB | 1f57a701…1b4bd9204b7e | 首抠 725KB 超限 → `--max-dim 660`；clean_green(2285px) 清栅格小镂空残留绿 |
| 32 | changsha/l3_mid_right.png | 杜甫江阁 | green | 1024x1536 | 700x683 | 619.0KB | 22c86b31…9e4da01e23d2 | 首抠 651KB → `--max-dim 700`；clean_green(1205px) |
| 33 | changsha/l4_hero.png | 天心阁古城楼飞檐 | green | 1024x1536 | 600x680 | 615.5KB | bb9decdf…90000c342f22 | 首抠 687KB → `--max-dim 680` |
| 34 | changsha/l5_fg.png | 湘江夜波与橘子洲岸 | green | 1536x1024 | 900x313 | 412.7KB | 31b7f7c8…a6d5c6549807 | `--bottom-anchor` + clean_green(482px) |
| 35 | shenzhen/l1_far.png | 大南山与海湾远影 | green | 1536x1024 | 900x272 | 235.9KB | ce65aa29…586b42dab09a | `--bottom-anchor` + clean_green(46px) |
| 36 | shenzhen/l2_mid_left.png | 地王大厦双尖塔 | green | 1024x1536 | 211x720 | 160.7KB | e465f631…eaf73ff3859b | clean_green(85px) |
| 37 | shenzhen/l3_mid_right.png | 华润春笋子弹头塔 | green | 1024x1536 | 281x720 | 194.8KB | 5c5b8233…48f489658e49 | clean_green(69px) |
| 38 | shenzhen/l4_hero.png | 平安金融中心竖向折纸摩天塔 | green | 1024x1536 | 226x720 | 118.7KB | 1b6062ac…0c1264f344ad | clean_green(235px) |
| 39 | shenzhen/l5_fg.png | 深圳湾海面与春茧白弧 | green | 1536x1024 | 900x320 | 330.5KB | c3b996b5…ac30aa5227e2 | `--bottom-anchor` + clean_green(103px) |

## 3. 失败与重试记录

| 时间顺序 | 任务 | 失败原因 | 处理 | 结果 |
| --- | --- | --- | --- | --- |
| 1 | beijing/l2_mid_left 第 1 次 | `[SSL: UNEXPECTED_EOF_WHILE_READING]`（约 35s 后连接中断） | 立即同 prompt 重试 1 次 | 成功 |
| 2 | shanghai/l4_hero 第 1 次 | 同上 SSL EOF（约 45s） | 同 prompt 重试 1 次 | 成功 |
| 3 | guangzhou/l2_mid_left 第 1 次 | 同上 SSL EOF（约 31s） | 同 prompt 重试 1 次 | 成功 |
| 4 | guangzhou/l3_mid_right 第 1 次 | 同上 SSL EOF（约 22s） | 同 prompt 重试 1 次 | 成功 |

- 合计提交 43 次生图调用：39 成功 + 4 次 SSL EOF（均为中转连接层瞬时断连，非 429/503，未重试超过 1 次，无重复烧额度）。
- 全程 **未出现 HTTP 429 / 503**，未触发限流暂停；保持同时在途 ≤3 张。
- 单张耗时：多数 24–54s；少数长尾（shanghai/l1 115.6s、guangzhou/l4 91.0s、xian/l5 58.2s、shenzhen/l5 54.0s）。
- 质检/后处理返工（非生图重试）：
  1. 7 张首抠 PNG 超过 650KB 上限 → 用 `cutout_pipeline.py --max-dim` 重抠压缩（chongqing/l2、chengdu/l2、nanjing/l4、guangzhou/l2、changsha/l4、changsha/l2、changsha/l3），全部压到 592.8–634.0KB。
  2. 管线 `chroma_cutout` 会把 **<25px 的孤立背景连通域恢复为不透明**（本意是去噪点），导致精细镂空（栏杆/格栅/窗花）内残留小块纯色度绿 → 对 8 张 green 素材用 `_raw/clean_green.py`（dom>20 且 alpha>0 置透明 + 溢色钳制）清理：shanghai/l5、changsha/l1/l2/l3/l5、shenzhen/l1–l5；shanghai/l5 另用 `clean_fringe.py` 清半透明偏绿毛边。
  3. 最终自动审计（`_raw/audit.py`）：39/39 文件存在、最大 634.0KB ≤ 650KB、透明通道正常；强色度残留（dom>60）除 chengdu/l3 有 44px（放大 1x–4x 目视不可见、量级接近已过审样板 hangzhou/l2 的 6px@dom>60、hangzhou/l2 有 439px@dom>30 基线）外均为 0–7px。
- 内容观察（供 owner 知悉，不影响验收）：
  - changsha/l5_fg（湘江夜波与橘子洲岸）模型自发补入了橘子洲「青年毛泽东艺术雕塑」头像剪影与一座阁楼剪影（均属长沙 JSON 地标），如原型合成时不想让雕塑出现在前景层，可单独重生该张。
  - guangzhou/l1_far 山脊最高点带一枚极小塔尖轮廓（远景层小尺寸，无碍）；nanjing/l1_far 山坡带一座极小塔剪影。
  - chengdu/l5_fg 为红墙 + 竹叶 + 绿篱，竹叶/绿篱真实绿色在品红幕下完整保留，无品红边。

## 4. 剩余额度估计

- image-gen MCP 未暴露余额/配额查询接口，无法读到精确剩余额度；以下为基于现象的估计：
  - 本窗口 21 分钟共发起 43 次 `gpt-image-2 / quality=high / 1024x1536 或 1536x1024` 调用（39 张落盘），全程无 429/503，3 并发稳定，平均约 1.9 次/分钟；
  - 指南提到的「5 小时配额」在本次使用中未见衰减或限速迹象，且当前时间 00:25、窗口至 05:00 仍有约 4.5 小时；
  - 结论：额度状态健康（未触发限流），完成 P2 五城（wuhan/kunming/xiamen/harbin/sanya，各 3 层 + 可选 l6 ≈ 15–20 张）在当前速率下预计需 10–15 分钟；但任务范围仅要求 P0 + P1，本次未擅自扩展 P2。

## 5. 落盘位置与变更文件

- 新增成品 39 张：`prototype/assets/cities/{beijing,chongqing,shanghai,chengdu,xian,guangzhou,nanjing,changsha,shenzhen}/`（杭州样板未动）
- 更新：`prototype/assets/qa_contact_sheet.png`（53 张全量 QA 拼图）
- 更新：`docs/asset-production-guide.md` —— §3.1 台账 9 城置为 ✅ 满配完工；§6 增加「0. 生图后端 = image-gen MCP（gpt-image-2 @ apilio.ai 中转，quality=high），2026-12-16 owner 过审锁定」
- 原始生图与流程脚本（可留作溯源，不属于成品）：`prototype/assets/_raw/`（39 张 raw PNG、`clean_green.py`/`clean_fringe.py`/`preview.py`/`audit.py` 等）
- 未触碰：`docs/assets/samples/`、Ardot 画布、`PLAN.md`
