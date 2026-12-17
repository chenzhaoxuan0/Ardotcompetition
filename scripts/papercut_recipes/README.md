# 实拍 → 纸雕：配方目录（papercut_recipes）

本目录是「实拍 → 纸雕」两套**本机**工具的配方（零 AI 生图、零付费 API，只用 Python + OpenCV）。

- Owner 2026-12-17：深圳不再用 AI 生图，「找可免费使用的实拍原图，在本机加工」→ 有了 ① **照片派生**工具。
- Owner 2026-12-18：夜景抠出的文化广场巨石「看着就是一坨烟雾」，「找一下图，再把这个图抽象一下」→ 有了 ② **矢量抽象**工具。

| 工具 | 做什么 | 适合 |
| --- | --- | --- |
| [`../photo_to_papercut.py`](../photo_to_papercut.py) | 从照片**像素**抠形 + 色阶量化 + 纸纹（成品是照片的派生） | 白天、背景干净、自身结构清楚的竖向主体（春笋） |
| [`../papercut_abstract.py`](../papercut_abstract.py) | 先从照片**量出轮廓**，再按控制点逐层画成矢量纸片：平面色 + 定向明暗 + 左上受光高光 / 右下暗边 + 纸纹 | 夜景、需要把「主体 + 檐带 / 开口 / 台基」整套画出来才读得出是建筑的地标；任何想画干净、边缘锐利的地标 |

```bash
# ① 照片派生
python scripts/photo_to_papercut.py scripts/papercut_recipes/<recipe>.json --out prototype/assets/cities/<city>/<file>.png --check .work/check.jpg
# ② 矢量抽象
python scripts/papercut_abstract.py scripts/papercut_recipes/<recipe>.json --out prototype/assets/cities/<city>/<file>.png --check .work/check.jpg
```

## 配方清单与图源授权

> ⚠️ **授权须知**：下表实拍图均为 **CC BY-SA 4.0**（署名—相同方式共享）。由照片像素派生的 PNG（春笋 `l4_hero_v4`）是「改编材料」，**必须署名、并以 CC BY-SA 4.0 分发**；把它们放进整幅长卷属于「汇编」，不要求整幅作品同授权，但 PNG 文件本身受此约束。矢量抽象稿（文化广场 v6、春茧 v4）是按实拍量形后重画的纸片，不含照片像素，本仓库按同一标准保守处理（同样署名）。参赛前请 Owner 确认赛事是否接受，或替换为 CC0 / 自拍图源后重跑配方。

