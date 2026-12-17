# 《城市多层纸雕素材生产指南 & 批量执行 SOP》

> **状态**：✅ 15 城首版 73 张透明 PNG 已全量接入原型；**2026-12-16 最新返工决策见 [docs/decisions/2026-12-16-v2-upgrade-spec.md](decisions/2026-12-16-v2-upgrade-spec.md)**（上海/深圳/广州 v2 构图重构清单）；**2026-12-16 晚 Owner 七城构图评审返工（v3）见 [docs/decisions/2026-12-16-owner-seven-city-v3-composition.md](decisions/2026-12-16-owner-seven-city-v3-composition.md)**（三亚/哈尔滨/昆明/厦门/上海/深圳/广州——主体居中、底部被前景压住 10%–18%、中景不挡主体且底边藏进前景；新增 8 张生图 + 2 张派生，台账见 §3.1）；**2026-12-17 Owner 四城 v4 修订见 [docs/decisions/2026-12-17-owner-four-city-v4-revision.md](decisions/2026-12-17-owner-four-city-v4-revision.md)**（上海右侧加武康大楼、广州骑楼带放大、哈尔滨纪念塔放大出血、深圳改还原版春笋 + 横向地标春茧 / 海滨栈道；新增 5 张生图 + 1 张派生前景，台账见 §3.1）；**2026-12-17 深圳改用实拍原图本机加工（v5，零 AI 生图）见 [docs/decisions/2026-12-17-shenzhen-photo-derived-v5.md](decisions/2026-12-17-shenzhen-photo-derived-v5.md)**（工具 `scripts/photo_to_papercut.py`，图源为 CC BY-SA 4.0，须署名）；**2026-12-18 深圳中景两层改「实拍量形 → 矢量抽象」（v6）见 [docs/decisions/2026-12-18-shenzhen-abstract-v6.md](decisions/2026-12-18-shenzhen-abstract-v6.md)**（工具 `scripts/papercut_abstract.py`，文化广场 / 春茧重画，零 AI 生图）
> **⚠️ 最高红线（见 [AGENTS.md](../AGENTS.md)）**：**本项目下任何素材只能以新增版本文件方式添加（如 `l4_hero_v2.png`、`l1_far_v2.png`），绝对禁止覆盖或删除已有 PNG！** 切换版本只改 `prototype/cities-data.js` 中的路径指向。
> **用途**：供后续所有执行 Agent（Antigravity / ZCode / MCode / Manager Bot）按统一标准批量生产剩余城市的分层纸雕素材，确保全 15 城 70+ 张素材**风格 100% 像同一位纸艺大师用同一把刻刀裁出**、零绿边/品红边残留，并能直接热接入 [prototype/index.html](../prototype/index.html) 与 Ardot 画布。
> **配套工具**：[scripts/cutout_pipeline.py](../scripts/cutout_pipeline.py)（本机已验：`PIL` / `numpy` / `cv2` 全部就绪）
> **数据唯一源**：[docs/research/city-landmarks.json](research/city-landmarks.json) 与 [docs/city-design-principles.md](city-design-principles.md)

---

## 1. 四步工业化生产闭环（每张素材标准链路）

```text
Step 1 查表取材        Step 2 色度键生图            Step 3 自动透明抠图             Step 4 宣纸底 QA & 接入
city-landmarks.json →  套用标准英文 Prompt DNA  →  scripts/cutout_pipeline.py  →  --qa 核查零毛边
+ 本指南 §3 选色表      (绿幕 #00FF00 或 品红 #FF00FF)  (自动去溢色 + 智能裁边 + @2x)   写入 prototype/assets/cities/{id}/
                                                                                    同步 Ardot upload_images 分层置入
```

---

## 2. 铁律级风格锁死 Prompt DNA（禁止随意改写）

每张素材的生图提示词由 **4 段** 拼装而成，其中 **【Craft Style Lock】** 与 **【Background Cutout Lock】** 两段必须**逐字复用**，严禁换画风词（否则不同城市放在同一条长卷里会明显割裂）：

### 2.1 必须原样复用的两段锁死模板

