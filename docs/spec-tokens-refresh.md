# 任务：刷新 design-tokens.json 与 layer-assembly-spec.md 到 v4+P0-2（ZCode 执行档）

## 背景（参赛材料预检 P0-1 的第 ③ 项）
预检发现：`docs/design-tokens.json` 与 `docs/layer-assembly-spec.md` **停在 v2（76 张素材）**，而原型实际已到 v4+P0-2（82 张在用 PNG，含三城 v2 构图返工、上海 P0-2 割裂修复）。若照现在的规范去 Ardot 建稿，会把 owner 已推翻的旧构图搬进画布。

## 任务
1. **确定当前真实素材基线**：以 prototype/cities-data.js + prototype/ 实际引用为准，得出「在用 PNG」权威清单（每城每层的实际文件路径、含 v2/v3/v5 版本、含拆分件），核对磁盘存在性。
2. **刷新 docs/design-tokens.json**：
   - 变量集对齐当前素材与 v4+P0-2（例如上海 l5 前景尺寸变化可能导致 z 值/锚点变化——上海 l5 top 382/height 170、l2 -70/345/300x143、l3 170/312/225x150 z-index 21，需写入层位表）
   - 保持 schema 不变、字段统一、JSON 合法；变量总数与层级映射要能自洽
   - 如 scripts/generate_design_tokens.py 可重生成，改脚本而不是手改 JSON
3. **刷新 docs/layer-assembly-spec.md**：L0–L7 层位表、锚框、z 序、投影参数、html_to_ardot 可导入性清单、合稿自检清单全部对齐当前在用素材；明确标注「基线 = v4+P0-2（日期 + commit）」
4. **一致性交叉核对**：与 docs/research/city-landmarks.json（palette/地标）、docs/design-spec-v1.md §2.1（15 城顺序与数据明细）、docs/motion-spec-v1.md（黄金线/时长参数）三份对齐，任何冲突**如实列出并给出建议，不要私自改另三份**
5. 产出变更记录 docs/decisions/2026-12-17-tokens-v4-refresh.md

## 边界
不改素材、不改 prototype 代码、不碰 Ardot 画布、不改 PLAN.md；不擅自决定 15 城顺序（owner 未拍板的部分按现状标注「待 owner 拍板」）。
完成后汇报：刷新的变量数/条目数、发现的冲突清单、与 v2 的主要差异。
