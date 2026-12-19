# 任务：主检出提交整理（commit hygiene）——不改任何内容，只做提交

## 背景
C:/Users/chenziyu/project/Ardotcompetition 主检出当前有约 30 个未提交/未跟踪文件，混合了多个 agent 的成果：
- design.md / submit-drafts.md / social-copy-drafts.md（agy-neon 重写的提交文本）
- design-tokens.json / design-tokens.md / layer-assembly-spec.md / generate_design_tokens.py（v4+P0-2 规范刷新）
- motion-spec-v1.md（z 链注释修正）、cities-data.js（昆明/哈尔滨色值对齐）、longscroll.html（过时注释 70→82）
- prototype/qa/p0-2-shanghai-seam.patch（上海层位补丁）+ docs/decisions/2026-12-17-p0-2-patch-extraction.md
- prototype/social/*（60fps 视频与组图）+ scripts/record_longscroll_video.py 等 3 个脚本
- docs/research/spec-*.md（任务书）、docs/reviews/（预检与冒烟报告）
- 另一 agent 的连帽小旅伴相关：prototype/hooded-companion.js、scripts/export_hooded_companion.py、docs/decisions/2026-12-16-hooded-companion-hair.md、以及 docs/decisions/2026-12-16-figurine-*.md

**距 12-20 23:59 只剩约 19 小时**，这些未落盘的成果有丢失风险。

## 任务（只做提交，绝不修改文件内容）
1. 先 `git status` 与 `git diff --stat` 摸清全貌，注意区分「本次要提交」与「属于其他 agent、尚未定稿」
2. 按域分组提交（建议分组）：
   - docs(submission): design.md / submit-drafts.md / social-copy-drafts.md + docs/reviews/submission-readiness.md
   - docs(tokens): design-tokens.json / design-tokens.md / layer-assembly-spec.md / scripts/generate_design_tokens.py + docs/decisions/2026-12-17-tokens-v4-refresh.md
   - fix(shanghai): prototype/qa/p0-2-shanghai-seam.patch + docs/decisions/2026-12-17-p0-2-*.md
   - feat(social): prototype/social/* + scripts/record_longscroll_video.py / capture_social_stills.py / build_social_grids.py + docs/decisions/2026-12-17-bonus02-social-media-assets.md
   - docs(research): docs/research/spec-*.md + social-scan-1216.md 等研究产物
   - fix(tokens-note): motion-spec-v1.md / cities-data.js / longscroll.html 的小修正（说明：色值对齐 landmarks、z 链注释、注释数量）
   - **连帽小旅伴相关的一组单独提交**，标注为「另一 agent 的成果，原样收录，未做审阅」——不要与上面混合，也不要修改其内容
3. 提交信息用中文写清「改了什么、为什么、验收方式」，格式参考仓库既有历史（`git log --oneline -10` 看一下风格）
4. **绝对不要**：修改任何文件内容、git push、git reset/clean、动 prototype/ 下的素材 PNG、动 PLAN.md 的阶段定义
5. 提交后 `git log --oneline -8` + `git status` 确认工作区干净（未纳入本次的剩余项要列出来）

## 边界
不改内容、不 push、不碰素材、不碰 Ardot 画布、不改阶段定义。若发现某组改动明显不完整或有冲突，单独提交并在汇报里说明，不要自己修。
完成后汇报：分了哪些 commit、每个一句话、剩余未提交项及原因。