```text
[CRAFT STYLE LOCK]
Masterpiece contemporary Chinese layered paper-cut craft illustration (多层特种卡纸纸雕艺术), flat orthographic front-elevation view (zero 3D perspective distortion), crafted from 3-5 stacked sheets of thick matte textured cotton cardstock paper with crisp razor-sharp knife-cut edges, subtle matte paper fiber grain, delicate internal layered paper depth shadows strictly INSIDE the silhouette cast from top-left 45-degree lighting, clean geometric simplification with 1 focal zone of delicate hollow-out architectural cutouts. Zero black cartoon outlines, zero glossy 3D plastic, zero neon blur/glow, zero text, zero watermark.
```

- **当该城采用绿幕（`mode = green`）时拼入**：
```text
[BACKGROUND CUTOUT LOCK - GREEN]
CRITICAL BACKGROUND FOR CUTOUT: Isolated completely over a 100% FLAT, UNIFORM, SOLID PURE BRIGHT CHROMA GREEN (#00FF00) background. ABSOLUTELY NO green color spill on the paper, NO drop shadow cast onto the green background, NO gradient, NO vignette, NO border, NO text.
```

- **当该城采用品红幕（`mode = magenta`）时拼入**：
```text
[BACKGROUND CUTOUT LOCK - MAGENTA]
CRITICAL BACKGROUND FOR CUTOUT: Isolated completely over a 100% FLAT, UNIFORM, SOLID PURE BRIGHT CHROMA MAGENTA (#FF00FF) background. ABSOLUTELY NO pink/magenta tint on the paper, NO drop shadow cast onto the magenta background, NO gradient, NO vignette, NO border, NO text.
```

### 2.2 六类图层的构图规格与纵横比

| 图层 ID | 角色 | 生图比例 | 构图铁律 | 抠图参数 |
| --- | --- | --- | --- | --- |
| `l1_far.png` | 远层山脊 / 天际线 | **16:9 横幅** | 淡雅低饱和空气透视色；主体占画面下 `55%`，顶部留 `45%` 纯色度空天空 | `--bottom-anchor`（最大边 900px） |
| `l2_mid_left.png` | 中景左配角地标 | **3:4 竖幅** | 居中孤立单体，四边留充足空边（绝不切边）；明度比 `L4` 浅 1 档 | 默认自动裁边（最大边 720px） |
| `l3_mid_right.png` | 中景右配角地标 | **3:4 竖幅** | 同上，与 `L2` 形成高低/形态错落 | 默认自动裁边（最大边 720px） |
| `l4_hero.png` | **主锚点 C 位地标** | **3:4 竖幅** | 居中孤立单体，四边留充足空边；本城明度最实、细节糖点最丰富（70/25/5） | 默认自动裁边（最大边 720px） |
| `l5_fg.png` | 前景基底（城墙/波浪/大桥/石梯） | **16:9 横幅** | 占据画面下 `50%–55%`，上沿为精致轮廓线，上方留 `45%` 纯色度空区 | `--bottom-anchor`（若需左右对推入场再加 `--split-lr`） |
| `l6_fly.png` | 飞行活气符号（可选，0–1 个） | **4:3 横幅** | 极简精致单体（如索道轿厢、红嘴鸥、白鸽、柳叶），四边大留白，**不画贯穿画面的细长绳线**（绳线由 SVG 渲染） | 默认自动裁边 |

---

## 3. 全 15 城色度键选色表与生产总台账（Asset Manifest）

> **选色铁律（绝不靠猜）**：
> - 凡包含**青绿 / 松绿 / 竹影 / 椰林 / 草坡 / 荷叶**的城市 → 锁定 **`magenta`（`#FF00FF`）**；
> - 凡以**红 / 橙 / 棕 / 蓝 / 灰 / 冰蓝 / 樱花粉**为主的城市 → 锁定 **`green`（`#00FF00`）**（特别注意：武汉樱花粉严禁用品红幕，必须用绿幕！）。

### 3.1 总体进度与全 15 城台账

