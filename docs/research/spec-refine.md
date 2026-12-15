# 任务：Phase 1 成果可信度加固（趁 05:00 前 MCode 窗口余量）

背景：Phase 1 研究文档已齐（cities-landmarks.md / genre-benchmarks.md / data-dimensions.md / visual-motion-references.md / city-landmarks-atlas.md + json），owner 尚未评审、Phase 2 未解锁。本任务是 Phase 1 内部的可信度加固，**严禁开做设计、严禁看原稿、严禁修改 PLAN.md 的阶段定义**。

## 任务 1：城市游客量数字溯源抽核
cities-landmarks.md 自述「各市 2025 游客量为二次汇编未逐一核对原始公报」。请抽核至少 5 个城市（覆盖一线+新一线+特色城各若干）：用 web-search/web-reader 找官方来源（该市文旅局 2025 年度数据/统计公报/政府工作报告），对比文中数字，不一致则修正并注明来源与口径（接待游客量 vs 旅游人次口径差异常见）。

## 任务 2：genre-benchmarks §8 待核项补核
三个待核：飞猪 2021–2024 是否有个人年报、马蜂窝 2020 以后是否有、抖音 2024 是否没有个人年报。逐一检索求证，把 §8 的「待核」改为有来源的结论或维持存疑（注明检索过程）。

## 任务 3：atlas 故事钩子升级
atlas 的 storyHooks 目前是示例性指标模板。用 genre-benchmarks §4.2（数据维度全集）与 §5.1（叙事十法）把 Top15 城的 storyHooks 升级：每城 2–3 个具体、有生活颗粒度、可量化的钩子候选（禁 AI 营销腔词汇），同步更新 city-landmarks.json 对应字段（保持 JSON 合法）。

## 产出
- 修改处以「增补/修正」形式落在对应文件（不推翻原文）
- 新建 docs/research/verification-log.md 记录本轮抽核与修正明细（含来源链接）
完成后简短汇报：修正了几处、哪几处数字与原文不一致、§8 三项结论。
