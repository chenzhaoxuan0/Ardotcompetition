# 任务：产出 BONUS ② 社媒素材——60fps 长卷演示视频 + 3:4 组图（MCode 执行档）

## 目标
距 12-20 23:59 只剩 3 天，BONUS ② 当前是 10%（0 视频、0 组图）。本任务产出可发布的社媒素材：录屏视频 + 对比/分镜组图。owner 12-18 晚首发，发帖需 24–48 小时发酵数据。

## 任务 1：录屏视频（9:16 竖版，60fps）
- 用 Playwright（headless Chrome，390×844 视口，deviceScaleFactor=2 或 3）驱动 prototype/longscroll.html 完整滚动一遍，按 60fps 录制
- 输出：prototype/social/longscroll-demo-9x16.mp4（目标 20–40 秒，覆盖至少 6 城 + 一个间奏 + 分享卡尾页）
- 要求：滚动必须用真实 wheel 事件驱动（与 page 内动效同步），不能用「瞬间跳到某位置」；音轨无需
- 若 60fps 录不稳，降到 30fps 但要在文件说明里注明原因

## 任务 2：3:4 组图（供小红书/抖音封面与图文帖）
从原型截取并合成：
- ① 长卷停留态 3 城特写（建议 beijing / chongqing / hangzhou，p=0.48 停留态）合成一张 3:4 九宫格或三联图
- ② 改造前后对比图（若 docs/assets 下有 v1 旧素材与 v3/v4 新素材，用同一城市同层位并排对比 + 标注「Before/After」；素材红线：只新增合成图，不改动原 PNG）
- ③ 分享卡尾页截图
- 输出到 prototype/social/，命名带尺寸信息（如 social-grid-3x4-cities.png）

## 边界
- 只新增文件，不改动 prototype/longscroll.html / index.html / cities-data.js 的逻辑（若必须改才能录，停下来汇报）
- 不动任何素材 PNG（对比图是新增合成文件）
- 不涉及 Ardot 画布
- 若 Playwright/FFmpeg 环境缺失：用已有的（先查），确实没有就停下汇报缺什么，不要装依赖
完成后汇报：产出文件清单、时长/分辨率/帧率、录屏过程中发现的动效问题（如有）