| 优先级 | 城市 ID | 城市 | 档位 | 主纸色 | 锁定 Chroma | 前景拆分 | 目标分层清单与当前状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **样板标杆** | `hangzhou` | 杭州 | 深度 | `#3F8B7F` 黛青 | `magenta` | ✅ `--split-lr` | ✅ `l1_far` ✅ `l2_mid_left` ✅ `l3_mid_right` ✅ `l4_hero` ✅ `l5_fg`（+左右拆分） **（5/5 满配完工）** |
| **P0 补齐** | `beijing` | 北京 | 深度 | `#A8382B` 宫墙红 | `green` | 否 | ✅ `l1_far` ✅ `l2_mid_left`（故宫角楼） ✅ `l3_mid_right`（天安门纯建筑无像无字） ✅ `l4_hero` ✅ `l5_fg` **（5/5 满配完工）** |
| **P0 补齐** | `chongqing` | 重庆 | 深度 | `#D9832E` 洪崖暖橙 | `green` | 否 | ✅ `l1_far` ✅ `l2_mid_left`（李子坝轻轨穿楼） ✅ `l3_mid_right`（朝天门来福士） ✅ `l4_hero` ✅ `l5_fg` ✅ `l6_fly` **（6/6 满配完工）** |
| **P1 深度** | `shanghai` | 上海 | 深度 | `#234A6E` 外滩雾蓝 | `green` | 否 | ✅ `l1_far`（浦江远岸） ✅ `l2_mid_left`（外滩万国建筑群立面） ⤵ `l3_mid_right`（陆家嘴三件套；**v3 停用**，三件套并入远景） ✅ `l4_hero`（东方明珠） ✅ `l5_fg`（外滩石堤与黄浦江波） ✅ `l2_mid_left_v2`（外滩暖石横带） ✅ **`l3_mid_right_v3`（武康大楼 + 金黄梧桐，v4 新增在用，画面右侧）** ✅ **`l1_far_v5`（陆家嘴天际线 + 江水延展，v3 在用；`_v3` / `_v4` 为未接入中间版）** **（5/5 满配完工）** |
| **P1 深度** | `chengdu` | 成都 | 深度 | `#C63A2F` 红墙朱砂 | `magenta` | 否 | ✅ `l1_far`（川西远山薄雾） ✅ `l2_mid_left`（宽窄巷子川西门头） ✅ `l3_mid_right`（安顺廊桥） ✅ `l4_hero`（竹影红墙与剪纸大熊猫） ✅ `l5_fg`（武侯祠红墙与竹叶基底） **（5/5 满配完工）** |
| **P1 深度** | `xian` | 西安 | 深度 | `#465B6B` 古城青灰 | `green` | 否 | ✅ `l1_far`（秦岭远山） ✅ `l2_mid_left`（西安钟楼） ✅ `l3_mid_right`（大唐不夜城飞檐灯廊） ✅ `l4_hero`（大雁塔七层方塔） ✅ `l5_fg`（永宁门明城墙青砖垛口） **（5/5 满配完工）** |
| **P1 深度** | `guangzhou` | 广州 | 深度 | `#C63C2F` 木棉暖红 | `green` | 否 | ✅ `l1_far`（白云山远影） ✅ `l2_mid_left`（陈家祠岭南灰塑镬耳墙） ✅ `l3_mid_right`（镇海楼红楼，**v3 在用**） ✅ `l4_hero`（广州塔小蛮腰网格镂空） ✅ `l5_fg`（珠江水波与五羊剪影） ✅ `l2_mid_left_v2`（岭南骑楼横带，v3 在用，v4 层位放大 1.8 倍） ✅ `l4_hero_v2`（银白小蛮腰，v3 在用） ⤵ `l3_mid_right_v2`（镇海楼 + 猎德大桥；**v3 停用**，桥不得遮主体） **（5/5 满配完工）** |
| **P1 深度** | `nanjing` | 南京 | 深度 | `#4F7F52` 紫金松绿 | `magenta` | 否 | ✅ `l1_far`（紫金山苍翠远岭） ✅ `l2_mid_left`（鸡鸣寺药师佛塔） ✅ `l3_mid_right`（南京长江大桥双桥头堡） ✅ `l4_hero`（中山陵蓝瓦祭堂与长石阶） ✅ `l5_fg`（秦淮河画舫与明城墙） **（5/5 满配完工）** |
| **P1 深度** | `changsha` | 长沙 | 深度 | `#B8392E` 橘洲橘红 | `green` | 否 | ✅ `l1_far`（岳麓山秋枫远岭） ✅ `l2_mid_left`（爱晚亭重檐八角亭） ✅ `l3_mid_right`（杜甫江阁） ✅ `l4_hero`（天心阁古城楼飞檐） ✅ `l5_fg`（湘江夜波与橘子洲岸） **（5/5 满配完工）** |
| **P1 深度** | `shenzhen` | 深圳 | 深度 | `#2378A0` 深湾晴蓝 | `green` | 否 | ✅ `l1_far`（大南山与海湾远影） ✅ **`l4_hero_v4`（春笋·实拍 Commons / Nord794ub / CC BY-SA 4.0 派生，v5 在用，主体，真实比例高≈底宽 4.3 倍）** ✅ **`l2_mid_left_v6`（深圳湾文化广场抽象稿·巨石 + 树冠带 + 草坡 + 波浪檐 + 暖光拱洞，实拍量形 / NAN LIU / CC BY-SA 4.0，v6 在用）** ⤵ `l2_mid_left_v5`（夜景抠图巨石；**v6 停用**，Owner：像一坨烟雾） ⤵ `l4_hero_v3` / `_v3b`（AI 春笋；**v5 停用**，比例失真 5.8 倍） ⤵ `l2_mid_left_v4`（深圳湾公园海滨栈道，`magenta`；**v5 停用**，Owner：椰树不算是深圳） ✅ **`l3_mid_right_v4`（春茧抽象稿·菱形网格壳 + 屋顶椭圆开口 + 前缘飘带，实拍量形 / Charlie fong / CC BY-SA 4.0，v6 在用）** ⤵ `l3_mid_right_v3`（AI 春茧；**v6 停用**，只露出约 45px 读不出） ✅ **`l5_fg_v3`（深圳湾大桥，派生自 v2 去掉重复小白弧，v4 在用）** ⤵ `l2_mid_left`（地王大厦双尖塔；**v4 停用**） ⤵ `l3_mid_right`（旧春笋；**v4 停用**，不还原） ⤵ `l4_hero`（平安金融中心；**v4 停用**，不要三座高楼） ⤵ `l5_fg`（深圳湾海面与春茧白弧，停用） ⤵ `l5_fg_v2`（深圳湾大桥斜拉弧，v3 在用） ⤵ `l2_mid_left_v2` / `l2_mid_left_v3`（市民中心 / 地王 + 市民中心合成；**v4 停用**） ⤵ `l4_hero_v2` / `l3_mid_right_v2` **（5/5 满配完工）** |
| **P2 轻量** | `wuhan` | 武汉 | 轻量 | `#E39AA9` 樱花粉 | **`green`** ⚠️ | 否 | ✅ `l1_far`（蛇山龟山远影） ✅ `l4_hero`（黄鹤楼五层金顶飞檐） ✅ `l5_fg`（武汉长江大桥双层钢梁与江波） ✅ `l6_fly`（樱花花瓣） **（4/4 满配完工）** |
| **P2 轻量** | `kunming` | 昆明 | 轻量 | `#6F7B76` 滇池灰青 | `magenta` | 否 | ✅ `l1_far`（西山睡美人远影） ✅ `l4_hero`（云南石林层叠剑峰） ✅ `l5_fg`（滇池碧波与金马碧鸡坊剪影） ✅ `l6_fly`（红嘴鸥群） ✅ **`l2_mid_left`（西山龙门崖壁，v3 新增，`magenta`）** ✅ **`l3_mid_right`（云大会泽院 + 银杏，v3 新增，`green`）** **（v3 起升为 6/6，含左右配角）** |
| **P2 轻量** | `xiamen` | 厦门 | 轻量 | `#B5533C` 闽南红砖 | `green` | ✅ `--split-lr` | ✅ `l1_far`（鼓浪屿日光岩远礁） ✅ `l4_hero`（鼓浪屿红砖八卦楼穹顶） ⤵ `l5_fg`（环岛路海浪 + 双子塔；**v3 停用**，双子塔不得在前景遮主体） ✅ **`l5_fg_v2`（无塔海浪 + 两侧椰树，v3 新增在用，`magenta` `--split-lr`，+左右拆分）** ✅ **`l2_mid_left`（集美学村南薰楼，v3 新增）** ✅ **`l3_mid_right`（世茂双子塔，v3 新增）** **（v3 起升为 5/5）** |
| **P2 轻量** | `harbin` | 哈尔滨 | 轻量 | `#6BAED3` 冰城冰蓝 | `green`（`l4_hero` 用 `magenta`） | 否 | ✅ `l1_far`（雪原远林） ✅ `l4_hero`（圣·索菲亚大教堂绿红洋葱头穹顶，已按提醒用 `magenta`） ✅ `l5_fg`（冰雪大世界冰雕城墙与雪丘） ✅ **`l2_mid_left`（中央大街欧式立面横带，v3 新增，`green` `--bottom-anchor`）** ✅ **`l3_mid_right`（防洪纪念塔，v3 新增，`green`；v4 层位放大 1.47 倍并右侧出血）** **（v3 起升为 5/5）** |
| **P2 轻量** | `sanya` | 三亚 | 轻量 | `#2A8C72` 热带翠绿 | `magenta` | ✅ `--split-lr` | ✅ `l1_far`（南山与海平线） ✅ `l4_hero`（南山海上观音纯白庄严剪纸像） ✅ `l5_fg`（亚龙湾三层翡翠海浪与椰林剪影，+左右拆分） **（3/3 满配完工；v3 仅调层位，素材未变）** |

