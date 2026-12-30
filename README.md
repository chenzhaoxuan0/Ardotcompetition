# Ardot「救救我的AI味儿」改造大赛

> 腾讯设计 Ardot 比赛项目工作区

## 关于本仓库

本仓库是参加腾讯设计 Ardot「救救我的AI味儿」改造大赛期间，为参赛作品 **《折行 2026》· 年度旅行纸卷**（营销设计赛道 · MKT-2 年度旅行报告）生产设计所产出的源码仓库，包含设计规范、原型代码、素材生产脚本、提交物与协作过程文档。

- **Ardot 作品文件《折行 2026》**：https://ardot.tencent.com/file/760081516096276?node_id=0%3A1

## 本地查看原型

克隆/下载仓库后，直接用浏览器打开 [`prototype/index.html`](prototype/index.html) 即可查看可交互原型（纯本地 `file:///` 运行，无需构建、无需联网）。仓库仅收录原型运行实际引用的 **83 个素材**（`prototype/assets/cities/` 的 82 张城市图层 + `prototype/assets/branding/` 的 1 张标题图，约 31 MB）；原始素材 `_raw/`、旧版本图层、QA 拼图、`companion/` 3D 中间件与社媒成片等均不入库。

## 比赛概要

为官方提供的 8 个「带AI味儿」样本作品做**审美改造**：在保留原信息架构与功能的前提下，用人类审美判断消除 AI 生成痕迹，产出更高级、更有温度的设计稿。

## 当前锁定方向（2026-12-15 已拍板）

- **赛道**：营销设计赛道
- **样本**：**MKT-2 年度旅行报告**（ID `748329585824890`）
- **核心打法**：原稿**纯文字要点已授权只读回读**（2026-12-16 owner 拍板，作 Phase 2 参考要点，回读后生效；原稿**视觉/版式/配色仍严格隔离**），在此基础上做彻底品牌/产品级重构；制定《城市剪纸地标设计原则》并批量复制到全国主要城市（**城市池 15 城主线**，Top20 矩阵保留为规范页附注）；采用从上到下**连续长卷**形态，核心打造「剪纸地标从底/左右聚拢至黄金分割线叠放 → 翻至下城时上移退场、下城再聚拢」的标志性微观动效。**视觉方向与页面形态以 [docs/design-spec-v1.md](docs/design-spec-v1.md) 定稿正文为准。**
- **⚠️ 多 Agent 协作铁律（所有 Agent 必读）**：见 [AGENTS.md](AGENTS.md)（含「素材永不覆盖原则」与「代码专用 Git 存档规范」）
- **★ 最新 v2 升级与三城重构决策（2026-12-16）**：见 [docs/decisions/2026-12-16-v2-upgrade-spec.md](docs/decisions/2026-12-16-v2-upgrade-spec.md)（上海/深圳/广州重构指令 + 3D 手办工坊 v1 + 15 城专属小动画）
- **★ Owner 三项拍板与文档对齐（2026-12-16）**：见 [docs/decisions/2026-12-16-owner-three-decisions-doc-alignment.md](docs/decisions/2026-12-16-owner-three-decisions-doc-alignment.md)（视觉方向以 design-spec-v1 定稿正文为准 + 城市池 15 城口径统一 + R1 纯文字要点授权）
- **权威决策文档（所有 Agent 必读）**：见 [docs/direction-decision.md](docs/direction-decision.md)
- **项目总体计划（当前进度与分包）**：见 [PLAN.md](PLAN.md)
- **★ 第一阶段设计定稿与可交互原型（Phase 2 已交付）**：
  - 总体定稿：[docs/design-spec-v1.md](docs/design-spec-v1.md)（新品牌「折行 2026」+ 15 城自洽账本 + Ardot 5 页架构）
  - 城市剪纸原则：[docs/city-design-principles.md](docs/city-design-principles.md)
  - 连续长卷与微观动效规范：[docs/motion-spec-v1.md](docs/motion-spec-v1.md)
  - 四套自适应叙事故事板（Mode A/B/C/D）：[docs/narrative-storyboard-v1.md](docs/narrative-storyboard-v1.md)
  - 纸雕素材生产方法与 15 城台账（★ 其他 Agent 批量生产素材必读）：[docs/asset-production-guide.md](docs/asset-production-guide.md) + 自动抠图脚本 [scripts/cutout_pipeline.py](scripts/cutout_pipeline.py)
  - 可交互移动端原型：[prototype/index.html](prototype/index.html)（支持 4 套叙事版本一键切换、纸偶换装与 60fps 动效巡航）

