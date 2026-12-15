# 城市纸雕素材批量生产汇报（MCode · P2 五城）

- 生产时间：2026-12-16 约 00:26 – 00:34（P2 阶段，约 8 分钟）
- 范围：P2 轻量五城（wuhan / kunming / xiamen / harbin / sanya），按指南 §3.1 台账生产
- 结果：**17 张主 PNG + 4 张 --split-lr 拆分 PNG = 21 个文件**，五城全部满配（wuhan 4/4 含可选 l6、kunming 4/4 含 l6、xiamen 3/3 含左右拆分、harbin 3/3、sanya 3/3 含左右拆分）
- 全库累计：**15 城 70 张主素材**（QA 拼图 `prototype/assets/qa_contact_sheet.png` 已重建，含 70 张，目视检查通过）

## 1. 生图后端（同 P0+P1，owner 已过审锁定）

| 项 | 值 |
| --- | --- |
| 调用工具 | `mcp__image-gen-mcp__generate_image`（image-gen MCP） |
| 后端 / 接口 | backend = `images`（`POST /v1/images/generations`），中转 `https://apicn.apilio.ai` |
| 模型 | `gpt-image-2` |
| 关键参数 | `quality=high`、`output_format=png`、`n=1`、未设 seed；竖幅 L4 `1024x1536`；横幅 L1/L5/L6 `1536x1024` |
| Prompt 组装 | 指南 §2 Prompt DNA 两段锁死模板逐字复用（按台账 Chroma 列：green = #00FF00，magenta = #FF00FF）+ 主体段按 §3 台账 + city-landmarks.json 配色自拟 |

## 2. 逐张登记（图层 → 后端 + 模型 + 参数）

共同参数：image-gen MCP / `gpt-image-2` @ apilio.ai（`/v1/images/generations`），`quality=high`、`output_format=png`、`n=1`。CV 列 = 实际使用的 Chroma。

| # | 图层文件（prototype/assets/cities/） | 内容 | CV | 请求尺寸 | 成品尺寸 | 成品大小 | task_id | 备注（重试/后处理） |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | wuhan/l1_far.png | 蛇山龟山远影 | green | 1536x1024 | 900x309 | 272.3KB | 1177e83e…cfad1c3b6214 | `--bottom-anchor` + clean_green(216px) |
| 2 | wuhan/l4_hero.png | 黄鹤楼五层金顶飞檐 | green | 1024x1536 | 515x720 | 525.3KB | 6e636892…33fd8a48235b | clean_green(1156px) 清窗格小镂空残留 |
| 3 | wuhan/l5_fg.png | 武汉长江大桥双层钢梁与江波 | green | 1536x1024 | 900x357 | 445.0KB | 1aa290d1…b0eed564cd56 | `--bottom-anchor` + clean_green(664px) |
| 4 | wuhan/l6_fly.png | 樱花花瓣（可选 l6） | green | 1536x1024 | 720x436 | 203.7KB | 15af3399…5a3c54e7882b | clean_green(769px) |
| 5 | kunming/l1_far.png | 西山睡美人远影 | magenta | 1536x1024 | 900x272 | 263.1KB | b3b2e5d5…aa4e434e2d3e | `--bottom-anchor` |
| 6 | kunming/l4_hero.png | 云南石林层叠剑峰 | magenta | 1024x1536 | 509x720 | 429.0KB | 622fd52c…1e7e6f3e450d | — |
| 7 | kunming/l5_fg.png | 滇池碧波与金马碧鸡坊剪影 | magenta | 1536x1024 | 900x377 | 391.8KB | 52fda7d4…ee84c8153395 | `--bottom-anchor` |
| 8 | kunming/l6_fly.png | 红嘴鸥群（l6） | magenta | 1536x1024 | 720x421 | 116.4KB | 80fe65f2…a03875b86bec | clean_magenta(1474px) 清白羽边缘品红残留 |
| 9 | xiamen/l1_far.png | 鼓浪屿日光岩远礁 | green | 1536x1024 | 900x262 | 214.8KB | c326c6eb…fc9bbb593156 | `--bottom-anchor` + clean_green(48px) |
| 10 | xiamen/l4_hero.png | 鼓浪屿红砖八卦楼穹顶 | green | 1024x1536 | 493x720 | 464.3KB | 348ed252…59592c908db3 | clean_green(346px) 清栏杆小镂空残留 |
| 11 | xiamen/l5_fg.png | 环岛路海浪与双子塔剪影 | green | 1536x1024 | 900x442 | 373.9KB | f4c044ae…6ede61f1be3a | `--bottom-anchor --split-lr` + clean_green(98/15/84px on 主/左/右) |
| 12 | xiamen/l5_fg_left.png / l5_fg_right.png | 厦门 L5 左右拆分（对推入场用） | green | — | 900x442 | 376.0 / 377.4KB | 同上 | 由脚本自动拆分+羽化 |
| 13 | harbin/l1_far.png | 雪原远林 | green | 1536x1024 | 900x325 | 351.8KB | 66eb2840…a5eb7e19f3bb | 第 1 次上游 401「Invalid token」失败 → 同 prompt 重试成功；`--bottom-anchor` + clean_green(137px) |
| 14 | harbin/l4_hero.png | 圣·索菲亚大教堂绿红洋葱头穹顶 | **magenta**（按提醒） | 1024x1536 | 504x720 | 458.7KB | ffc91b7b…bc3bb6b994b9 | 绿铜洋葱顶完整保留（品红幕抠图，含绿像素 29010px 为穹顶本体，非残留） |
| 15 | harbin/l5_fg.png | 冰雪大世界冰雕城墙与雪丘 | green | 1536x1024 | 900x398 | 336.1KB | 75de3965…3d8b5cee1879 | `--bottom-anchor` + clean_green(182px) |
| 16 | sanya/l1_far.png | 南山与海平线 | magenta | 1536x1024 | 900x278 | 237.9KB | 1d3e027d…bac166170701 | 第 1 次 SSL EOF（内部 3 次尝试后返回失败）→ 重试成功；`--bottom-anchor` + clean_magenta(520px) |
| 17 | sanya/l4_hero.png | 南山海上观音纯白庄严剪纸像 | magenta | 1024x1536 | 340x720 | 247.1KB | aafadd01…2193f08341e3 | — |
| 18 | sanya/l5_fg.png | 亚龙湾三层翡翠海浪与椰林剪影 | magenta | 1536x1024 | 900x398 | 377.8KB | 90d290b3…deb93f017522 | `--bottom-anchor --split-lr` + clean_magenta(3191/1716/1493px on 主/左/右) 清椰叶间残留品红 |
| 19 | sanya/l5_fg_left.png / l5_fg_right.png | 三亚 L5 左右拆分（对推入场用） | magenta | — | 900x398 | 378.9 / 377.3KB | 同上 | 由脚本自动拆分+羽化 |