> ⚠️ **哈尔滨特别提醒**：圣·索菲亚大教堂穹顶为标志性复古绿铜顶，因此 `harbin/l4_hero` 请用 **`magenta`（`#FF00FF`）**，其余冰蓝/红砖层用 `green`！每次生图前花 3 秒核对“画面中是否出现绿色”，有绿就切品红。

---

## 4. 可直接复制的 P0 剩余 4 张样板提示词（额度刷新后立刻跑）

1. **`beijing/l2_mid_left.png`（故宫角楼，green）**
   > Generate a single high-craft layered paper-cut architectural asset for Beijing's midground-left landmark: Forbidden City Corner Tower (故宫角楼). Subject: iconic intricate multi-eaved cross-ridge watchtower roof with warm antique gold trim (#D9A441), medium palace terracotta-red walls (#C4644F, #A8382B) with crisp arched gallery cutouts, sitting on a palace red-stone bastion. Flat orthographic front-elevation view, centered with generous clean margin on all 4 sides, 3:4 portrait. + `[CRAFT STYLE LOCK]` + `[BACKGROUND CUTOUT LOCK - GREEN]`
2. **`beijing/l3_mid_right.png`（天安门纯建筑，green）**
   > Generate a single high-craft layered paper-cut architectural asset for Beijing's midground-right landmark: Tiananmen Gate Tower (pure traditional architecture ONLY — STRICTLY NO portraits, NO banners, NO slogans, NO Chinese text). Subject: horizontal double-eaved golden-tiled palace roof (#D9A441) above a crimson timber hall and terracotta-red wall (#C4644F, #B04939) pierced by 5 crisp arched tunnel cutouts, flanked by two slender cream marble Huabiao columns (#F2EAD8). Centered with generous margin on all 4 sides, 3:4 portrait. + `[CRAFT STYLE LOCK]` + `[BACKGROUND CUTOUT LOCK - GREEN]`
