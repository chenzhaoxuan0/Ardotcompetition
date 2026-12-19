# 任务：Ardot 画布合稿前置——设计 Token 变量集 + 导入 payload 规范

先读：docs/style-conversion-research.md（推荐管线的最后一环是 html_to_ardot 矢量导入 + 绑 Token）、docs/city-design-principles.md（15 城纸色与构图规范）、docs/research/city-landmarks.json（唯一数据源，含每城 palette 与 landmarks 景深分层）、docs/design-spec-v1.md（品牌与构图定稿）、docs/asset-production-guide.md（素材落盘规范）、docs/design-worker-playbook.md §0（12 个 MCP 工具形态）。

## 背景
15 城 70 张素材已就位并完成三城 v2 重构；长卷 HTML 原型 prototype/longscroll.html 已完工并被 owner 评审。下一步是把素材合稿进 Ardot 画布——但合稿前必须先有**一套可直接 apply_variables 落地的 Token 变量集**（颜色/间距/字号）与**图层级联规范**，否则 15 城放上画布会风格漂移（这正是去 AI 味规则 I 系列要防的）。

## 任务 1：设计 Token 变量集（可 apply_variables 直接落地）
产出 docs/design-tokens.json（机器可读）+ docs/design-tokens.md（说明）：
- 变量命名规范（对齐 Ardot 变量类型 COLOR/FLOAT/BOOLEAN/STRING，参考 fetch_variables/apply_variables 能力）
- **全局 Token**（跨 15 城共享）：纸张底色（宣纸）、纸层明度阶梯（远/中/主/前 4 档）、主文字与次文字色、线宽档、圆角档、层间距基准、动效时长档（入场/停留/退场）
- **每城专属 Token**：主纸色（取 city-landmarks.json 的 palette.primary）、点缀色（accent）、纸纹质感标识、该城明度档微调值——**必须保证相邻城市主色不撞车**（atlas 已做过 Δhue≥25° 校准，沿用其结论）
- 层级（z-index）与景深映射：l1_far / l2_mid_left / l3_mid_right / l4_hero / l5_fg / l6_fly 各自的 z 值、透明度、投影参数（纸厚感 1px 边 + 内部层叠阴影），与 motion-spec-v1.md 的 38.2% 黄金线构图对齐
- 明暗模式：本项目为固定宣纸底，是否需要 dark 变体给建议结论

## 任务 2：图层级联规范（供画布组装与 Web 原型共用）
产出 docs/layer-assembly-spec.md：
- 单城图层命名与 z 序、尺寸与锚点基准（390×844 视口）
- 15 城入场的图层 stagger 顺序与时序（与 motion-spec-v1 的 S=1.40H / 0.82S / 0.12S 重叠一致）
- html_to_ardot 矢量导入的**可导入性检查清单**（SVG 路径闭合、无外部引用、颜色已转 Token 名、尺寸与锚点对齐）
- 合稿自检清单（对齐 capture_layout 的 problemsOnly 检查项：重叠/裁剪/溢出/层序）

## 边界
只做规范与数据，不操作 Ardot 画布（客户端未开）；不生图；不改现有素材与原型代码；不改 PLAN.md 阶段定义。JSON 必须合法、字段统一、可被脚本直接消费（给出读取示例）。
完成后汇报：Token 变量总数与分类、层级规范要点、与现有素材/规格的一致性检查结论。
