# MCode+DeepSeek 第二轮：前置任务全打包（赛道未定，全部做赛道无关的准备）

你在 C:/Users/chenziyu/project/Ardotcompetition 项目内。先读 README.md、docs/ardot-mcp-guide.md、docs/award-style-notes.md、docs/bonus.md。zcode worker 在做样本评估与赛道推荐（docs/track-recommendation.md），勿重复。本轮把"赛道确定前能做的"全部做完：

## 任务 A：去AI味设计规则库 v1（最重要，直接成为 design.md 底稿）
产出 docs/rules-library.md：
- 可执行、可度量的设计规则：配色（禁止的默认紫蓝渐变、推荐的 Token 化调色板结构）、间距系统（4/8pt 网格）、字体搭配（中文字体栈、字号层级）、组件一致性规则、插画/图形风格指引、留白与对齐规则、微交互说明规范
- 分两组：UI 赛道要点、营销设计要点（海报/Keynote 的排版节奏与视觉焦点规则）
- 每条规则附"AI 默认会怎么错 → 我们怎么改"对照
- 参考 docs/award-style-notes.md 的 8 类 AI 味特征，规则要能一一化解它们

## 任务 B：设计 Worker SOP（改造闭环操作手册）
产出 docs/design-worker-playbook.md：
- 把 18 个 MCP 工具串成完整改造闭环：fetch_editor_state → fetch_file_info(查权限) → batch_read(图层盘点) → search_style_guide/build_style_guide(风格系统) → apply_variables(落 Token) → fetch_component_lib+batch_edit(组件化改造) → capture_screenshot(自查) → capture_layout(problemsOnly 抓溢出/重叠) → 迭代
- 每步写：调用要点、常见失败与恢复、验收标准
- 明确"禁止事项"（如不做整图替换、不做破坏性删除）

## 任务 C：社媒文案模板包
产出 docs/social-copy-drafts.md：小红书笔记草稿×2（改造前后对比钩子型 + 干货教程型）、抖音/视频号口播脚本大纲×1、发布节奏建议。设计截图位置用【占位符】，文案按"有审美的人改 AI 稿"人设写，带话题 #腾讯设计Ardot #救救我的AI味儿 #AI设计工具 与 @腾讯设计Ardot

## 任务 D：报名表文本预填
产出 docs/submit-drafts.md：设计说明模板两版（UI 赛道版/营销赛道版），含作品链接占位、思路阐述框架（问题→改造策略→结果）、契合评分点的表述

## 任务 E：本地 MCP 离线记录
新建 docs/local-mcp-test.md：记录"2026-12-14 23:1x 检测 127.0.0.1:50501 离线（客户端未启动）"，附 owner 启动客户端后的补测步骤（health → fetch_editor_state → batch_read）与 curl 命令

约束：只研究/写作，不做实际画布设计；不 git；不装依赖；成果随时落盘 docs/。