3. **`chongqing/l2_mid_left.png`（李子坝轻轨穿楼，green）**
   > Generate a single high-craft layered paper-cut architectural asset for Chongqing's midground-left landmark: Liziba Monorail Passing Through Residential Building (重庆李子坝轻轨穿楼). Subject: terraced hillside apartment tower in warm apricot-ochre matte cardstock (#E5A25C, #D48A42) with crisp window cutouts, a dark arched railway tunnel cutout (#6E3812) through the middle floors, and a sleek cream (#F7F1E3) and vermilion-red (#C83E2B) monorail train nose emerging cleanly out to the left. Centered with generous margin on all 4 sides, 3:4 portrait. + `[CRAFT STYLE LOCK]` + `[BACKGROUND CUTOUT LOCK - GREEN]`
4. **`chongqing/l3_mid_right.png`（朝天门来福士，green）**
   > Generate a single high-craft layered paper-cut architectural asset for Chongqing's midground-right landmark: Raffles City Chaotianmen (重庆朝天门来福士). Subject: 4 sleek curved sail-shaped skyscrapers rising symmetrically side by side in warm sand-amber and champagne-ochre cardstock (#E5A25C, #CFA06E, #B87435), crowned across their upper curve by the iconic horizontal warm-ivory skybridge conservatory (#F7F1E3). Centered with generous margin on all 4 sides, 3:4 portrait. + `[CRAFT STYLE LOCK]` + `[BACKGROUND CUTOUT LOCK - GREEN]`

