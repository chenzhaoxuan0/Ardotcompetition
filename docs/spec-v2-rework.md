# 任务：三城 v2 素材重构（上海/深圳/广州）+ 热切换接入（MCode 双倍窗 12:00–14:00）

先读（两份权威）：
1. docs/decisions/2026-12-16-v2-upgrade-spec.md——**owner 评审拍板的 v2 重构指令**（三城问题诊断 + 逐城新增文件清单与构图方向，逐字遵守）
2. docs/asset-production-guide.md——生产 SOP（Prompt DNA 锁死模板、选色表、cutout_pipeline.py、限流铁律）

补充数据源：docs/assets/references/ 已有 15 城参考照片（landmark-image-manifest.md 有清单）——广州塔小蛮腰、深圳平安金融中心、上海陆家嘴的真实造型以参考图+atlas 描述为准。

## 任务 1：v2 素材生成（约 9–10 张，全部**新增**文件，严禁覆盖旧 PNG）
按 v2-upgrade-spec.md 决策一的清单逐张生产：
- shanghai：l1_far_v2（纯净雾蓝天际线，**严禁出现东方明珠/三件套轮廓**）、l2_mid_left_v2（外滩建筑群横带）、l3_mid_right_v2（陆家嘴三件套聚拢交错群组）
- shenzhen：l4_hero_v2（平安金融中心+伴生楼群一体纸雕簇）、l2_mid_left_v2（市民中心大鹏展翅横量体）、l3_mid_right_v2（春笋压低 62% 贴靠主峰）、l5_fg_v2（可选：深圳湾大桥斜拉弧）
- guangzhou：l4_hero_v2（**广州塔小蛮腰——银白/象牙白/珍珠灰钢格栅，绝对不是红色！**双曲面收腰+顶部天线桅杆）、l2_mid_left_v2 + l3_mid_right_v2（岭南骑楼/镇海楼/猎德大桥四层纵深）
- 每张走完整 SOP：Prompt DNA（CRAFT STYLE LOCK + 对应 Chroma Lock）→ 生图 → cutout_pipeline.py 抠图 → QA 零毛边 → 落盘为 *_v2.png
- 广州塔生图前先看 docs/assets/references/guangzhou/ 的参考图校准造型

## 任务 2：QA + 登记 + 热切换
- QA：cutout 后逐张目检零毛边/溢色；对照 v2-upgrade-spec 的构图方向自检（上海无重影、深圳无三根棍、广州塔颜色对）
- 在 v2-upgrade-spec.md 文件底部登记完成状态（哪张完成/哪张待重试）
- 更新 prototype/cities-data.js：三城的资源路径指向 _v2 文件（代码侧热切换，旧 PNG 保留）

## 限流与时间
双倍窗 12:00–14:00（额度双倍），14:00 后窗口仍可用但恢复单倍——优先把三城 hero 层做完，中景层量力而行、做不完列清单交接。每批 2–3 张并发。
完成后汇报：完成清单、QA 结果、cities-data.js 是否已切换。
