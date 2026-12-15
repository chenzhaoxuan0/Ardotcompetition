# MCode+DeepSeek 研究任务（与 zcode 研究任务互补，勿重复）

你在 C:/Users/chenziyu/project/Ardotcompetition 项目内工作。先读 README.md、docs/samples.md、docs/bonus.md 了解比赛背景（腾讯设计 Ardot「救救我的AI味儿」改造大赛，截止 12-20）。另一个 zcode worker 正在做：样本详情页评估、活动规则调研、社媒竞品扫描、赛道推荐报告——**这些你不要做**。

你的任务（按优先级，时间约 1 小时，做到哪写到哪，随时把成果落盘）：

## 任务 1：Ardot MCP 接入调研（最高优先级）
- 上网调研腾讯设计 Ardot 的 MCP：提供哪些工具（能否创建/编辑画布图层、读取设计稿）、鉴权方式（token 从哪获取）、如何被第三方 agent 调用
- 线索：端点 https://ardot.tencent.com/mcp（401 未授权态）；活动页说支持"通过其他 Agent 调用 Ardot MCP"；查 ardot.tencent.com 帮助中心/官方文档/公众号教程
- 产出 docs/ardot-mcp-guide.md：MCP 工具清单、鉴权配置步骤（owner 按 step 填 token 即可用）、agent 驱动画布的示例调用、风险与限制

## 任务 2：同类比赛获奖风格研究
- 调研腾讯设计类赛事、AI 设计大赛的历史获奖作品风格（评委偏好：去 AI 味的具体手法、排版/配色/插画倾向）
- 产出 docs/award-style-notes.md：评委偏好清单 + 我们应避开/采用的风格要点

## 任务 3：报名与社媒运营草案
- 读报名表单已知信息，列出报名需准备的材料清单（docs/submit-checklist.md）
- 社媒运营计划草案（docs/social-plan.md）：BONUS 02 加分最大化——平台选择（小红书/视频号/抖音）、话题标签、发布节奏、内容形式建议

约束：只研究不设计；不 git 操作；不装依赖；成果随时写入 docs/ 对应文件。
