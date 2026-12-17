# 决策同步书：Owner 七城构图评审与 v3 返工（2026-12-16）

> **决策来源**：Owner 于 2026-12-16 评审 `prototype/index.html` 后逐城反馈（三亚 / 哈尔滨 / 昆明 / 广州 / 深圳 / 上海 / 厦门）
> **执行**：ZCode（本文件同批完成素材、层位、两份原型同步与验证）
> **关联铁律**：根目录 [AGENTS.md](../../AGENTS.md)「素材绝对禁止覆盖、仅以新增版本添加」「代码专用 Git 存档」「决策必须文件化」
> **上位文档**：[2026-12-16-v2-upgrade-spec.md](2026-12-16-v2-upgrade-spec.md)（三城 v2 重构，本文件对其中上海 / 深圳 / 广州三城的部分结论做了修订，见 §6）、[city-design-principles.md](../city-design-principles.md)、[asset-production-guide.md](../asset-production-guide.md)

---

## 1. Owner 总口径（原话要点）

> 总的问题是，**主体应该在中间，主体的底部应该被前景的横条内容挡住，避免出现边缘。**

据此沉淀为四条可验收的构图铁律（已写入 `index.html` v3 层位段注释，后续所有城市按此执行）：

| # | 铁律 | 可量化口径（停留态 p≈0.48） |
| --- | --- | --- |
| R1 | **主体居中**：主锚点视觉中心 x≈195，顶边不低于 y≈140 | 主体内容横向中心偏离 195 不超过 ±3px |
| R2 | **主体底部必须被前景横条压住** | 前景上沿在主体宽度范围内高出主体底边 **10%–18% 主体高度**（约 34–60px）；主体底边落在 y≈495–508 |
| R3 | **除前景外，任何中景不得遮挡主体** | 中景 z-index 固定 20/21（主体 30、前景 40/41），禁止把中景提到主体之前 |
| R4 | **中景底边不得悬空** | 中景可见内容底边必须低于其 x 范围内前景的**不透明线**（镂空门洞 / 桥下 / 栏杆缝后方同样算），否则会露出一条悬空底边 |

---

## 2. 逐城评审意见 → 诊断 → 处理

诊断方法：用 `.work/v3/geom.py` / `cols.py` 按 CSS 盒子 + `object-fit` 还原停留态每层真实落位，并逐列打印前景不透明区间，不靠目测。

### 2.1 三亚

| Owner 反馈 | 根因（实测） | 处理 |
| --- | --- | --- |
| 观音像的底座有点高了，应该往下一些 | 主体底边 y=458.5，浪尖 y=473：底座整体悬在浪尖上方 15px | `l4 top 118→154`（下沉 36px），底边落到 y≈497，浪尖压住 44px（12.5%） |
| 前景的海浪左边空了一块，位置不对 | 对推前景层用 `contain` 放进 390×154 盒子，而原图比例 900×398 → 实际只有 348px 宽，**左右各空 21px** | 盒子改为原图比例 `390×173`，满幅无缝 |

### 2.2 哈尔滨

| Owner 反馈 | 根因 | 处理 |
| --- | --- | --- |
| 内容单薄，需要加主体左右两边的地标点 | 轻量档只有教堂 + 冰雪大世界两层 | 新增 `l2 中央大街`（左后横带）+ `l3 防洪纪念塔`（右），地标选自 [cities-landmarks.md](../research/cities-landmarks.md) §14「左后中央大街楼群……防洪纪念塔柱廊做侧翼」 |
| 大教堂底部没有被冰雪大世界遮住 | 教堂底边 y=456，冰墙顶 y=474；且 `cover` 把冰塔尖顶裁平在 y=406 | 教堂下沉 38px；冰城堡盒子改为 390×220 并**右对齐**，放大 1.28×：中央冰塔错开教堂门廊，两座冰塔分列 x≈114–169 / 273–328，冰墙顶 y≈452 压住教堂底边 43px（13%） |

### 2.3 昆明

