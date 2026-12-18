# 2026-12-18 · 娓娓道来分步叙事展开 × 3D 连帽小旅伴 7 骨骼绑定与 15 城景深交互重构

> **对应请求**：提升「折行 2026」可交互原型的整体故事叙事性与情绪铺陈节奏（先展图 → 再落城名 → 逐字金句 → 关键刻度 → 回忆要点一串串展开 → 放慢自动巡航），同时让幕一自定义建模的 3D 小旅伴具备**真正骨骼绑定（Rigging）**，按 15 座城的不同回忆发生**独特动作、透视朝向与前中后景穿梭转场**。
> **状态**：✅ 已完成接入并经 Chrome / Playwright `390×844 @2x` 全链路回归通过（0 报错、0 坏图、向后兼容 `export_hooded_companion.py` 静态休止姿态）。

---

## 1. 娓娓道来的分步叙事节奏（Narrative Staged Unfold）

### 1.1 时间轴拉伸与 6 拍叙事节拍
- **单城滚动行程**：[prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 由 `S = 1182px` 扩展为 `S = 1730px`（`2.05×H`），`STEP = 1453px`（`0.84×S`）；[prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html) 同步扩展为 `S = 1604px`（`1.90×H`）、`STEP = 1347px`。
- **单城局部进度 `p ∈ [0, 1]` 揭示时序**：

| 节拍 | `local p` 区间 | 舞台变化与叙事体验 |
| --- | --- | --- |
| **① 景象先展** | `0.00 → 0.25` | `L1–L5` 四面聚拢先立起纸雕城市景片，此时 `L7` 文案区保持纯白留白（**先看到图**） |
| **② 城名落印** | `0.25 → 0.39` | 章节徽标浮现 → 城市名淡入、`city-title-rule` 墨线左向右拉开、停留标签轻落 |
| **③ 金句娓娓** | `0.35 → 0.47` | `.city-persona` 以英文/数字整体分词的 `.q-ch` 字符盒做**逐字微抬显现**，保留词间距与不断号换行 |
| **④ 关键刻度** | `0.46 → 0.54` | `.city-metric-num` 从 `0.92 → 1.00` 微缩放定格呈现 |
| **⑤ 回忆串珠** | `0.52 → 0.66` | `.story-thread` 竖线自上而下串起各条 `.city-story-item`（`0.52`、`**0.585**` 错峰），配合圆点轻量弹性放大 |
| **⑥ 余韵与跨城** | `0.66 → 0.96` | `0.66–0.73` 完整停留品读，`0.73–0.96` 平滑退场，并在 `pPrev = 0.86` 处与下一城与跨城独白（Transition Whisper）峰值无缝重合 |

### 1.2 叙事变速自动巡航与单城预览
- 速度预设重新标定为 `0.6× 细品 (1.6)` / `1.0× 娓娓 (2.5，默认)` / `1.6× 轻览 (4.2)`。
- 新增 `getStoryPaceMultiplier(y)` 平滑变速控制器：景象展开期 `0.90×`，进入文字揭示区降至 **`0.45×`**、余韵停留降至 **`0.36×`**，跨城衔接提速至 **`1.06×–1.08×`**，自动巡航会自然在文字出现处放慢脚步。
- 调试台新增 **`▶ 慢放当前城完整叙事（图 → 名 → 金句 → 回忆）`** 按钮（`#btnReplayCity`），可一键从当前城 `p = 0.04` 慢放演示到 `p = 0.68` 后优雅停稳。

---

## 2. 3D 小旅伴 7 骨骼分层绑定与实时透视舞台（[hooded-companion.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/hooded-companion.js)）

- **层级骨骼拓扑**（所有网格节点保持与原静止姿态 100% 相同的世界坐标，兼容 `export_hooded_companion.py` 与分享卡缩略图）：
  - `rig_pelvis [0, 0.52, 0]`
    - `rig_legL [-0.18, 0, 0]` / `rig_legR [+0.18, 0, 0]`
    - `rig_torso [0, 0, 0]`
      - `rig_coat_mount [0, -0.52, 0]`（雨衣、小披肩、领口、拉链、随身相机/背包、以及脱帽后垂兜帽——确保转头时脱帽垂褶仍稳贴双肩）
      - `rig_armL [-0.331, 0.453, 0]` / `rig_armR [+0.331, 0.453, 0]`（基础外展 `±0.502 rad`）
      - `rig_neck [0, 0.72, 0]` → `rig_head_mount [0, -1.24, 0]`（脸与五官、发型、戴帽壳与可微摇帽耳/嫩芽 `ears`）
- **双模式渲染**：
  - `mode: 'workshop'`：沿用工坊正交转盘与拖拽旋转，待机新增轻呼吸与微晃点头，并在 `build()` 抓图前恢复精确静止态。
  - `mode: 'stage'`：启用 `PerspectiveCamera(28°, 124/162, 0.1, 30)` 实时渲染于 `#stageTraveler`（`124×162px`，锚点 `transform-origin: 62px 132px` 精确锁定双脚像素坐标），支持随滚动与时钟 `stepPose(dt)` 指数阻尼驱动全部 7 根骨骼。

---

## 3. 15 城专属记忆动作、景深穿插与跨城编排（[mascot-choreography.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/mascot-choreography.js)）

> 因为 `.city-scene` 未创建独立层叠上下文，舞台上的 `.city-layer`（`L1=10`、`L2=20`、`L3=21`、`L4=30`、`L5=40`）与 `#stageTraveler`（动态 `z=24/35/48/52/53`）共享 `.stage` 同一层叠上下文，小旅伴可**真实穿梭到前景栏杆/海浪/冰墙之后，或在跨城时掠入超近景或潜入中远景**。

| 城市 | 脚落点 `(footX, footY)` & 缩放 | 景深 `zIndex`（透视关系） | 专属骨骼记忆动作 | 跨城出口转场风格 |
| --- | --- | --- | --- | --- |
| 北京 | `(288, 466) · 0.90` | `z=35`（白栏之后） | `arch_peek_wave` 殿檐栏后探身招手 | `fg_stroll` 前景漫步 (`z=52`) |
| 杭州 | `(244, 418) · 0.78` | `z=35`（断桥桥面之上） | `bridge_wave` 断桥拱顶轻柔招手 | `bg_mist_glide` 退入中远景 (`z=24`) |
| 武汉 | `(302, 498) · 0.96` | `z=48`（江堤前景） | `catch_petals` 仰望飞檐双手接樱 | `fg_swoop` 超近景飞掠 (`z=53`) |
| 重庆 | `(102, 446) · 0.86` | `z=35`（吊脚楼/浪峰后） | `amazed_lookaround` 11楼东张西望 | `leap_8d` 8D高空跃迁 (`z=53`) |
| 长沙 | `(304, 500) · 0.98` | `z=48`（湘江前景） | `cheer_bounce` 湘江夜色举臂欢呼 | `fg_dash` 前景轻跑 (`z=52`) |
| 厦门 | `(304, 484) · 0.88` | `z=35`（海浪后侧） | `breeze_sway` 张臂迎风听琴轻晃 | `wave_surf` 乘浪滑行 (`z=49`) |
| 成都 | `(304, 500) · 0.96` | `z=48`（茶馆前景） | `chill_snap` 双手举相机拍熊猫快门微震 | `bg_stroll` 穿入深景 (`z=24`) |
| 上海 | `(304, 464) · 0.90` | `z=35`（外滩石栏之后） | `railing_admire` 凭栏仰望陆家嘴致意 | `fg_stroll` 跃出石栏 (`z=52`) |
| 南京 | `(98, 498) · 0.94` | `z=48`（城墙前景） | `climb_proud` 登顶392级石阶舒展 | `bg_arch_pass` 穿门退入 (`z=24`) |
| 西安 | `(104, 498) · 0.94` | `z=48`（明城墙前景） | `ancient_salute` 青砖城头抱拳作揖 | `fg_swoop` 超近景疾掠 (`z=53`) |
| 深圳 | `(304, 494) · 0.89` | `z=35`（亲水栈道之上/海浪后） | `bay_look_and_wave` 仰望摩天轮再招手 | `bg_coastal` 沿湾退入中景 (`z=24`) |
| 广州 | `(308, 500) · 0.94` | `z=48`（珠江前景） | `tower_gaze_cheer` 仰望小蛮腰挥臂致意 | `fg_swoop` 跃入超近景 (`z=53`) |
| 昆明 | `(102, 498) · 0.94` | `z=48`（滇池前景） | `feed_seagulls` 海埂大坝高举手喂鸥 | `leap_8d` 跃升飞往雪国 (`z=53`) |
| 哈尔滨 | `(98, 456) · 0.89` | `z=35`（冰城堡雪坡后） | `snow_shiver_hug` 抱臂轻颤交替跺脚 | `ice_slide` 冰面滑出超近景 (`z=53`) |
| 三亚 | `(304, 502) · 0.98` | `z=48`（亚龙湾海浪前） | `ocean_embrace` 张臂拥抱终端海岸线 | `outro_bow` 尾页挥手致谢 |

---

## 4. Playwright 无头 Chrome 验收结果

- **对照检视长图**：
  - [qa_v8_narrative_progression.png](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/assets/qa_v8_narrative_progression.png)：深圳 & 北京 `p = 0.22 / 0.34 / 0.41 / 0.56 / 0.66 / 0.86` 完整验证了「景象先展（零文字）→ 城名墨线 → 逐字金句 → 刻度与串珠回忆点 → 跨城衔接」。
  - [qa_v8_mascot_15cities.png](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/assets/qa_v8_mascot_15cities.png)：覆盖各城独特骨骼动作、前景栏杆/冰墙/海浪遮挡穿插、`z=53` 超近景飞掠、`z=24` 中景退入，以及工坊海盐兔耳相机换装同步实景。
- **技术检查**：
  - `prototype/index.html` 与 `prototype/longscroll.html`：`console.error = 0`、`pageerror = 0`、全图片 `broken = 0`。
  - 变速自动巡航实测：`reveal paceMult = 0.45`，`transition paceMult = 1.06`，点击 `#btnReplayCity` 450ms 后平滑自 `p=0.04` 推入 `0.08`。
