# 2026-12-20 · v11 全面美学升级：全局动态主题背景 × 黑金典藏 Landing × 深色矿染转折页 × 超级纪念尾页与海报导出

> **背景**：v10 完成 24px 网格与 6 套字体性格后，Owner 提出四项高优先级审美与叙事升级需求：
> 1. 打破单一固定纸色底，将各城主题色、序章与转折页主题色应用到页面背景；
> 2. 在开启页之前新增华丽的 **Landing 首页**（「点击开启我的年度旅行报告」）；
> 3. 将 **转折页** 重构至全球顶尖平面设计与色彩搭配水准；
> 4. 将 **尾页** 重塑为**超级纪念页**：按去过城市数颁发分级成就（`>=15` / `6–14` / `3–5` / `2` / `1`）、支持自选年度城市联动切换主图与配色、支持 **高清 9:16 分享海报生成保存**。
>
> **状态**：✅ 已实装至 `prototype/` 并通过 Playwright（`390×844 @2x`）HTTP + `file:///` 双协议全链路校验（**0 报错、0 坏图、1170×2080 高清海报导出实测通过**）。严守 `AGENTS.md` 素材不覆盖铁律，**未改动/覆盖/删除任何已有 PNG 素材**。

---

## 1. 新增与升级的核心模块

| 文件 | 变更类型 | 职责说明 |
| --- | --- | --- |
| [prototype/theme-engine.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/theme-engine.js) | 新增 | 全局动态主题背景引擎：为 `landing`、`intro`、全 15 座城市、4 套转折页主题、2 张间奏页与动态尾页提供矿染棉纸/黑金漆器配色，支持滚动连续插值 `blendThemes` 与顶栏明暗自适应 `data-surface="dark|light"` |
| [prototype/finale-poster.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/finale-poster.js) | 新增 | 超级纪念尾页与海报引擎：5 档成就徽章系统（`getAchievementTier` + 几何 SVG 徽章）、自选年度城市立体纸雕拱门展窗、`1170×2080 (@3x)` Canvas 高清海报 PNG 导出（`file:///` 严格源自动无报错切换矢量安全模式） |
| [prototype/cities-data.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/cities-data.js) | 扩展 | 为 A/B/C/D 全部转折页补充 `fromCityId` / `toCityId` / `chapterNum` / `metricShift` 与 `defaultAnnualCity` / `landingStats`；新增 **Mode E（1 城独行珍藏版）** 以完整演示全部成就档位 |
| [prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) | 升级 | 接入动态背景插值、黑金典藏 Landing 首页、三折纸雕展台序章、深色矿染双城拱门转折页、顶层可交互超级纪念尾页（`z-index:85` + 滚轮透传）与 9:16 海报预览保存弹层 |
| [prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html) | 同步 | 同步接入 `theme-engine.js`、`finale-poster.js`、Landing 首页、间奏页深色主题、超级纪念尾页、模式 E 开关与海报保存弹层（兼容既有 `?city=` / `?y=` / `?outro` / `?skipLanding=1` 参数） |

---

## 2. 分级成就体系（按去过的城市数）

| 城市数 | 档位代码 | 成就称号 | 英文副标 | 专属演示模式 |
| --- | --- | --- | --- | --- |
| `>= 15` | `TIER XV+` | **山河折卷 · 大藏家** | `GRAND ARCHIVIST` | Mode A（15 城） |
| `6 – 14` | `TIER VI–XIV` | **经纬行者 · 巡游志** | `MERIDIAN VOYAGER` | Mode B（6 城）/ Mode C（8 城） |
| `3 – 5` | `TIER III–V` | **季风拾城 · 漫游家** | `SEASONAL FLANEUR` | （引擎内置自动触发） |
| `2` | `TIER II` | **双城共振 · 珍藏者** | `DUAL-CITY CURATOR` | Mode D（2 城） |
| `1` | `TIER I` | **一城深境 · 独行诗** | `SOLO-CITY POET` | Mode E（1 城） |

---

## 3. 视觉与交互关键设计

1. **黑金漆器典藏 Landing 首页**：双线香槟金内框 + 四角准星 + 立体纸雕拱门剧场（复用重庆/杭州/北京真实纸雕 PNG 与金月光晕微浮）+ 衬线鎏金主标「折行 2026」+ 3 项私人数据微条 + 朱砂鎏金主按钮「点击开启我的年度旅行报告」。
2. **动态矿染背景体系**：每城采用低饱和矿染三段渐变（顶天微染、中段清透、底层稳重），如北京暖朱 `#FAF0E9`、杭州黛青 `#EBF5F2`、重庆暖杏 `#FBF2E6`、上海雾蓝 `#EDF3F8`、哈尔滨冰蓝 `#EBF5FB`、三亚翡翠 `#E8F6F1`；滚动交接窗连续混色，零硬切。
3. **转折页审美重构**：彻底移除旧版简陋矢量卡通（灯笼/枫叶/雪花），改为 4 套深色矿染艺术纸画板（烟熏赤陶 `#38221A` / 焙烤金赭 `#362A1B` / 普鲁士海蓝 `#1E3548` / 极地冰翠 `#1A3739`），配超大压印序号、`fromCity`/`toCity` 真实纸雕 PNG 拱门对景、瑞士制图学温度遥测轨与带主题色点的下章索引签。
4. **超级纪念尾页与海报导出**：
   - 将 `#outroScene` 提至 `#phoneScreen` 直接子级（`z-index:85`），彻底避免被 `.scroll-driver` 遮挡点击，并转发 `wheel` 事件保持向上滚轮丝滑返回；
   - 支持点击邮票墙或底部横向纸签自由切换 **2026 年度城市**，即时联动主拱门纸雕、坐标、金句与尾页动态氛围色；
   - 支持 **黑金典藏 / 宣纸雅白** 双版式切换，点击「生成并保存纪念海报」可预览并下载 `1170×2080` 高清 9:16 PNG 与复制分享文案。

