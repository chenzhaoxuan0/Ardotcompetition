# 决策同步书：深圳 v5 实拍重构——不用 AI 生图，改用实拍原图本机加工（2026-12-17）

> **决策来源**：Owner 2026-12-17 对 v4 深圳的反馈（原话）：「深圳的效果还是很差，找一下春笋大厦的无版权原图，用原图来加工吧，不要用生成的图了，另外可以用深圳的新地标，比如深圳湾文化广场，目前这个椰子树不行，不算是深圳」
> **执行**：ZCode，2026-12-17
> **适用对象**：本工作区全部协作 Agent
> **关联铁律**：[AGENTS.md](../../AGENTS.md) 铁律一（素材只新增不覆盖）、铁律三（决策落盘）、铁律五（不调用付费 API：本轮零生图调用）
> **范围**：只动深圳的 L4 主体与 L2 左后两层；其余层（L1 远景、L3 春茧、L5 深圳湾大桥）与其余 14 城不变。

---

## 1. Owner 意图 → 处理

| Owner 要求 | 处理 | 结果 |
| --- | --- | --- |
| 春笋找无版权原图，用原图加工，不用生成图 | 在 Wikimedia Commons 找可免费使用的实拍照片，写本机加工脚本（Python / OpenCV，零 AI、零付费 API）抠形 + 纸雕化 | `shenzhen/l4_hero_v4.png`（136×720 / 118.5KB），真实比例：**高≈底宽 4.3 倍** |
| 椰子树不算深圳，换成新地标如深圳湾文化广场 | 同一流程，从夜景实拍提取文化广场标志性的白色「巨石」壳体 | `shenzhen/l2_mid_left_v5.png`（661×349 / 125.4KB）；`l2_mid_left_v4.png`（椰树栈道）停用留档 |

v4 的 AI 生成版春笋 `l4_hero_v3.png`（高≈底宽 5.8 倍）与更早的 v1（≈3 倍）都偏离真实比例，这是「不像」的根源。

## 2. 图源与授权（⚠️ 需 Owner 知悉）

Commons 上春笋的白天高清照**只有 CC BY-SA 4.0**；CC0 仅有 Tellowo 的夜景糊图（1280px，塔身约 130×690px 且虚焦），无法做主体。Unsplash 脚本访问 401、Pexels 有人机验证、网页搜索工具配额耗尽，未能找到其他宽松授权的白天照。

