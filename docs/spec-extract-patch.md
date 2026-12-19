# 任务：把 P0-2 上海修复提取为独立补丁（不 commit、不碰他人改动）

## 背景
主检出（3bde200）工作区里，P0-2 上海 l4/l5 竖向割裂修复（longscroll.html + index.html 的上海段层位 CSS）与**另一 agent 未提交的连帽小旅伴改动混在同一个 index.html 里**，无法安全单独提交；而另一条 chat 的分支 chenzhaoxuan0/rudderfish 有 163287a（含「单一数据源 zx-tokens.css + 上海层位修复」），其上海修复基于 v3 前的旧坐标、实测 18.5% 且灯柱穿下球体。

owner 正在主导合并（已自取广州塔 v3），本任务只做**安全提取**，不做合并决策。

## 任务
1. 从工作区 diff 中**只挑出 P0-2 相关的上海段层位改动**（longscroll.html 与 index.html 中 shanghai 的 l2/l3/l5 相关 CSS 行；不含连帽小旅伴、ws-hood-switch、ws-3d-hint、hooded-companion.js 等他人改动），产出独立补丁文件 `prototype/qa/p0-2-shanghai-seam.patch`（标准 git diff 格式，可用 git apply 应用）
2. 在补丁头部写注释说明：基线 commit（3bde200）、适用范围（两个原型文件）、改动行数、与 rudderfish 163287a 的差异（实测数值对比：本次 53.4px/15.9% vs 163287a 的 18.5% 且灯柱穿球 → 说明为何取本次）
3. 另写一份 `docs/decisions/2026-12-17-p0-2-patch-extraction.md`：说明当前三方状态（主检出工作区未提交 / rudderfish 分支 163287a / 建议 owner 合并顺序），以及合并时的注意事项（index.html 的连帽小旅伴改动归属另一 agent，不要被本次补丁覆盖或误提交）
4. **不要 git commit**、不要改动任何现有文件（只新增上述两个文件）、不要动 PNG 素材

完成后汇报：补丁包含的改动行数、两个原型文件各自的 diff 摘要、状态说明要点。