---

## 4. Playwright QA 实机校验结果（`390×844 @2x`）

- **控制台报错**：`ERRORS: []`（HTTP）/ `FILE_ERRORS: []`（`file:///`）
- **坏图检查**：`BROKEN_IMGS: []`
- **海报导出**：HTTP 导出 **`1170×2080`**（真实多层纸雕合成）；`file:///` 导出 **`1170×2080`**（离线矢量安全回退，零 `SecurityError`）
- **全档位实测背景与成就**：
  - Landing：`#241714`（dark）
  - 序章：`#F8EFE2`（light）
  - 转折 01–04：`#38221A` / `#362A1B` / `#1E3548` / `#1A3739`（dark）
  - 城市页（抽检 6 城）：京 `#FAF0E9` / 杭 `#EBF5F2` / 渝 `#FBF2E6` / 沪 `#EDF3F8` / 哈 `#EBF5FB` / 琼 `#E8F6F1`（light）
  - 尾页 Mode A（15 城 · 重庆黑金 / 杭州宣纸）：`#3e2a1b` dark / `#f3f3ea` light → `山河折卷 · 大藏家`
  - 尾页 Mode B（6 城 · 三亚）：`#222b26` dark → `经纬行者 · 巡游志`
  - 尾页 Mode D（2 城 · 杭州）：`#262b28` dark → `双城共振 · 珍藏者`
  - 尾页 Mode E（1 城 · 杭州）：`#262b28` dark → `一城深境 · 独行诗`
- **第二轮视觉精修**：首轮检视发现 ① 转折页顶部双拱门与顶栏微贴；② Mode D 双城卡标签遮字；③ 导出海报杭州前景水波略窄、底部渐暗遮罩偏浅。已全部修复并重跑复验通过。
- **检视拼图（本地 `.work/v11/`，不入 Git）**：`sheet_01_landing_intro_transitions.png`、`sheet_02_finale_achievements.png`、`sheet_03_dynamic_city_themes.png`、`exported_http_poster.png`、`ls_landing.png`、`ls_outro.png`。

---

## 5. v11.1 精修（2026-12-20 · Landing 去重 × 定制金箔艺术字标 × 尾页邮票选城拉满）

1. **全 5 套模式 Landing 拱门地标去重**：在 [prototype/cities-data.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/cities-data.js) 为 `a/b/c/d/e` 各配置独立 `landingArt: { left, hero, right, fg }`，并同步到 [prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 与 [prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html)——彻底修复 **Mode C（出逃动机）出现 2 个重庆** 的问题（现为 **上海左 / 重庆中 / 杭州右**，三城代表三种出逃动机，零重复）。
2. **定制「折行 · 2026」金箔折纸艺术字标**：使用内置图像模型生成纯黑底拉丝香槟金立体折纸棱面字标（中缀一枚极克制朱砂折纸菱点），原图与无痕抠图紧致透明 PNG 分别落盘于 `prototype/assets/branding/landing_title_zhexing2026_raw_v1.png` 与 `landing_title_zhexing2026_v1.png`（`1002×235`，`.gitignore` 排除不入库），替换两页 Landing 原纯文本标题。
3. **尾页移除底部重复选城条，卡内邮票交互拉满**：删除底部 `.outro-picker-wrap`（`#annualCityChips` / `#lsCityChips`），释放纵向空间将 `.fc-arch-stage` 放大至 `256px`（主地标 `214px`）；把卡内 `.fc-wall-cta-pill` 升级为香槟金微胶囊 **`✦ 点邮票切换年度城市 · <城名>`**，邮票矩阵增大呼吸感、加精细内描边与发光 `★` 选中态；Mode D 双城卡与 Mode E 独城诗笺同步加大。
4. **Playwright v11.1 复检**：全 5 套 Landing（含 Mode C 与 `longscroll`）均 `uniq === 3` 零重图、字标 `1002×235` 零黑边、尾页 `hasChips: false`、`scrollH === clientH === 844`、`ERRORS: []`、`BROKEN_IMGS: []`。
