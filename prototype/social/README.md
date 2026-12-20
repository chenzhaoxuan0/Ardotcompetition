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

---

## 新增：Mode A「四季五组」自动播放 1 倍速全卷（2026-12-20，ZCode）

来源是**当前主原型** [prototype/index.html](../index.html)（v15.1），不是上面的 `longscroll.html`。决策与完整 QA 记录见 [docs/decisions/2026-12-20-autoplay-url-and-mode-a-1x-recording.md](../../docs/decisions/2026-12-20-autoplay-url-and-mode-a-1x-recording.md)。

| 文件 | 规格 | 时长 | 说明 |
| --- | --- | --- | --- |
| `mode-a-autoplay-1x-1080x2338-60fps.mp4` | **1080×2338**（手机屏原生 9:19.5，不拉伸、不裁切）· **60fps** · H.264 High@5.1 · BT.709 · 88 MB | **110.98s** | 封面 3s → 序章 → 15 城 + 4 个四季转折页 → 尾页 5s |
| `mode-a-autoplay-1x-1080x2338-60fps.chapters.json` | — | — | 章节帧号 / 时间表 + 逐帧体检结果 |

画面 = 评审面板「▶ 自动播放全卷」在「1.0× 舒适」档从封面播到尾页的观感，逐帧确定可复现（约 5.4 秒 / 城）。

> **比例提醒**：上一节 36s 演示片的编码命令是 `scale=1080:1920`（从 1170×2532 非等比缩放，纵向压缩约 18%）。本片保持原生比例；若某平台必须有严格的 1080×1920，请用留边 / 模糊背景版式二次合成，**不要直接拉伸**。

| 时间 | 内容 |
| --- | --- |
| 0:00.00 | 封面 · 黑金典藏 Landing（停留 3s） |
| 0:06.27 | 序章 · 2026 你把 12 个月 折进了 15 座城 |
| 0:08.33 | 第一组 · 早春启程：北京 0:08 / 杭州 0:14 / 武汉 0:19 |
| 0:24.45 | 转折 01｜把微凉的春风收好，一头扎进滚烫的夏夜 |
| 0:27.43 | 第二组 · 盛夏烟火：重庆 0:27 / 长沙 0:33 / 成都 0:38 |
| 0:43.55 | 转折 02｜把夏夜的沸腾调小一格，去梧桐下走慢一点 |
| 0:46.52 | 第三组 · 金秋漫步：上海 0:47 / 南京 0:52 / 西安 0:57 |
| 1:02.65 | 转折 03｜告别北方转凉的城墙，向南钻进暖海的风 |
| 1:05.62 | 第四组 · 暖海微风：深圳 1:06 / 广州 1:11 / 厦门 1:16 |
| 1:21.75 | 转折 04｜在最后的日子里，把真雪与暖海一起走完 |
| 1:24.72 | 第五组 · 冰与海终章：昆明 1:25 / 哈尔滨 1:30 / 三亚 1:35 |
| 1:42.85 | 尾页 · 记得这一年 |

复现（输出文件已存在时脚本拒绝覆盖，需用 `--out` 指定新文件名）：

```bash
python scripts/record_mode_a_autoplay.py                                   # 约 7 分钟录制 + 1.5 分钟编码
python scripts/record_mode_a_autoplay.py --tail 2000 --out prototype/social/mode-a-autoplay-1x-1080x2338-60fps-v2.mp4
```

原型自动播放入口：`prototype/index.html?mode=a&autoplay=1&speed=1`（`hold` 封面停留毫秒、`loop=1` 循环、`tailhold` 循环时尾页停留毫秒）。手机端轻点 = 播放 / 暂停，滑动 = 交接给手动阅读；不带 `autoplay` 参数时原型行为与 v15.1 一致。