| 产物 | 来源（Wikimedia Commons） | 作者 | 授权 | 对原图做了什么 |
| --- | --- | --- | --- | --- |
| `l4_hero_v4.png` 春笋 | [File:China Resources Headquarters 2019.jpg](https://commons.wikimedia.org/wiki/File:China_Resources_Headquarters_2019.jpg)（5010×3444，2019-07-04，隔深圳湾长焦拍摄） | Nord794ub | **CC BY-SA 4.0** | 裁切、逐行抠出塔身轮廓、色阶量化（7 阶）、左亮右暗纸面受光、纸纹；去掉天空 / 邻楼 / 树；底部 250px（画面里被前景遮住）用立面带纵向延伸补齐 |
| `l2_mid_left_v5.png` 文化广场巨石 | [File:深圳湾文化广场.jpg](https://commons.wikimedia.org/wiki/File:%E6%B7%B1%E5%9C%B3%E6%B9%BE%E6%96%87%E5%8C%96%E5%B9%BF%E5%9C%BA.jpg)（4032×3024，夜景） | NAN LIU | **CC BY-SA 4.0** | 裁切、按亮度提取白色巨石壳体轮廓、色阶量化（4 阶）、提亮为纸白、纸纹；去掉黑夜 / 树 / 灯杆 / 眩光 / 车辆；被树遮挡的下半部按壳体自身颜色补全 |

- CC BY-SA 4.0 要求：**署名作者、注明是否修改、派生 PNG 以 CC BY-SA 4.0 分发**。放进整幅长卷属于「汇编」，不要求整幅作品同授权，但这两个 PNG 文件本身受此约束。
- **待 Owner 决定**：① 接受 CC BY-SA 4.0（参赛时在作品说明里署名）；② 换图源——Owner 自拍 / 公司实拍，或找到 CC0 / CC BY 的白天照，替换 `prototype/assets/_raw/photo/` 下的原图后按同一配方重跑（春笋 1 条命令；文化广场需按新图微调控制点）。
- 原图存于 `prototype/assets/_raw/photo/`（已在 `.gitignore` 范围内，不入库）；授权与图源同时登记在 [scripts/papercut_recipes/README.md](../../scripts/papercut_recipes/README.md)。

## 3. 加工流程（新工具，可复用于其他城市）

**脚本**：[`scripts/photo_to_papercut.py`](../../scripts/photo_to_papercut.py)；**配方**：[`scripts/papercut_recipes/`](../../scripts/papercut_recipes/)（`shenzhen_hero_v4.json`、`shenzhen_plaza_v5.json`）。

1. **轮廓提取 · `mode: outline`（春笋）**：按配方先验控制点，在每行 ±28px 窗口内由外向内扫到首个「连续 2px 暗于该行自适应天空阈值」处；与先验偏差 >14px 的命中（邻楼、暗云）剔除后按行插值；Savitzky–Golay 平滑（塔尖 31 / 下段 101 窗）；宽度自上而下单调不减保护；解析法逐像素覆盖率生成抗锯齿 alpha。实测 1922 行中左缘 1488 行、右缘 1577 行直接命中，其余插值。
2. **轮廓提取 · `mode: bright`（文化广场，夜景）**：亮度阈值 75 取亮部（天空 27–42、壳体 96–175），折缝暗线切开的块按面积合并；每列取最上方亮像素作上缘 → 上缘到贝塞尔底边整列填充。
3. **纸雕化**：双边滤波压平照片噪声、保留肋柱/折缝 → k-means 色阶量化（Lab）→ 明度提升（`lift`）→ 左亮右暗 → 细纸纹。
4. 文化广场取色只采「亮、在树线之上、不在灯杆/眩光排除区」的真实建筑面积；树线以下整列取树线处的量化色，避免底边出现树影暗带。

## 4. 层位（v5 段，`index.html` 与 `longscroll.html` 同段同步；停留态 p≈0.48 实测）

```css
/* 主体盒子沿用 v3：left 45 / top 154 / 300×356 */
.city-scene[data-city="shenzhen"] .layer-l2 { left: -90px; top: 294px; width: 300px; height: 159px; z-index: 20; }
.city-scene[data-city="shenzhen"] .layer-l2 .pc-mid { transform: none; }   /* 取消 v4 椰树带用的水平镜像 */
```

| 层 | 素材 | 屏上内容 | 与前景关系 |
| --- | --- | --- | --- |
| L4 春笋 | `l4_hero_v4.png` | x 156–229，y 141–495 | 桥面（437–447）压住底部 ≈45px（13%） |
| L2 文化广场巨石 | `l2_mid_left_v5.png` | x −87–207，y 287–440 | 左端出血；底边 440 藏在桥面（434–443）之后；顶部露出在桥塔顶（345）之上 |
| L3 春茧 / L5 大桥 | 不变 | — | — |

数据切换：`prototype/cities-data.js` 与 `longscroll.html` 内联 `assets`：深圳 `l4` → `l4_hero_v4.png`、`l2` → `l2_mid_left_v5.png`。文案与小玩意儿未改（塔尖微光仍贴塔尖）。

## 5. 验证

- 无头 Chrome 390×844，**22 张截图零 console 报错**：深圳入场（p=0.15）/ 停留区两端（0.34 / 0.64）/ 停留（0.48）/ 退场（0.80）、长卷 `?p=0.48|0.15`、其余 14 城停留态回归、Mode C 深圳。拼图 `.work/v5/strip_shenzhen.png`、`.work/v5/g_reg.png`。
- 入场态巨石底边是一条完整弧线，单独看也像一颗完整的卵石；退场态层间分离与其他城市一致。
- 轮廓校验图（红线叠加原图）：`.work/v5/hero_v4_check.jpg`（塔尖 / 中段 / 右侧暗云段 / 左侧邻楼段全部贴合）、`.work/v5/plaza_v5_check.jpg`。
- QA 拼图：`prototype/assets/qa_v5_shenzhen_photo.png`（前后对比 + 两张原图 + 新旧素材）。
- 回归中看到上海前景 / 武康大楼层位与昆明、哈尔滨色值有变化，是其他 Agent 的未提交改动（「上海 P0-2 层位修复」等），非本轮所致，本轮提交不包含。

## 6. 新增 / 停用素材（全部为新增文件，旧 PNG 一字未动）

| 文件 | 类型 | 尺寸 / 体积 | 状态 |
| --- | --- | --- | --- |
| `prototype/assets/_raw/photo/shenzhen_chunshun_commons_Nord794ub_CC-BY-SA-4.0.jpg` | 实拍原图 | 5010×3444 / 3457.6KB | 来源 |
| `prototype/assets/_raw/photo/shenzhen_bay_culture_plaza_commons_NAN_LIU_CC-BY-SA-4.0.jpg` | 实拍原图 | 4032×3024 / 1822.4KB | 来源 |
| `prototype/assets/cities/shenzhen/l4_hero_v4.png` | 成品（实拍派生） | 136×720 / 118.5KB | 在用 |
| `prototype/assets/cities/shenzhen/l2_mid_left_v5.png` | 成品（实拍派生） | 661×349 / 125.4KB | 在用 |
| `prototype/assets/qa_v5_shenzhen_photo.png` | QA 拼图 | 1600×900 | 留档 |
| `scripts/photo_to_papercut.py`、`scripts/papercut_recipes/*` | 代码 | — | 入库 |

停用留档：`l4_hero_v3.png`（AI 春笋）、`l4_hero_v3b.png`（AI 备选）、`l2_mid_left_v4.png`（椰树栈道）。

## 7. 回滚

删除两个原型里的「v5 深圳实拍重构」段，并把 `cities-data.js` / `longscroll.html` 内联 `assets` 的深圳 `l4` 退回 `l4_hero_v3.png`、`l2` 退回 `l2_mid_left_v4.png`。

## 8. 遗留 / 待 Owner 决定

1. **授权**：见 §2——接受 CC BY-SA 4.0 并署名，还是换图源重跑。
2. 巨石颜色在浅蓝背景上对比偏柔（现 L≈190–225）；如需更立体可把 `lift` 调回 `gain 0.5 / lift 128`（会更灰更重），或给该层单独加一层极淡描边。
3. 文化广场目前只取了「巨石」壳体，下方的波浪形白色檐带与暖光洞穴开口未入画（在画面里会被桥面遮住）。若想强调，可再派生一张含檐带的横带版。
4. Ardot 落地、Ardot 画布：同 v4 决策书 §8。

---

> **后续修订**：Owner 复看后认为 v5 巨石「看着就是一坨烟雾」、右侧春茧看不出是什么。L2 / L3 已被 [2026-12-18-shenzhen-abstract-v6.md](2026-12-18-shenzhen-abstract-v6.md) 取代（`l2_mid_left_v5` 与 `l3_mid_right_v3` 停用留档；本文 §8 第 2、3 条遗留随之解决）。L4 春笋 `l4_hero_v4` 与授权事项（§2、§8 第 1 条）继续有效。