## 3. 失败与重试记录（P2 阶段）

| 顺序 | 任务 | 失败原因 | 处理 | 结果 |
| --- | --- | --- | --- | --- |
| 1 | harbin/l1_far 第 1 次 | `Upstream error 401: Invalid token`（上游中转瞬时 token 错误，4s 内失败） | 同 prompt 重试 1 次；同一分钟提交的 harbin/l4_hero、harbin/l5_fg 均正常完成 | 重试成功 |
| 2 | sanya/l1_far 第 1 次 | `Request failed after 3 attempts: [SSL: UNEXPECTED_EOF_WHILE_READING]` | 同 prompt 重试 1 次 | 重试成功 |

- P2 阶段共提交 19 次生图调用：17 成功 + 2 失败（1 次上游 401、1 次 SSL EOF），均一次重试成功，无重复烧额度；全程保持同时在途 ≤3 张，**未出现 HTTP 429 / 503**。
- 单张耗时：约 23–47s（均值 ~32s）。
- P2 无一张首抠超过 650KB（最大 wuhan/l4_hero 525.3KB），**未触发 max-dim 重抠**。
- 残留清理：沿用 `_raw/clean_green.py`（green 幕）与新增的 `_raw/clean_magenta.py`（magenta 幕，dom>20 且 alpha>0 置透明 + 边缘溢色钳制）处理管线 <25px 小镂空误恢复留下的 chroma 斑点（详见上表备注）。
- 自动审计（`_raw/audit_p2.py`）：21/21 文件存在、全部 ≤650KB、强色度残留（dom>60）全为 0。
- 观察：
  - sanya/l5_fg（亚龙湾椰林）右上椰树冠内有一小片模型画出的浅粉色花叶点缀（`RGB(255,180,184)`，不透明内容、非抠图残留，且不在品红幕判定阈值内），目视约 10–15px 量级，未返工；
  - sanya/l1_far 远景山顶自带观音像小剪影（与 l4_hero 呼应）、kunming/l1_far 西山睡美人卧像轮廓与模型理解一致；
  - xiamen/l1_far 岛上树丛为真实灰绿纸色，在绿幕下被完整保留、无绿边。

## 4. 剩余额度估计

- 无法通过 MCP 读取官方余额；现象估计：P2 阶段 8 分钟内 19 次调用（17 张落盘）、无 429/503、并发 3 稳定，与 P0+P1 合计本窗口共提交 62 次生图调用（56 张主素材落盘 + 4 张拆分 = 60 个 PNG），整体额度状态仍健康。
- 当前 00:34，距 04:30 收尾线还有近 4 小时；全部 15 城（含 P0/P1/P2）已满配，无剩余必做项。

## 5. 落盘与变更

- 新增 P2 成品：`prototype/assets/cities/{wuhan,kunming,xiamen,harbin,sanya}/`（17 张主 PNG + 4 张 `_left/_right` 拆分）
- 更新：`prototype/assets/qa_contact_sheet.png`（70 张全量 QA 拼图）
- 更新：`docs/asset-production-guide.md` §3.1 台账 —— P2 五城全部置为 ✅ 满配完工（harbin 行注明 l4_hero 用 magenta）
- 原始生图与脚本：`prototype/assets/_raw/`（新增 17 张 raw PNG、`clean_magenta.py`、`audit_p2.py`）
- 未触碰：`docs/assets/samples/`、Ardot 画布、`PLAN.md`
