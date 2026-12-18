# 2026-12-18 · v9 干净成片呈现、舒适阅读流速与分组情绪/气候过渡页定稿

> **版本存档脉络**：v8（7 骨骼绑定 3D 旅伴 + 分步叙事）已先独立存档于本地 Git 提交 `c079e44`；本轮升级为 **v9 干净成片版**（对应 Owner 2026-12-18 16:19 四项拍板）。
> **状态**：✅ 已完成接入并经 Playwright + Chrome `390×844 @2x` 全项验证通过（0 报错、0 坏图、`1.0×` 实测 **6.04s/城**、**3.90s/过渡页**）。

---

## 1. 四项核心改动与实现机制

### 1.1 吉祥物默认退场（源码全量保留、可一键回退）
- [prototype/hooded-companion.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/hooded-companion.js)、[prototype/mascot-choreography.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/mascot-choreography.js) 及幕一工坊代码完整保留在仓内。
- [prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 新增 `ENABLE_MASCOT = qs.get('mascot') === '1'` 开关（默认 `false`）：
  - **默认打开**：跳过 3D 手办工坊直入序章封面、跳过阶段 WebGL 上下文初始化、隐藏舞台 `#stageTraveler`；尾页分享卡头像位自动替换为「折行纸卷 '26」朱红纸印签章，底部按钮改为「重看一遍长卷」。
  - **随时恢复**：访问 `index.html#mascot=1` 即可完整恢复工坊定制与 3D 骨骼旅伴（已在 QA 中实测 `stageReady: true` 且无控制台报错）。

### 1.2 移除前景辅助线、红线轨迹与调试冗余 UI
- 390×844 手机视口内默认关闭 `.guide-overlay`（38.2% 黄金线、y=566 文字线与中轴线）与 `.l05-ribbon`（S 形红色轨迹线与圆点，仅在 `?debug=1` 时显露）；右侧 `.rail-progress` 收窄为 `2px` 轻透边沿进度条。
- 右侧预览面板精简为干净的 **三块成片控制台**：叙事版本切换 / 播放与阅读节奏控制 / 章节与过渡页直达胶囊。

### 1.3 重新标定至舒适人类阅读速度
- [prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 与 [prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html) 同步将单城行程标定为 **`S = 1308px`（`1.55×H`）**、**`STEP = 1099px`（`0.84×S`）**，揭示节拍提前收敛为 `图 (0.00–0.24) → 城名/墨线 (0.22–0.35) → 逐字金句 (0.32–0.44) → 刻度 (0.43–0.50) → 回忆串珠 (0.49–0.62)`。
- 默认 `1.0× 舒适` 基础步速为 `4.6`（`0.75× 慢读 = 3.5` / `1.4× 轻快 = 6.4`）：
  - **城市页**：景象入场 `1.10×` → 文字逐句浮现 `0.68×` → 余韵停留 `0.50×` → 跨城切换 `1.10×`；Playwright 墙钟实测单城完整自动播放耗时 **`6.04 秒`**。
  - **过渡页**：画面升起 `1.15×` → 气候/情绪转向与预告揭示 `0.95×` → 停留 `0.80×` → 离开 `1.15×`；墙钟实测耗时 **`3.90 秒`**。

### 1.4 3 城成组 × 组间情绪/气候过渡页（替代吉祥物的叙事锚点）
在 [prototype/cities-data.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/cities-data.js) 将 **Mode A 15 城梳理为 5 组每组 3 城**，并在各组之间及 Mode B/C/D 关键转折处插入全屏渐进动画过渡页（`warm-ember` / `amber-leaf` / `coast-breeze` / `frost-to-sun` 四套双层视差纸雕 SVG）：

| 叙事模式 | 分组与过渡页布局（`id`） | 核心转向表达 |
| --- | --- | --- |
| **Mode A · 四季五组 (15 城 + 4 过渡)** | ① 早春启程（京/杭/汉）→ `t_a1_spring_summer` → ② 盛夏烟火（渝/长/蓉）→ `t_a2_summer_autumn` → ③ 金秋漫步（沪/宁/陕）→ `t_a3_autumn_coast` → ④ 暖海微风（深/穗/厦）→ `t_a4_frost_to_sun` → ⑤ 冰与海终章（昆/哈/琼） | 16℃春风→35℃夏夜 / 市井烟火→18℃梧桐秋 / 11℃北方秋→25℃岭南暖海 / 暖冬→-19℃→+24℃ |
| **Mode B · 纬度纵贯 (6 城 + 1 过渡)** | 哈尔滨/北京/西安 → `t_b1_cold_to_warm` → 重庆/昆明/三亚 | 地理转折 · 翻越秦岭：`-19℃ 北方干冷 → +24℃ 南方暖海` |
| **Mode C · 出逃动机 (8 城 + 2 过渡)** | 偷闲3城 → `t_c1_work_to_fire` → 烟火4城 → `t_c2_fire_to_quiet` → 独处1城（杭） | 离开工位投身烟火 → 热闹散场回归清晨独处 |
| **Mode D · 一城深耕 (2 城 + 1 过渡)** | 杭州 → `t_d1_lake_to_mountain` → 重庆 | 江南慢游 2 次 → 年度唯一远行 |

---

## 2. QA 校验结果
- 成片检视拼图：[qa_v9_clean_and_transitions.png](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/assets/qa_v9_clean_and_transitions.png)（包含默认开屏序章、第 1–4 组代表城、全 4 张组间过渡页、无吉祥物朱红印章尾页，所有过渡页底波已做 `overflow:visible` + 羽化无缝处理）。
- [prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 与 [prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html) 在 Chrome 无头回归下均 `errors = []`、`broken images = 0`。

---

## 3. v9.1 终审微调（2026-12-18 · 去右侧红条、杭州构图居中修复与 L7 排版恢复）
- **移除右侧红线滚动进度条**：将 `.rail-progress` 纳入默认隐藏规则（仅 `?debug=1` 调试开启），且在 `applyNarrativeMode` 中受 `DEBUG_MODE && !hasLatRail` 约束，避免切模式时被重新显示。
- **修复杭州画面偏位与前景中缝**：
  - [prototype/cities-data.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/cities-data.js) 为对分前景城市 `hangzhou`、`sanya` 补充整幅基准图 `l5: .../l5_fg.png`；[prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 接入 `.layer-l5-base`，当左右波合拢（`l5In >= 0.99`）时无缝切替整波并淡出左右半片，消除中间半透明竖缝。
  - 杭州 `L5` 调为 `top: 392px; height: 168px;`（使 `900×386` 比例水波满幅铺满 `390px` 屏幕消除左右白边并托住亭桥底座），`L2`/`L3` 左右各做 `4px` 对称出血（`L2 left:-4px; width:170px`、`L3 left:224px; width:170px`），`L6` 柳叶居中对齐（`left: 16px`），并同步至 [prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html)。
- **恢复 L7 标题与标签样式**：补回 [prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 在 v8 编辑中意外遗落的 `.city-name-zh`（`34px` 衬线粗体）、`.city-stay-tag` 与 `.city-persona` 规则。
- **终验回归**：Playwright 实测 `railDisplay: "none"`、`hzTitleSize: "34px"`、`errors = []`、`broken images = 0`，`1.0×` 播放单城 `6.11s`、过渡页 `3.89s`；杭州、厦门、三亚三城对分水波与 10 帧成片拼图视觉检视均通过。