| 配方 | 工具 | 产物 | 来源（Wikimedia Commons） | 作者 | 授权 | 本地原图 / 参考 |
| --- | --- | --- | --- | --- | --- | --- |
| `shenzhen_hero_v4.json` | ① | `shenzhen/l4_hero_v4.png`（春笋，主体，在用） | [File:China Resources Headquarters 2019.jpg](https://commons.wikimedia.org/wiki/File:China_Resources_Headquarters_2019.jpg)（5010×3444，2019-07-04） | Nord794ub | CC BY-SA 4.0 | `_raw/photo/shenzhen_chunshun_commons_Nord794ub_CC-BY-SA-4.0.jpg` |
| `shenzhen_plaza_v5.json` | ① | `shenzhen/l2_mid_left_v5.png`（文化广场巨石，**v6 停用**：Owner 评价像一坨烟雾） | [File:深圳湾文化广场.jpg](https://commons.wikimedia.org/wiki/File:%E6%B7%B1%E5%9C%B3%E6%B9%BE%E6%96%87%E5%8C%96%E5%B9%BF%E5%9C%BA.jpg)（4032×3024，夜景） | NAN LIU | CC BY-SA 4.0 | `_raw/photo/shenzhen_bay_culture_plaza_commons_NAN_LIU_CC-BY-SA-4.0.jpg` |
| `shenzhen_plaza_v6.json` | ② | `shenzhen/l2_mid_left_v6.png`（文化广场抽象稿：巨石 + 树冠带 + 草坡 + 波浪檐 + 暖光拱洞，**在用**） | 同上一张（巨石顶部轮廓 36 点逐点量取；台基结构另参考 [File:深圳湾文化广场 1.jpg](https://commons.wikimedia.org/wiki/File:%E6%B7%B1%E5%9C%B3%E6%B9%BE%E6%96%87%E5%8C%96%E5%B9%BF%E5%9C%BA_1.jpg)） | NAN LIU | CC BY-SA 4.0 | 同上 + `_raw/photo/shenzhen_bay_culture_plaza_stones_commons_NAN_LIU_CC-BY-SA-4.0.jpg` |
| `shenzhen_cocoon_v4.json` | ② | `shenzhen/l3_mid_right_v4.png`（春茧抽象稿：菱形网格壳 + 屋顶椭圆开口 + 前缘飘带，**在用**） | [File:Shenzhen BaySports Center Exterior（east）.jpg](https://commons.wikimedia.org/wiki/File:Shenzhen_BaySports_Center_Exterior%EF%BC%88east%EF%BC%89.jpg)（4000×2250，2020-12-18） | Charlie fong | CC BY-SA 4.0 | `_raw/photo/shenzhen_chunjian_commons_Charlie_fong_CC-BY-SA-4.0.jpg` |

## ① 配方字段（`photo_to_papercut.py`）

**通用**：`source` 原图路径；`crop` `[x0,y0,x1,y1]`（原图坐标）；`mode`：`outline`（白天、背景为天空的竖向建筑）或 `bright`（夜景、被灯打亮的浅色建筑）；`quantize.k` 色阶数；`paper_light` 左亮右暗幅度；`grain` 纸纹强度；`out_height` / `out_width` 目标边长；`pad` 留白。

**`mode: outline`**：`tip` 塔尖点；`rows` 参与吸附的行范围；`left` / `right` 先验控制点 `[[x,y],…]`；`snap_window` 吸附半窗；`edge_blur` 亮度图模糊；`max_dev` 命中与先验的最大偏差（超过视为邻楼/暗云剔除）；`smooth_window` / `smooth_window_top` 下段 / 塔尖段平滑窗；`extend_px` 底部直线延伸高度、`extend_band_px` 用于延伸的立面带高度。

**`mode: bright`**：`bright.threshold` 亮部阈值；`roi` 建筑所在多边形；`bottom` 建筑底边（二次贝塞尔 3 点）；`known_bottom` 「真实建筑面积」的下界（树线，二次贝塞尔）；`known_threshold`；`exclude` 不取色的矩形 / 圆（灯杆、眩光）；`fill_sigma`；`lift.{gain,lift,chroma}` 明度提升为纸白的参数。

## ② 配方字段（`papercut_abstract.py`）

**量形怎么做**：先在原图上用「亮度阈值 + 形态学开运算去细线（灯杆 / 拉线）+ 取最大连通块 + 每列最高点」得到轮廓点（脚本见决策书 §3），再按同一比例尺把檐带 / 拱洞 / 树带的高度从照片像素换算到层位框像素；配方里的 `pts` 就是换算后的显式控制点，换图源时重新量一遍再覆盖这组数即可。

**通用**：`canvas {w, h, ss}` 画布像素（ss 超采样倍数，默认 4；画布宽高比 = 层位框宽高比，因为原型用 `contain` + 底部居中）；`paper {grain, light, seed}` 纸纹强度 / 左亮右暗幅度；`shapes` 按叠放顺序，每个元素是一张纸片：

- 几何：`ellipse [cx,cy,rx,ry]` | `rect [x0,y0,x1,y1]` | `pts [[x,y],…]` + `closed`（Catmull-Rom 样条平滑）| `parts [ {…}, … ]`（并集）
- `stroke {width}`：画线而不是填充
- `fill "#RRGGBB"`；`opacity`
- `shade {p0, p1, from, to}`：沿 p0→p1 的线性亮度倍率
- `curve {width, amount}`：边缘内侧压暗（体块转折）
- `rim {width, light, dark}`：左上内高光 / 右下内暗边（对应 `docs/design-tokens.md` 的 `paperEdgeSpec`，不描黑边）
- `shadow {dx, dy, blur, alpha}`：只压暗下层纸片的软影（不扩大画布；原型 `.pc-mid` 自带 CSS drop-shadow，外投影不要烘焙）
- `clip` / `exclude`：用其他纸片的 `id` 作遮罩裁切 / 挖掉
- `lattice {bbox, spacing, angle, width, bow?, bow_cx?, bow_hw?, phase?}`：两组平行线组成的菱形网格（`clip` 到本纸片）

**层位约束**：中景画布底边在「未位移态」要落到 y ≥ 453（390×844 基准），入场 / 退场全程才会被前景横条压住（L5 位移恒为 L2 的 1.5 倍，只要零位移时不露底，其余状态都不露）。

## 改动记录须注明（CC BY-SA 4.0 要求「标明是否做过修改」）

- 春笋 `l4_hero_v4`：由原图**裁切、抠出建筑轮廓、色阶量化、提亮、加纸纹**而来，去除了天空、邻楼与树；底部被前景遮住的部分用立面带纵向延伸补齐。
- 文化广场 v5（已停用）：裁切、按亮度提取巨石、色阶量化、提亮、加纸纹；被树遮挡的下半部按壳体自身颜色补全。
- 文化广场 v6 / 春茧 v4（矢量抽象稿）：**不含照片像素**。巨石顶部轮廓按实拍逐点量取；树冠、草坡、波浪檐、拱洞、栏杆、网格、椭圆开口、飘带按实拍结构与同一比例尺重画；颜色与明暗为纸雕化设定，春茧高宽比由真实约 4–5:1 夸张为约 2.2:1。
