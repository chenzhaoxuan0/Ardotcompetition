# 「年度旅行报告」选题核心研究计划

> owner 决策：营销赛道，样本=年度旅行报告（mkt-2）。
> **铁律**：设计方向未定前不做批量制作；研究前必读项目 docs；**严禁查看原稿**（docs/assets/samples/ 下任何样本设计图、样本详情页设计稿一律不看——避免被 AI 味原稿锚定，也是原创性要求）。

## 研究目标
为「年度旅行报告」的改造设计提供事实与结构基础。设计方向（视觉风格、叙事概念）由 owner 与 Gemini 讨论后另行确定，研究只供输入。

## 分工
| 研究 | 执行 | 产出 | 状态 |
|---|---|---|---|
| 城市池与地标视觉特征 | mcode+DeepSeek | research/cities-landmarks.md | ✅ 完成（R2/R3 素材） |
| 品类惯例与标杆案例拆解 | zcode+GLM-5.3 | research/genre-benchmarks.md | ✅ 完成 |
| 数据维度全集清单 | 从品类研究 §4 拆出 | research/data-dimensions.md | ✅ 完成 |
| R4 视觉风格谱系与动效参考 | mcode+DeepSeek | research/visual-motion-references.md | ✅ 完成 |
| R3 形式化（Atlas+JSON） | mcode+DeepSeek | research/city-landmarks-atlas.md + .json | 进行中 |
| R1 原稿纯文字要点提取 | mcode（需客户端重开） | research/sample-mkt2-content-brief.md | ⏳ 等客户端 |
| 陪伴形象（吉祥物/IP）与组合自定义系统 | agy+Gemini | research/mascot-avatar-research.md | ✅ 完成 |
| 地标参考图溯源（官方/无版权+正确性校验） | zcode+GLM-5.3 | docs/assets/references/ + research/landmark-image-manifest.md | ✅ 完成（15城65地标全覆盖：115张，hero 15/15，全部 Wikimedia Commons 免费许可+逐张视觉校验，✅95/⚠20） |
| 图→插画批量风格转换方法研究 | agy+Gemini | research/style-conversion-research.md | ✅ 完成（推荐：分型双轨混合剪纸管线） |
| 视觉风格方案选项 | 方向讨论后（owner+Gemini） | - | 未开始 |

## 明确不做
- 不做任何实际画布设计/批量图片
- 不看原稿（样本设计图）
- 不做需要 Ardot 画布的任何操作（MCP 只读检查除外）
