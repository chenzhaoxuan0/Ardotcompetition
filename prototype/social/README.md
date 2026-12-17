# 折行 2026 · BONUS ② 社媒素材

> 营销设计赛道 · MKT-2 年度旅行报告 ｜ 2026-12-17 MCode 产出
> 详细决策与踩坑记录见 [docs/decisions/2026-12-17-bonus02-social-media-assets.md](../../docs/decisions/2026-12-17-bonus02-social-media-assets.md)

本目录为**发布用成片目录**。所有文件均为新增，未覆盖 / 未改动任何既有素材 PNG 或原型逻辑。

---

## 文件清单

| 文件 | 规格 | 时长 | 建议用途 |
| --- | --- | --- | --- |
| `longscroll-demo-9x16.mp4` | **1080×1920**（9:16）· **60fps** · H.264 · yuv420p · faststart | **36.2s** | 小红书 / 抖音 / 视频号竖版演示主视频 |
| `social-grid-3x4-cities.png` | **1080×1440**（3:4） | — | 图文帖首图 / 三城停留态特写（杭州 · 北京 · 重庆） |
| `social-grid-3x4-beforeafter.png` | **1080×1440**（3:4） | — | 改造前后对比（上海 L1 远层 / 深圳 L4 主锚点） |
| `social-grid-3x4-sharecard.png` | **1080×1440**（3:4） | — | 分享卡尾页（2026 年度旅人称号 · 15 城邮票墙） |

视频内容顺序（36.2s / 2174 帧）：
`1.2s 开场数据页 → 30.8s 连续长卷（15 城 + 2 个间奏，每帧步进 10px）→ 3 城 p=0.48 停留阅读区各 0.6s → 2.5s 尾页分享卡`

---

## 录制方式

严格遵循 [docs/motion-spec-v1.md](../../docs/motion-spec-v1.md) §5「确定性 60fps 录屏」：

- 视口 `390×844`、`deviceScaleFactor=3` → 捕获 `1170×2532` → 编码降采样至 `1080×1920`
- 滚动由**真实 wheel 事件**（CDP `Input.dispatchMouseEvent / mouseWheel`）驱动，**非 `scrollTo` 瞬移**；闭环伺服逐帧推进 10px（实测均值 10.0px，σ=0.87px）
- 捕获前 `gsap.ticker.sleep()` 冻结时间轴以消除截图期漂移
- `ffmpeg -framerate 60` 合成，无掉帧

> **注意**：`Page.captureScreenshot` 的 `clip` 使用**文档坐标**，必须叠加当前 `scrollY`，否则滚动后截到的是文档顶部空白区。详见决策文档 §3.2。

---

## 复现

```bash
python scripts/record_longscroll_video.py   # ① 录屏 → .work/frames/*.jpg + MP4
python scripts/capture_social_stills.py      # ② 静帧 → .work/stills/*.jpg
python scripts/build_social_grids.py         # ③ 合成 → 本目录 3 张 3:4 PNG
```

依赖（本机已全部就绪，无需安装）：Python 3.14 · playwright 1.63 · Pillow 12.2 · numpy 2.4 · ffmpeg 8.1.1

---

## 发布建议

1. **主视频**：小红书首发，标题建议「把 12 个月折进 15 座城｜年度旅行纸卷」，正文点名 `折行 2026` 与「连续纸卷」交互。
2. **图文帖**：用 `social-grid-3x4-cities.png` 作首图，`beforeafter` / `sharecard` 作内页图；before/after 图适合单独拆一条「素材迭代留痕」帖。
3. **尾页分享卡**可作为「一句话总结 + 落款」的长图收尾物料。
4. 三张 PNG 均为 3:4，可直接作为小红书 / 抖音图文封面使用；视频为标准 9:16，无需二次裁切。