| Owner 反馈 | 根因 | 处理 |
| --- | --- | --- |
| 单薄 | 轻量档只有石林 + 牌坊水波 | 新增 `l2 西山龙门`（崖壁 + 月亮门，左）+ `l3 云大会泽院·银杏`（右），选自 cities-landmarks.md §12 |
| 主体底部要被前景遮住 | 石林底边 y=456，水面 y=473；牌坊屋顶被 `cover` 裁掉 22px | 石林下沉 38px；前景按原图比例 390×164 满幅（牌坊屋顶完整），水面压住石林 43px（13%） |
| （返工中发现） | 两座牌坊是**镂空**的：门洞以下到浪尖之间透空，中景底边若只藏在屋顶后会从门洞露出悬空边 | 西山龙门 / 云大底边压到 y≥466（浪尖以下），见 R4 |

### 2.4 广州

| Owner 反馈 | 根因 | 处理 |
| --- | --- | --- |
| 小蛮腰底部有点高，应该被前景挡住 | 主体顶到 y=93（贴着坐标条）、底边 y=460 仅被浪压 17px（5%） | 改用 `hero-tall` 盒子并下沉：顶边 y≈157、底边 y≈508，浪尖压住 35px（10%） |
| 猎德大桥不应遮住小蛮腰 | v2 把 `l3`（镇海楼 + 猎德桥）提到 `z-index:34`，压在主体之前 | 猎德桥退出画面；`l3` 换成 v1 镇海楼单体，`z-index` 回到 21（主体之后） |
| 镇海楼太小 | 显示高度仅 182px 且被桥切碎 | 镇海楼放大到 235px 高，落位右后 x≈212–385 |
| 五羊的羊头被裁掉 | L5 用 `cover` 放进 390×140：羊头顶在 y=359，盒子顶在 y=406，**顶部 50px 被裁** | 前景盒子改 390×230 左对齐，五羊放大 1.21× 且完整 |
| 没有北京的满屏效果 | 五羊仅 57px 高，骑楼带悬在 y=415 | 见上；骑楼带压到底边 y≈472 藏进浪里 |

### 2.5 深圳

| Owner 反馈 | 根因 | 处理 |
| --- | --- | --- |
| 很多楼挤到一起，应该拿最重点的地标拼在一起 | `l4_hero_v2` 是「平安 + 6 栋伴生楼」一体簇 | 主体换回 v1 **平安金融中心单体**；左 `地王大厦 + 市民中心屋顶`、右 `春笋`，共 4 个重点地标 |
| 春笋的图太丑 | `l3_mid_right_v2` 带大裙楼、网格变形 | 换回 v1 春笋（281×720，梭形菱形网格干净） |
| 左边背景横向的楼挡住了主体 | `l2` 市民中心被设成 `z-index:33`，压在主体之前 | 新合成 `l2_mid_left_v3`（地王在后、金色屋顶在前），`z-index` 回到 20 |
| （总口径） | 主体底边 y=458 与桥面 y=446 几乎平齐 | 平安下沉；深圳湾大桥盒子改 390×190 右对齐放大，桥下水面不透明线上移到 y≈462，压住主体底边 35px |

### 2.6 上海

| Owner 反馈 | 根因 | 处理 |
| --- | --- | --- |
| 主体太高了 | 东方明珠顶边 y=107，底边 y=459 仅被栏杆压 8px（2%） | 主体高度 356→336 并下沉：顶边 y≈163、底边 y≈495，外滩石栏压住 44px（13%） |
| 陆家嘴三件套挤到一起，天际线效果很差 | `l3_mid_right_v2` 被要求「聚拢交错」，三塔零缝隙且最右一栋出画 | 取消该中景；三件套放进远景天际线里**拉开间距、高低错落** |
| 背景不知道是什么，不如改成陆家嘴天际线 | `l1_far_v2` 是一条看不懂的低矮雾岸 | 新生成 `l1_far_v5` 陆家嘴天际线（无东方明珠，避免与主体重影），远景降饱和并把江水向下延展到石栏之后 |
| （返工中发现） | 外滩横带底边悬在 y=415，高于石栏 | 横带下移，底边 y≈477 藏进江堤 |

### 2.7 厦门