## 基本信息

| 项目 | 内容 |
| --- | --- |
| 主办 | 腾讯设计 Ardot |
| 截止时间 | **2026-12-20 23:59** |
| 结果公示 | 2026-12-30 |
| 总奖金 | ¥42,000 + 10 万 AI 积分 |

## 赛道与奖金

| 赛道 | 一等奖 | 二等奖 |
| --- | --- | --- |
| UI 设计 | ¥10,000 | ¥5,000 |
| 营销设计 | ¥10,000 | ¥5,000 |

## 关键约束（务必遵守）

- **作品必须在 Ardot 平台内完成**，站外工具产出的设计稿不受理。
- **必须是图层拆分的完整设计稿**，整图（扁平化单图层）提交不受理。

## 参赛样本

见 [docs/samples.md](docs/samples.md)（UI 赛道 4 个 + 营销赛道 4 个，附查看详情页链接）。

## 加分项

见 [docs/bonus.md](docs/bonus.md)：① 提交 design.md / 设计 Skill（成品：[submission/design.md](submission/design.md) 与 `submission/paper-scroll-annual-report.zip`，见[交付记录](docs/decisions/2026-12-20-bonus01-design-skill-and-design-md.md)）；② 社媒传播数据加分。

## 相关链接

- 作品文件（Ardot）：[《折行 2026》](https://ardot.tencent.com/file/760081516096276?node_id=0%3A1)
- 活动页：https://activity.ardot.tencent.com/ai-flavor/
- 报名表单：https://doc.weixin.qq.com/forms/AJEAIQdfAAoAJsAbgY0AAgCNkcvrjSLSf
- 活动规则文档：https://doc.weixin.qq.com/doc/w3_AJsAbgY0AAgCNrEFHp7OhSN0CxshD

## MCP 接入说明

本项目已实测跑通 **Ardot 本地 MCP**（桌面客户端 v2.35.8，`http://127.0.0.1:50501/api/v1/mcp`，免授权、无限次），画布编辑主力走本地 MCP，详见 [docs/local-mcp-test.md](docs/local-mcp-test.md)、[docs/ardot-mcp-guide.md](docs/ardot-mcp-guide.md) 与 [docs/design-worker-playbook.md](docs/design-worker-playbook.md)。

## 目录结构

```
Ardotcompetition/
├── PLAN.md                        # ★ 项目总体计划（五阶段路线图 + 分包）
├── README.md                      # 本文件：比赛概要、锁定方向与约束
├── TODO.md                        # 待办清单与里程碑
├── scripts/
│   └── cutout_pipeline.py         # ★ 纸雕素材自动色度键抠图 + 去溢色 + 左右拆分 + QA 拼图脚本
├── prototype/
│   ├── index.html                 # ★ 可交互移动端连续长卷原型（纸偶工坊 + 3城真实纸雕 + 动效调试台）
│   └── assets/                    # 原型运行所需素材（cities/ 82 张城市图层 + branding/ 标题图，共 83 个）
├── docs/
│   ├── direction-decision.md      # ★ 权威决策书：赛道/样本/核心设计原则/动效构想/多Agent分工
│   ├── design-spec-v1.md          # ★ 总体设计定稿（折行 2026 + 15城账本 + Ardot 5页架构）
│   ├── city-design-principles.md  # ★ 城市剪纸地标设计原则 v1
│   ├── motion-spec-v1.md          # ★ 连续长卷与微观动效定稿规范 v1
│   ├── asset-production-guide.md  # ★ 城市多层纸雕素材生产指南 & 全15城批量生产 SOP
│   ├── research/                  # Phase 1 研究产物目录
│   ├── samples.md                 # 8 个参赛样本清单与链接
│   ├── bonus.md                   # 加分项说明
│   ├── design-worker-playbook.md  # MCP 执行 Worker SOP（v1.1）
│   ├── local-mcp-test.md          # 本地 MCP 实机连通验证记录
│   └── ...                        # 规则库、风格笔记、社媒与提交清单等
└── .mcp.json                      # Ardot MCP 配置
```