---

## 5. 一键抠图与 QA 质检命令

拿到生图原图（无论 `.jpg` 还是 `.png`）后，直接调用仓库内的 [scripts/cutout_pipeline.py](../scripts/cutout_pipeline.py)：

```powershell
# 1) 建筑单体抠图（L2 / L3 / L4 / L6）
python scripts/cutout_pipeline.py --in <raw_path> --out prototype/assets/cities/<city_id>/l4_hero.png --mode green

# 2) 宽幅远景 / 前景抠图（L1 / L5，保满幅宽度与底边）
python scripts/cutout_pipeline.py --in <raw_path> --out prototype/assets/cities/<city_id>/l1_far.png --mode magenta --bottom-anchor

# 3) 水平对推前景（杭州/厦门/三亚 L5，自动额外输出 _left.png 和 _right.png）
python scripts/cutout_pipeline.py --in <raw_path> --out prototype/assets/cities/<city_id>/l5_fg.png --mode magenta --bottom-anchor --split-lr

# 4) 每完成 1–2 座城市，跑一次 #F7F1E3 暖宣纸底全量 QA 拼图检查边缘零毛边
python scripts/cutout_pipeline.py --qa prototype/assets/cities --qa-out prototype/assets/qa_contact_sheet.png
```

### 质检通过标准（4 条必须全过）
1. **轮廓 1 秒可辨**：在 `qa_contact_sheet.png` 缩略图下不看文字即可认出对应地标；
2. **零色度边缘残留**：放在 `#F7F1E3` 暖宣纸底上，外轮廓与拱门/栏杆镂空处无肉眼可见的绿边或品红边；
3. **四边完整不裁切**：主体建筑 `L2/L3/L4` 顶部宝顶、飞檐尖角与底部台基完整无截断；
4. **体积轻量化**：单张透明 PNG ≤ 650 KB（脚本已自动缩至 Retina 720px / 900px 档位）。

---

## 6. 实机踩坑与多 Agent 并行纪律

0. **生图后端（owner 过审锁定）**：生图后端 = image-gen MCP（gpt-image-2 @ apilio.ai 中转，quality=high），2026-12-16 owner 过审锁定。
1. **严格控并发，避免触发限流**：调用生图工具时**每批最多并行 2–3 张**，不要一次性并发 8–10 张（实测突发 8+ 并发会触发 `HTTP 503` 无容量，且容易在短时间内打满 5 小时配额 `HTTP 429`）。
2. **轻微 3/4 角度的务实验收**：如 `chongqing/l4_hero.png`（洪崖洞）出现轻微 3/4 建筑角度，只要底边完整可被 `L5` 前景压住、纸雕材质一致、轮廓极有冲击力，即判通过，不要为追求数学级 0° 反复重试烧光生图额度。
3. **原型热接入方式**：生成并抠好 `beijing/l2_mid_left.png` 等图后，只需把 [prototype/index.html](../prototype/index.html) 中 `REAL_ASSETS` 对应的 `null` 改成 `'assets/cities/beijing/l2_mid_left.png'` 即可立刻生效。
4. **Ardot 正式画布落地（Phase 3 / 4）**：
   - 比赛硬性要求为**图层拆分的完整设计稿，整图不受理**；
   - 因此**绝不允许把整座城市合成 1 张图放进 Ardot**，必须通过 `ardot-local` MCP 的 `upload_images`（单次最多 20 张）将每城的 `l1_far.png`、`l2_mid_left.png`、`l3_mid_right.png`、`l4_hero.png`、`l5_fg.png`、`l6_fly.png` 分别作为**独立语义命名图层**置入 `city/{id}/l1-far-backdrop` … `city/{id}/l6-flying-motif` Frame 中，并配合原生矢量 `L0.5` 轨迹线、`L5.5` 矢量纸偶组件、`L7` 原生文本层与 Design Tokens 变量体系。