| Owner 反馈 | 根因 | 处理 |
| --- | --- | --- |
| 不够饱满、左右没有足够内容 | 轻量档只有八卦楼一层 | 新增 `l2 集美学村南薰楼`（燕尾脊，左）+ `l3 世茂双子塔`（右后），选自 cities-landmarks.md §13 |
| 主体太靠上 | 顶边 y=125，底边 y=457 高于浪尖 466 | 主体下沉 44px：顶边 y≈174、底边 y≈503，浪尖压住 49px（15%） |
| 主要的建筑把主体挡住了 | 双子塔被画进了**前景** `l5_fg`（z=40），压在八卦楼右半之前 | 前景换成无塔的 `l5_fg_v2`（环岛路海浪 + 两侧椰树）；双子塔单独成层退到主体右后方 |

---

## 3. 新增素材清单（全部为新增文件，旧 PNG 一字未动）

**生产链路**：image-gen MCP（`gpt-image-2` @ apilio，`quality=high`，SOP 锁定后端）→ 原图写入 `prototype/assets/_raw/zcode_*.png` → `scripts/cutout_pipeline.py` 抠图 → `#F7F1E3` 宣纸底目检。共调用生图 **8 张**，每批 3 / 3 / 2 并发，无 429/503。QA 拼图：`prototype/assets/qa_v3_seven_city_sheet.png`。

| # | 产物（新增） | 内容 | 色度幕 / 参数 | 输出 | 生图原图 |
| --- | --- | --- | --- | --- | --- |
| 1 | `shanghai/l1_far_v5.png` | 陆家嘴天际线（三件套分开、无东方明珠）+ 江水延展 | green `--bottom-anchor` → 降饱和 34% 向纸色靠拢 → 江水镜像延展 338 行（逐行均值去噪点） | 900×762 / 389 KB | `zcode_shanghai_l1_far_v3.png` |
| 2 | `harbin/l2_mid_left.png` | 中央大街四联欧式立面（雪檐 + 路灯 + 面包石） | green `--bottom-anchor` | 900×428 / 632 KB | `zcode_harbin_l2_mid_left.png` |
| 3 | `harbin/l3_mid_right.png` | 防洪纪念塔（圆柱 + 半圆柱廊） | green | 581×720 / 273 KB | `zcode_harbin_l3_mid_right.png` |
| 4 | `kunming/l2_mid_left.png` | 西山龙门（崖壁 + 月亮门 + 栈道 + 松） | magenta | 474×720 / 609 KB | `zcode_kunming_l2_mid_left.png` |
| 5 | `kunming/l3_mid_right.png` | 云大会泽院（红砖白柱）+ 金黄银杏 | green | 720×605 / 607 KB | `zcode_kunming_l3_mid_right.png` |
| 6 | `xiamen/l5_fg_v2.png`（+ `_left` / `_right`） | 环岛路三层海浪 + 沙滩 + 两侧椰树，中段留空 | magenta `--bottom-anchor --split-lr` | 900×338 / 260 KB | `zcode_xiamen_l5_fg_v2.png` |
| 7 | `xiamen/l2_mid_left.png` | 集美学村南薰楼（嘉庚建筑燕尾脊） | green | 325×720 / 291 KB | `zcode_xiamen_l2_mid_left.png` |
| 8 | `xiamen/l3_mid_right.png` | 世茂双子塔（双风帆 + 共用裙楼） | green | 373×720 / 290 KB | `zcode_xiamen_l3_mid_right.png` |
| 9 | `shenzhen/l2_mid_left_v3.png` | **派生合成**：地王大厦（v1 `l2_mid_left.png`）在后 + 市民中心大鹏屋顶（v2 `l2_mid_left_v2.png` 的实体 161 行）在前 | PIL 合成，未调用生图 | 900×691 / 275 KB | — |

**中间版（已落盘、未接入、保留备查）**：`shanghai/l1_far_v3.png`（已抠图未调色 900×424）、`shanghai/l1_far_v4.png`（调色 + 带噪点延展水带，720 KB 超出 SOP ≤650KB 体积线，故由 v5 取代）。按「禁止覆盖」铁律未删除。

**复用的既有素材（只改路径指向）**：深圳 `l4_hero.png`（v1 平安单体）、`l3_mid_right.png`（v1 春笋）；广州 `l3_mid_right.png`（v1 镇海楼单体）。

---

## 4. 层位标定（v3，`index.html` 与 `longscroll.html` 同段同步）

