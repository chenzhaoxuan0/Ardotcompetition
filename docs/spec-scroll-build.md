# 任务：15 城连续长卷 HTML 原型搭建（接续你的素材生产，MCode W2 窗口至 05:00）

先读（权威规范，全部已定稿）：docs/motion-spec-v1.md（动效定稿）、docs/narrative-storyboard-v1.md（四套自适应叙事 Mode A/B/C/D）、docs/research/visual-motion-references.md（GSAP ScrollTrigger+Lenis 实现路径与参数表）、docs/design-spec-v1.md（「折行·ZHEXING」品牌与 38.2% 黄金分割构图）、docs/city-design-principles.md、docs/design-worker-playbook.md §0（工具形态速查）。

## 背景
素材已全部就位：prototype/assets/cities/ 下 15 城齐装满员（hangzhou/beijing/chongqing/shanghai/chengdu/xian/guangzhou/nanjing/changsha/shenzhen/wuhan/kunming/xiamen/harbin/sanya，每城 l1–l6 分层透明 PNG）。owner 正在亲自测试 prototype/index.html 的动效——**你新建独立页面，不要改 index.html**（避免覆盖 owner 的测试版本）。

## 任务：新建 prototype/longscroll.html——全 15 城连续长卷可滚动原型
1. **结构**：竖向滚动连续长卷，15 城（杭州开场标杆 → 按 §3.1 台账顺序 10 深度主线 → 5 轻量收束 → 分享卡收尾），每城使用其 6 层素材（l1_far 远景 / l2+l3 中景双配角 / l4_hero C 位 / l5_fg 前景 / l6_fly 飞行）
2. **动效（严格按 motion-spec-v1.md + visual-motion-references.md 参数表）**：
   - 四面聚拢：各层从起始锚点（左下/正底/右下）沿轨迹向 38.2% 黄金分割线（y=322px@390×844）聚拢落位，±2°–5° 旋转归正
   - 缓动：expo-out / spring 落位，前景快/远景慢视差错峰；单城行程 1.4H、入场 0–0.34 / 停留 0.40–0.64 / 退场 0.66–0.94
   - 跨城接力：下一城 0.82 启动（0.12S 重叠窗口，零空白断层）
   - 技术：GSAP ScrollTrigger + Lenis（CDN 引入可用 cdn.jsdelivr.net）；60fps 目标，transform/opacity only
3. **叙事**：按 narrative-storyboard-v1.md 的 Mode A（远行达人）为默认叙事实现开场钩子、数据序列节拍、「那一天」锚点页、分享卡尾页；Mode B/C/D 结构预留开关
4. **文案**：数据页文案用占位数据（Demo 虚构，风格按 genre-benchmarks §4 数据维度与 narrative 十法——具体、克制、有生活颗粒度，禁 AI 营销腔）
5. **工程**：单文件或极简结构均可；移动端 390×844 视口优先；随时落盘，中断不丢（写完一个城就保存一次）

## 边界
不改 prototype/index.html（owner 测试版）；不做 Ardot 画布操作；不批量重生素材（现有 70 张直接用）；05:00 前收尾，未完成的城列表写进汇报。
完成后汇报：完成城数、技术栈、已知问题、owner 测试时建议关注的点。