5. **构图四铁律（2026-12-16 Owner 七城评审后新增，详见 [decisions/2026-12-16-owner-seven-city-v3-composition.md](decisions/2026-12-16-owner-seven-city-v3-composition.md) §1）**：主体居中；主体底部必须被前景横条压住 10%–18%；除前景外任何中景不得遮挡主体（中景 z 固定 20/21）；中景可见底边必须藏到前景不透明线以下（镂空门洞、桥下、栏杆缝后方同样算）。生图时就要为「中景底边能被前景盖住」留出高度，不要生成「悬浮单脚」的构图。
6. **`--bottom-anchor` 产物的底部透明留白坑**：部分横带原图底部带极淡半透明像素，抠图后 `getbbox()` 把画布撑到原图底边，于是 PNG 底部出现成片全透明行（实测：上海外滩带 84px、广州骑楼带 46px、深圳市民中心带 165px、厦门环岛路海浪 43px）。用 `contain + center bottom` 时可见内容会比盒子底边高出一截——判断「底边是否藏进前景」必须按**可见内容底边**算，不能按图片底边算（测量脚本思路见决策书 §2）。
7. **地标还原度与「横带重复」坑（2026-12-17 四城 v4 修订后新增，详见 [decisions/2026-12-17-owner-four-city-v4-revision.md](decisions/2026-12-17-owner-four-city-v4-revision.md)）**：① Owner 点名「要还原」的地标（如深圳春笋），纯文字 prompt 要把比例数字写死（如「高约为底宽 6 倍」「针尖塔顶」），并同时用 `edit_image` 带参考照片出一版对照，择优接入、另一版按 `_vNb` 留档；② 画面含椰树 / 草坪 / 绿植的层必须用 `magenta`，并在 prompt 里写死「零粉 / 紫 / 桃 / 暮色」；③ 新加的中景若与某张前景里「烘死」的元素重复（如深圳 `l5_fg_v2` 右下角自带的小白弧 vs 新春茧），应**派生一张新前景**（新增文件）把重复元素抹掉，不要靠层位硬躲；④ 横带类中景（栈道 / 骑楼）左右两端可以出血，但其截断端要藏到主体或旅伴之后。
8. **实拍原图本机加工（2026-12-17 Owner 指示「不要 AI 生图」后新增，详见 [decisions/2026-12-17-shenzhen-photo-derived-v5.md](decisions/2026-12-17-shenzhen-photo-derived-v5.md)）**：① 工具 `scripts/photo_to_papercut.py` + `scripts/papercut_recipes/*.json`（配方含图源、授权、控制点、风格化参数），零 AI、零付费 API；② 图源优先 Wikimedia Commons（公开 API 免 key：`commons.wikimedia.org/w/api.php`，注意限流 429），**授权要分清**：CC0 / PD 可直接用，CC BY 需署名，CC BY-SA 的派生 PNG 必须同授权——春笋白天高清照目前只有 CC BY-SA 4.0；③ 塔身类用 `mode: outline`（逐行吸附天空阈值，先验控制点必须用**真实裁切坐标**，别拿显示坐标当裁切坐标——本轮因此返工一次），夜景亮建筑用 `mode: bright`；④ 真实地标先从原图量比例再决定层位（春笋实为高≈底宽 4.3 倍，不是 AI 图的 5.8 倍）。
9. **实拍量形 → 矢量抽象（2026-12-18 Owner 指出夜景抠图「像一坨烟雾」后新增，详见 [decisions/2026-12-18-shenzhen-abstract-v6.md](decisions/2026-12-18-shenzhen-abstract-v6.md)）**：① 夜景照片直接按亮度抠，只能得到一团没有结构的软块——地标要读得出是建筑，得把「主体 + 檐带 / 开口 / 台基 / 树带」整套画出来；② 工具 `scripts/papercut_abstract.py`：先用阈值 + 开运算从原图量出轮廓点（巨石 36 点，开运算负责去掉灯杆拉线），再按同一比例尺换算檐带 / 拱洞 / 树带高度，配方里写显式控制点，渲染成平面色纸片（左上受光高光 / 右下暗边遵循 `paperEdgeSpec`，不描黑边；外投影交给原型 CSS，不烘焙）；③ 长而矮的地标（春茧真实约 4–5:1）放进 150px 宽的侧位只剩二十来像素高，要按可读性适当夸张（此处 2.2:1）并抬到前景横条之上；④ 中景画布底边在未位移态要落到 y≥453（L5 位移恒为中景的 1.4–1.5 倍，零位移不露底则全程不露底）；⑤ 换一侧放之前先在运行时试拍对比——本轮「广场放右侧」左半边失衡，弃用。
