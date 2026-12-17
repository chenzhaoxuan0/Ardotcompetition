# BONUS ② 社媒素材产出（2026-12-17，MCode 执行档）

> **状态**：✅ 已产出并验证 —— 1 支 60fps 9:16 长卷演示视频 + 3 张 3:4 组图，全部落在 `prototype/social/`
> **边界遵守**：未改动 `prototype/longscroll.html` / `index.html` / `cities-data.js` 任何逻辑；未触碰任何既有素材 PNG（对比图为纯新增合成文件）

---

## 1. 为什么做这件事

距报名截止（12-20 23:59）仅剩 3 天，BONUS ② 此前为 **0 视频 / 0 组图**。社媒稿需要 24–48 小时发酵，因此素材必须在 12-18 晚首发前就位。本档一次性交付「可发布的视频 + 可发布的图文」，让 owner 只需做一次发布动作即可拿到发帖数据。

---

## 2. 交付物清单

| 文件 | 规格 | 用途 |
| --- | --- | --- |
| `prototype/social/longscroll-demo-9x16.mp4` | 1080×1920 · 60fps · 36.2s · H.264 | 小红书 / 抖音 / 视频号竖版演示 |
| `prototype/social/social-grid-3x4-cities.png` | 1080×1440（3:4） | 三城停留态三联图（杭州 / 北京 / 重庆，p=0.48） |
| `prototype/social/social-grid-3x4-beforeafter.png` | 1080×1440（3:4） | 同城同层位 Before/After 迭代对比 |
| `prototype/social/social-grid-3x4-sharecard.png` | 1080×1440（3:4） | 分享卡尾页（2026 年度旅人称号 · 15 城邮票墙） |
| `prototype/social/README.md` | — | 素材说明与复现命令 |

生成脚本（代码入库，素材不入库）：
- `scripts/record_longscroll_video.py` —— 60fps 录屏器
- `scripts/capture_social_stills.py` —— 静帧截取器
- `scripts/build_social_grids.py` —— 3:4 合成器

---

## 3. 录屏方法（严格按 `docs/motion-spec-v1.md` §5「确定性 60fps 录屏」）

规范原文：*`390×844 @2x`，按每帧步进 `10px` 驱动滚动截帧，再用 `ffmpeg -framerate 60` 合成无掉帧 9:16 高清演示视频*。本次即按此执行，仅把采集分辨率提到 `@3x`（任务允许 2 或 3）以获得更锐的成片：

1. **视口** `390×844`，`deviceScaleFactor=3` → 捕获 `1170×2532` 像素，编码时降采样到 `1080×1920`。
2. **滚动由真实 wheel 事件驱动**：CDP `Input.dispatchMouseEvent / mouseWheel`，**不使用 `scrollTo` 瞬移**。每帧目标位置由闭环伺服推进，实测步长 **均值 10.0px / σ=0.87px**（目标跟踪误差 ≤ 2px），与规范的 10px/帧一致。
3. **冻结消除漂移**：捕获前调用 `gsap.ticker.sleep()` 冻结 GSAP/Lenis 时间轴，截图期间页面不再继续滚动，避免位置漂移；捕获后 `gsap.ticker.wake()` 恢复。
4. **合成**：`ffmpeg -framerate 60 -i %05d.jpg -vf scale=1080:1920 -c:v libx264 -crf 18 -pix_fmt yuv420p`。

### 3.1 镜头节奏（36.2s / 2174 帧）

| 段落 | 帧数 | 内容 |
| --- | --- | --- |
| 开场停留 | 72（1.2s） | 序章「折行 2026」+ 23,860 km 数据页 |
| 连续长卷 | 1846（30.8s） | **全部 15 城 + 2 个间奏**（那一天 / 敦煌），每帧步进 10px |
| 标杆城停留 | 3 × 36（0.6s × 3） | 杭州 / 北京 / 重庆 的 p=0.48 停留阅读区 |
| 尾页停留 | 150（2.5s） | 分享卡「有人替你记得这一年」15 城邮票墙 |

### 3.2 踩坑记录：CDP `clip` 是【文档坐标】不是视口坐标

