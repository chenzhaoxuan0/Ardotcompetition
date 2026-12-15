# 研究任务：R3 形式化——城市地标档案 Atlas + 机器可读 JSON（接续你的 R4）

先读 PLAN.md 的 R3 任务定义（七维度 schema）与你自己的 docs/research/cities-landmarks.md。本任务把已有研究形式化为 PLAN 要求的两个产物，并补齐缺失维度。

## 产物 1：docs/research/city-landmarks-atlas.md（人类可读详版）
Top15 档（10 深度主线 + 5 轻量收束）每城一节，七维度齐全：
1. 城市基础锚点：中文名、英文名/拼音、机场三字码、经纬度、城市气质一句话（禁 AI 营销腔：不准出现「赋能/奔赴山海/每一程都是热爱/不负韶华」）
2. 重量级地标组合（3–5 个/城，从 cities-landmarks.md 精选）：按景深分层标注——主视觉高点/C位（1）、中景核心（1–2）、前景基底（1–2）；每个地标写清几何轮廓特征、最经典观察视角、矢量简化要点
3. 城市专属色彩与材质：主色 1 + 点缀色 1（附 Hex 建议）+ 纸张/媒介质感灵感；相邻城市色系不撞车
4. 年度旅行特色故事钩子：具体、有生活颗粒度的细节指标（美食/步数/夜间停留/海拔跨越/跨江次数/日出日落等），杜绝空洞 AI 腔
5. 构图与动效微差异：本城聚拢/落位如何「守统一原则但有自己性格」（参考 visual-motion-references.md 的参数表）
6. 防撞车核查：与其他城市地标组合的雷同检查结论
7. 衍生创意火花（Open Design Sparks）：可能反向启发产品形象/IP 符号/动效机制的灵感点

## 产物 2：docs/research/city-landmarks.json（机器可读）
字段统一、JSON 合法，供后续批量脚本、Ardot MCP 组装与 Web 动效原型直接读取。建议结构：
{ "schemaVersion": 1, "cities": [ { "id","nameZh","nameEn","iata","latlng","persona","palette":{"primary","accent","paperTexture"},"landmarks":[{"name","tier":"hero|midground|foreground","silhouette":{"shapeFeatures","classicView","vectorSimplificationNotes"},"storyHook","motionTrait"}],"collisionCheck","sparks" } ] }
缺的字段（如机场码、坐标）用检索补齐；确实无法核实的标注 "unverified"。

## 边界
严禁看原稿（docs/assets/samples/）；只研究不做画布；轻量收束 5 城七维度可精简（维度 2 地标 2–3 个即可）。
完成后汇报：完成城数、JSON 校验结果、哪些字段是 unverified。