盒子里图片一律 `contain + center bottom`（前景 `cover` 除外）。停留态各层位移：L4 −13 / L5 −16 / L2 −10 / L3 −11 / L1 −6 px。

| 城市 | L1 远景 | L2 中景左 | L3 中景右 | L4 主体 | L5 前景 |
| --- | --- | --- | --- | --- | --- |
| 三亚 | 不变 | — | — | `top 154`（hero-tall 300×356） | 对推 `top 380 / h 173` |
| 哈尔滨 | 不变 | `-118, 335, 300×143` | `258, 324, 128×159` | `top 174`（hero-solo 294×336） | `top 347 / h 220`，`object-position: right bottom` |
| 昆明 | 不变 | `-42, 236, 158×240` | `140, 269, 250×210` | `top 174` | `top 378 / h 164` |
| 厦门 | 不变 | `-8, 231, 109×240` | `266, 233, 124×240` | `top 180` | 对推 `top 386 / h 147` |
| 上海 | `top 206 / h 330` | `-70, 372, 300×143` | 无（`l3: null`） | `45, 154, 300×336` | 不变 |
| 深圳 | 不变 | `-55, 285, 280×215`，`z 20` | `228, 251, 150×250` | `45, 154, 300×356` | `top 358 / h 190`，`object-position: right bottom` |
| 广州 | 不变 | `-45, 406, 200×87` | `212, 262, 173×235`，`z 21` | `45, 154, 300×356` | `top 334 / h 230`，`object-position: left bottom` |

**同时修改的通用样式**：`.pc-fg` / `.pc-fg-split` 底部渐隐由百分比（72%→100%）改为**固定 40px**（`#000 → calc(100%−40px)`，`0.45 → calc(100%−12px)`，`transparent`）。原因：前景盒子变高后百分比渐隐会把冰墙、五羊等实体一起渐隐掉；对原有 140px / 154px 盒子曲线与之前基本重合，其余 8 城无可见变化。

**标定时踩到的坑（供后续 Agent）**：`--bottom-anchor` 产出的部分横带 PNG **底部带透明留白**（上海外滩带 84px、广州骑楼带 46px、深圳市民中心带 165px、厦门新海浪 43px），`contain + center bottom` 会让可见内容比盒子底边高出一截。判断「底边是否藏进前景」必须用**可见内容底边**，不能看盒子底边。

**小玩意儿微动画同步调整**（`prototype/city-toys.js`）：广州塔尖星芒下移到新的小蛮腰塔尖、早茶蒸笼从五羊底座移到旅人右侧浪面；深圳星芒贴回平安塔尖；厦门钢琴音符随八卦楼下移 44px。

---

## 5. 验证记录

无头 Chrome（CDP，390×844）截图，全部零 console 报错：

- **停留态 p=0.48**：七城逐一核对 R1–R4；
- **停留区两端 p=0.34 / p=0.64**：各层漂移速率不同（L5 比 L4 多上移 5.6px、中景比 L4 少上移 5.6px），逐城确认主体底边全程被压住、中景底边无悬空；
- **像素级放大检查**：七城中景 / 主体底边区域 2.2× 放大，无悬空底边；
- **动效中间态**：p=0.08 入场分散态、p=0.20 / 0.26 聚拢中、p=0.74 退场、双城 0.86 重叠态（深圳→广州、哈尔滨→三亚）；
- **其余 8 城**（北京 / 杭州 / 武汉 / 重庆 / 成都 / 西安 / 南京 / 长沙）停留态无回归；
- **Mode B / Mode C** 抽查（昆明纬度尺版、深圳动机版）；
- **`longscroll.html`** 七城 + 北京 / 杭州对照。

截图留档：`.work/shots/v3a_*.png`（停留态首版）、`v3b_*.png`（其余 8 城回归 + 小玩意儿调整后）、`v3c_*.png`（中间态）、`v3ls_*.png` / `v3d_*.png`（longscroll 与 v5 复验）。

---

## 6. 对 v2 决策书结论的修订