首次录屏产出 **2174 张全空白帧**（帧 50 正常、帧 300 起全白）。根因：`Page.captureScreenshot` 的 `clip.x/y` 以**文档原点**计，而非视口原点；页面滚动到 `scrollY=1930` 时，`clip=(0,0,390,844)` 截到的是文档顶部的空白区（场景层是 `position:fixed/absolute`，不落在文档流里）。

**修法**：捕获前读出当前 `scrollY`，令 `clip.y = scrollY` 并显式传 `captureBeyondViewport: false`。已在 `scripts/record_longscroll_video.py` 与 `scripts/capture_social_stills.py` 中落地并加注释，避免后续 Agent 重踩。

---

## 4. 组图设计说明

### 4.1 三城停留态三联图（`social-grid-3x4-cities.png`）
- 画布 1080×1440，纸色 `#F7F1E3` + 5% 颗粒噪点（对齐 `.outro-bg::after` 的 `feTurbulence` 噪点）
- 三张 `p=0.48` 停留态静帧等比裁入 313×677 竖格，主锚点正落黄金线 `y=322px`
- 配色与字体直接取自 `prototype/longscroll.html` 的 CSS 变量：`--paper #F7F1E3` / `--ink #1F1C18` / `--ink-2 #595248` / `--ink-3 #8C8375` / `--stamp #C83E2B`；中文用 SourceHanSerifSC / SourceHanSansSC（与 `--font-serif` / `--font-sans` 同源），拉丁数字用 Consolas（同 `--font-mono`）

### 4.2 Before/After 对比图（`social-grid-3x4-beforeafter.png`）
- **上海 · L1 远层**：`l1_far.png`（900×372）→ `l1_far_v5.png`（900×762，当前接入版）
- **深圳 · L4 主锚点**：`l4_hero.png`（226×720）→ `l4_hero_v3.png`（165×720，当前接入版）
- 两组均为**同一城市、同一层位**的真版本迭代；AFTER 一律取 `prototype/cities-data.js` 中**当前正在引用**的版本（`l4_hero_v3b.png` 属「留档未接入」备选，未选用）
- 合成为新增文件，`prototype/assets/` 下原 PNG 零改动

### 4.3 分享卡尾页（`social-grid-3x4-sharecard.png`）
- 左栏为尾页整页实拍（1080px 高完整呈现，非裁切），右栏为可读版式：年度旅人称号「临门起飞型 P 人」+ 15 城顺序清单（含各城色点与 IATA）+ 下一站敦煌
- 15 城顺序取自 `cities-data.js` 的 slot 顺序（杭州 → 北京 → 重庆 → 上海 → 成都 → 西安 → 广州 → 南京 → 长沙 → 深圳 → 武汉 → 昆明 → 厦门 → 哈尔滨 → 三亚）

---

## 5. 录屏过程中发现的动效问题

- **未发现阻塞级动效缺陷**：全流程无 console error / pageerror，15 城 + 2 间奏 + 尾页全程无空白断层（符合 motion-spec「绝不出现 ≥50ms 纯空白断层」铁律）。
- **Lenis 对真实 wheel 的响应约为 `deltaY × 0.47`**：录屏器用闭环伺服自动补偿，不影响成片；但若后续 Agent 想用「固定 wheel 次数 × 固定 deltaY」估算滚动距离，需注意此系数。
- **`jumpToCity(id, p)` 可用于取静帧**：`docs/asset-production-guide.md` 之外新增了 `scripts/capture_social_stills.py` 封装，避免各 Agent 各自手写跳转逻辑。

---

## 6. 复现命令

```bash
# ① 录屏（约 10 分钟，产出 .work/frames/*.jpg + MP4）
python scripts/record_longscroll_video.py
# ② 静帧（城市停留态 / 间奏 / 尾页）
python scripts/capture_social_stills.py
# ③ 合成 3 张 3:4 组图
python scripts/build_social_grids.py
```

环境：Python 3.14 + playwright 1.63（chromium 已缓存）+ Pillow 12.2 + numpy 2.4 + ffmpeg 8.1.1，全部本机已有，**未安装任何新依赖**。