| v2-upgrade-spec 原结论 | v3 修订 | 依据 |
| --- | --- | --- |
| 上海 `l3` 三件套「向中心聚拢、高低紧贴交错」 | 取消该中景，三件套移入远景天际线并拉开间距 | Owner：「三件套挤到一起，天际线的效果很差」 |
| 上海 `l1` 严禁出现东方明珠 / 三件套轮廓 | `l1` 仍无东方明珠，但**包含**三件套 | Owner：「把上海的背景改成陆家嘴天际线」 |
| 深圳 `l4` 平安 + 伴生楼群一体簇 | 回到平安单体 | Owner：「很多楼挤到了一起，应该拿最重点的地标」 |
| 深圳 `l2` 市民中心以 `z-index:33` 压在主峰左麓**之前** | 退到主体之后（`z-index:20`），并与地王合成为一张 | Owner：「左边背景横向的楼还挡住了主体」 |
| 广州 `l3` 桥面横穿叠加在广州塔底座之前（`z-index:34`） | 猎德桥退出画面，`l3` 回到主体之后 | Owner：「除了前景之外，不应该有别的东西挡住主体」 |
| 其余 12 城「首版效果认可度高，继续保留」 | 其中昆明 / 厦门 / 哈尔滨 / 三亚本次按 Owner 新反馈返工 | Owner 本次评审 |

---

## 7. 回滚方法

- **层位**：删除 `index.html` / `longscroll.html` 中「v3 构图返工」段，即回到 v2 层位（v2 段原样保留在上方）。
- **素材路径**：`cities-data.js` 与 `longscroll.html` 内联 `CITIES` 改回：上海 `l1_far_v2` + `l3_mid_right_v2`；深圳 `l2_mid_left_v2` / `l3_mid_right_v2` / `l4_hero_v2`；广州 `l3_mid_right_v2`；哈尔滨 / 昆明 / 厦门 `l2: null, l3: null`；厦门 `l5_fg(_left/_right)`。
- 渐隐改回百分比：`#000 72% / 0.45 88% / transparent`（`pc-fg`）与 `#000 78% / 0.4 92%`（`pc-fg-split`）。

---

## 8. 待 Owner 决定 / 遗留

1. **上海右侧中景为空**：按「三件套进远景」的方向，右侧 y≈200–430 目前只有远景天际线。如需再饱满，可按 cities-landmarks.md 建议加「武康大楼」作右侧生活感小景（需新增 1 张素材）。→ **✅ Owner 2026-12-17 采纳，v4 已落地**（`shanghai/l3_mid_right_v3.png`，见 [2026-12-17-owner-four-city-v4-revision.md](2026-12-17-owner-four-city-v4-revision.md) §2.1）。
2. **哈尔滨防洪纪念塔偏小**（128×159）：受「主体居中 + 不出画」限制，柱子须让开教堂右缘（x≈312）。若接受右侧出血 15px 可放大到 150 宽。→ **✅ Owner 2026-12-17 接受右侧出血，v4 放大到 188×233（出血 46px）**（见 v4 决策书 §2.3）。
3. **广州骑楼带**只在最左侧露出约 95px（被放大后的五羊遮挡）。若希望骑楼更明显，可换陈家祠单体（v1 `l2_mid_left.png`）或缩小五羊。→ **✅ Owner 2026-12-17 要求放大，v4 层位放大 1.8 倍（200→360 宽），素材未换**（见 v4 决策书 §2.2）。
4. **生成额度**：本次使用 image-gen MCP 8 张（quality=high），均为新增文件；如需对任一张迭代，请按 `_vN+1` 新增，勿覆盖。
5. **Ardot 落地**：七城新增 / 换用的素材尚未经 `ardot-local` MCP `upload_images` 置入画布，Phase 3 建稿时按本文件 §4 层位执行。

---

## 附录 A · 八张生图的 Subject 段提示词（两段锁死模板按 SOP 原样拼接，此处省略）

1. **shanghai l1**：wide panoramic Lujiazui skyline seen head-on from across the Huangpu River, ONE continuous horizontal paper band; dense row of modern skyscrapers in soft hazy slate-blue / blue-gray, low saturation, light values (atmospheric perspective); on the right half three supertalls clearly SEPARATED with visible gaps and staggered heights — Jin Mao Tower (tiered pagoda-like taper to slender spire), Shanghai World Financial Center (flat-topped prism with trapezoid aperture), Shanghai Tower (tallest, gently twisting rounded-triangle shaft); simpler mid-height towers between; low embankment with misty tree line; bottom 15% calm river-water band; skyline only in lower 55%; STRICTLY NO Oriental Pearl Tower, no spheres stacked on columns, no pink/magenta spheres. 1536×1024.
2. **harbin l2**：Central Street (哈尔滨中央大街) building fronts in winter; continuous horizontal row of 4 adjoining Art Nouveau / Baroque facades flat side by side, same scale, one straight ground line; warm cream, pale butter-yellow, soft ochre, light terracotta; 3–4 storeys, arched and rectangular window cutouts, cornices, wrought-iron balcony lines, one curved pediment, one rounded corner turret; NO church / onion domes, NO crosses; thin white snow-cap strips on every ledge; short ornate dark street lamps; bottom 8% warm-gray cobblestone band with repeating arc pattern; row spans full width edge to edge; buildings in lower 55%. 1536×1024.
3. **harbin l3**：Harbin Flood Control Memorial Tower (哈尔滨防洪纪念塔); one tall slender round fluted stone column with simple capital on a 5-step light-gray granite base, crowned by a ring of small plain relief plaques and a smooth rounded crest; behind its lower third a semicircular Roman colonnade of 9 evenly spaced classical columns with continuous entablature; warm light-gray, cream, pale stone; thin white snow-cap strips; NO figures, NO statues, NO inscriptions; column height ≈ 2.2× colonnade; 3:4 portrait. 1024×1536.
4. **kunming l2**：Western Hills Dragon Gate (昆明西山龙门); one tall steep limestone cliff mass, irregular jagged top, diagonal strata; pale warm-gray, light ochre, soft terracotta; carved into the upper cliff a small Chinese stone gateway and pavilion with dark teal glazed-tile upturned roof, vermilion-brown lattice doors, one round moon-gate cutout; narrow plank walkway with railing below the gate; pine trees as layered deep-green paper clusters; NO people, NO inscriptions; 3:4 portrait. 1024×1536.
5. **kunming l3**：Huize Building of Yunnan University (云南大学会泽院) under golden ginkgo; two-storey terracotta red-brick academic hall (#B5533C / #C4644F) with white stone trim, central portico of 6 white classical columns, white-framed rectangular windows, gray slate hip roof; broad 4-step stone staircase; tall ginkgo trees with layered golden-yellow canopies (#E3B04B / #F0C878) and falling leaves; foliage golden yellow / amber / ochre only, absolutely NO green, NO grass; 3:4 portrait. 1024×1536.
6. **xiamen l5**：Island Ring Road seashore (环岛路·椰风寨) as a wide horizontal band spanning full width; three stacked layers of curling ocean waves in azure / sky / deep blue (#2F86A6 family) with crisp white foam crests, long horizontal S-curves edge to edge; pale sand-gold beach along the bottom; 3 coconut palms at the far left edge and 3 at the far right edge, arching trunks, feathery fronds in deep / olive green; middle third kept low and open — no tall elements, buildings, towers or boats; top 45% empty. 1536×1024.
7. **xiamen l2**：Nanxun Building of Jimei School Village (集美学村南薰楼), Jiageng-style "Western suit with a Chinese hat"; slender terracotta red-brick tower (#B5533C / #C4644F) with white granite trim, 7 storeys of arched window cutouts, corner pilasters, thin white balcony bands, rising from a wider 3-storey podium with arched colonnade; crowned by a Chinese pavilion roof with dramatically upturned swallow-tail ridge ends, deep indigo-teal glazed tiles, small finial; absolutely NO green, NO plants; 3:4 portrait. 1024×1536.
8. **xiamen l3**：Xiamen Shimao Twin Towers (厦门世茂双子塔); two tall slender sail-shaped glass towers side by side with a narrow gap, each tapering toward the top with one gently curved convex edge and one straight edge, fine vertical white fin lines over light silver-blue glass (#A9CBE0 / #7FB3D5 / #DCEBF5), slim curved ribbon cap; rising from one low shared white podium; no other buildings, boats, waves or plants; 3:4 portrait. 1024×1536.
