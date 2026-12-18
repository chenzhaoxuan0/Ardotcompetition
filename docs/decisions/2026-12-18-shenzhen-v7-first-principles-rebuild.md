# 决策同步书：深圳 v7 底层视觉与页面全量重构（2026-12-18）

> **决策来源**：Owner 2026-12-18 评审反馈「深圳原型表现很差，需从底层原理对主视觉、左右配饰、前景与远景做整页重构」及三项架构拍板
> **适用对象**：本工作区全部协作 Agent（Antigravity / ZCode / MCode / Manager Bot）
> **关联铁律**：严格遵守 [AGENTS.md](../../AGENTS.md) 铁律一（**素材绝对禁止覆盖、仅以新增版本添加**）、铁律二（代码专用 Git）、铁律三（决策落盘）、铁律五（零额外付费 API：使用内置 `image-generator` + 本机 `scripts/cutout_pipeline.py`）
> **范围**：仅重构 `shenzhen` 全五层（`L1–L5`）、旅伴落位 `spot` 与 `L6.5` 微动画点位；其余 14 城及旧版 PNG（v1–v6）一字节未动，全部保留留档供回滚。

---

## 1. 底层四因诊断（为何此前 v1–v6 越修越违和）

1. **媒介与工艺撕裂**：其余 14 城统一为「3D 多层特种卡纸纸雕」，而深圳 v6 混拼了实拍色阶抠图（`L4` 春笋，像冷灰剪报贴纸）、OpenCV 纯扁平矢量块（`L2/L3`）与插画风 `L1/L5`，三套媒介天生割裂。
2. **冷暖色彩与明暗失衡**：`L1` 冷蓝 + `L4` 暗冷灰 + `L3` 惨白蓝 + `L5` 亮青蓝，整屏缺失暖色焦点，丢失了 [city-landmarks.json](../research/city-landmarks.json) 定义的「木棉红 / 落日金」暖调呼吸感。
3. **几何剪影与负空间失衡**：文化广场（低矮有机白石）与春茧（4.5:1 扁平壳体）在侧位里缺乏一秒可辨的建筑剪影轮廓，上半区左右大块空洞，春笋显得孤立；且旧 `l1_far` 左半区重复画了迷你平安天际线、正中有一座深蓝高山压暗了春笋塔尖对比度。
4. **L5 前景结构性穿帮**：旧 `l5_fg_v3` 左侧高耸桥塔同时与 `L2` 中景和旅人 `spot.x=60` 碰撞，桥下透明空洞导致中景难以遮底，且抹除原白弧后右侧桥墩留下断裂悬浮痕迹。

---

## 2. Owner 拍板的新五层底层架构

- **几何三原形 + 暖冷破局（全套统一 3D 多层特种卡纸纸雕工艺）**：
  - **`L4` 主视觉（竖峰）**：华润大厦「春笋」`l4_hero_v5.png`（参考实拍 `Nord794ub` 照片严格锁真实比例，暖象牙白 + 夕阳香槟金斜光 + 两条琥珀暖窗带 + 双层圆弧石材裙房台基）。
  - **`L2` 左中景（横翼）**：深圳市民中心「大鹏展翅」`l2_mid_left_v7.png`（鎏金波浪展翅大屋顶 + 木棉朱红中央立面 + 象牙白/深湾蓝灰柱廊 + 四级宽阶台基，打破全冷蓝单调）。
  - **`L3` 右中景（圆环）**：欢乐港湾「湾区之光」摩天轮 `l3_mid_right_v5.png`（珍珠白与香槟金双环 + 24 舱体 + A 型支架与沿海台基，轮内扇形真镂空透出远景与宣纸底）。
  - **`L1` 远景**：大南山薄雾远岭 + 暖杏霞云 + 远景低对比度深圳湾大桥细弧 `l1_far_v2.png`（删去旧版重复摩天楼群，上半区 50% 纯净留白让春笋尖顶清晰弹出）。
  - **`L5` 前景**：100% 实心深圳湾三层纸雕叠浪 + 滨海栈道白石栏杆 + 两侧低位勒杜鹃暖红花簇 `l5_fg_v4.png`（零桥下透空缝、零高塔碰撞、零绿叶溢色）。

---

## 3. 新增版本资产台账（旧 PNG 一字节未动）

| 层级 | 新增成品路径（在用） | 尺寸 / 体积 | 原图存档（`_raw`） | 抠图与质检结果 |
| --- | --- | --- | --- | --- |
| `L1` | `prototype/assets/cities/shenzhen/l1_far_v2.png` | `900×256` / `261.3 KB` | `prototype/assets/_raw/shenzhen_v7_l1_far.jpg` | `--mode green --bottom-anchor`，边缘绿溢 0 px，底边无透明空行 |
| `L2` | `prototype/assets/cities/shenzhen/l2_mid_left_v7.png` | `720×225` / `215.8 KB` | `prototype/assets/_raw/shenzhen_v7_l2_mid_left.jpg` | `--mode green`，边缘绿溢 0 px |
| `L3` | `prototype/assets/cities/shenzhen/l3_mid_right_v5.png` | `648×720` / `573.9 KB` | `prototype/assets/_raw/shenzhen_v7_l3_mid_right.jpg` | `--mode green`，边缘绿溢 0 px，轮内圆盘真透明率 45.6% |
| `L4` | `prototype/assets/cities/shenzhen/l4_hero_v5.png` | `312×720` / `157.7 KB` | `prototype/assets/_raw/shenzhen_v7_l4_hero.jpg` | `--mode green`，边缘绿溢 0 px，裙房台基完整 |
| `L5` | `prototype/assets/cities/shenzhen/l5_fg_v4.png` | `900×291` / `475.6 KB` | `prototype/assets/_raw/shenzhen_v7_l5_fg.jpg` | `--mode green --bottom-anchor`，边缘绿溢 0 px，底边无透明空行 |
| QA | `prototype/assets/qa_v7_shenzhen_rebuild.png` | `1800×1520` | — | v6 vs v7 + 五态 + 长卷 + 北上广哈横排对比 + 5 层原貌 |

- **停用留档（仅在代码配置中取消引用，文件全部保留）**：`l1_far.png`、`l2_mid_left_v6.png`、`l3_mid_right_v4.png`、`l4_hero_v4.png`、`l5_fg_v3.png` 及更早版本。

---

## 4. 代码层位与坐标同步（`index.html` 与 `longscroll.html` 完全一致）

```css
/* ====== v7 深圳底层重构（2026-12-18）====== */
.city-scene[data-city="shenzhen"] .layer-l1 { left: 0; top: 252px; width: 390px; height: 190px; }
.city-scene[data-city="shenzhen"] .layer-l2 { left: 0; top: 372px; width: 236px; height: 78px; z-index: 20; }
.city-scene[data-city="shenzhen"] .layer-l2 .pc-mid { transform: none; }
.city-scene[data-city="shenzhen"] .layer-l3 { left: 194px; top: 258px; width: 180px; height: 202px; z-index: 21; }
.city-scene[data-city="shenzhen"] .layer-l3 .pc-mid { transform: none; }
.city-scene[data-city="shenzhen"] .layer-l4 { left: 45px; top: 144px; width: 300px; height: 356px; z-index: 30; }
.city-scene[data-city="shenzhen"] .layer-l5 { left: 0; top: 438px; width: 390px; height: 128px; z-index: 40; }
.city-scene[data-city="shenzhen"] .layer-l5 .pc-fg { object-position: center bottom; }
```

- **`prototype/cities-data.js`**：深圳 `assets` 五层路径切换为上述 v7 文件；旅伴站位 `spot` 调整为 `{ x: 268, y: 422 }`（立于右侧滨海栈道、摩天轮 A 字支架前方空隙，完全不挡市民中心金红中央大拱与春笋主峰）。
- **`prototype/longscroll.html`**：内联 `CITIES.shenzhen.assets` 同步切换为上述 v7 五层，CSS 段与 `index.html` 完全同步。
- **`prototype/city-toys.js`**：春笋塔尖闪烁点贴回 `(195, 46)` 并改为夕阳暖金 `#F6D58E`；前景波脊补充 3 处轻柔夕阳波光闪烁点 `(98, 382)`、`(212, 396)`、`(318, 386)`。

---

## 5. 实机验证记录与后续注记

- **无头 Chrome `390×844 @2x` 实机验证**（`file:///` 离线直开）：
  - `prototype/index.html` 深圳五态（`p=0.15 / 0.34 / 0.48 / 0.64 / 0.80`）+ 上海/广州/哈尔滨/北京停留态横排对比；
  - `prototype/longscroll.html?city=shenzhen&p=0.48` 与 `p=0.15`；
  - **实测结果**：`Console/Page errors: 0`、`Broken images: 0`；停留区（`p=0.34..0.64`）L5 栈道浪线稳稳压住 L4 底部约 16%，L2/L3 底边全程藏入实心前景之后，摩天轮右缘留白完整不触滚动条，市民中心左翼不裁边，远景大桥与山影透过摩天轮辐条清晰可见。
- **回滚方法**：删除 `index.html` 与 `longscroll.html` 中「v7 深圳底层重构」CSS 块，将 `cities-data.js` 与 `longscroll.html` 深圳 `assets` 改回 v6 路径（`spot` 退回 `{ x: 60, y: 416 }`），将 `city-toys.js` 深圳段退回旧坐标即可。
- **遗留协同注记**：`docs/design-tokens.json` 与 `docs/design-tokens.md` 中的深圳层位参数及素材列表当前仍为其他 Agent 先前生成的版本，待负责 `scripts/generate_design_tokens.py` 的流程统一刷新即可。

---

## 6. v7.1 修订：市民中心按实拍原图还原重制 + 远景换回 `l1_far.png`（2026-12-18）

> **Owner 反馈**：① v7 市民中心（`l2_mid_left_v7.png`）屋顶偏中式黄顶，不够还原实景特征；② `l1_far_v2.png` 远景元素过少，换回原深圳湾图 `l1_far.png`（层次更丰富）。

### 6.1 市民中心实拍参照与新增素材
- **实拍参考图**：[docs/assets/references/shenzhen/civic-center-ref.jpg](../../docs/assets/references/shenzhen/civic-center-ref.jpg)（含北向正立面莲花山视角 `1920×1080` 裁切 + 日间俯视 `1280×794` 裁切），核对确认实景核心特征为：**流线型天蓝「大鹏展翅」曲屋顶（含翼面采光口） + 左侧斜顶红方塔 + 右侧暖黄圆柱塔 + 中央大跨度开阔门洞 + 白色 V 形斜撑与水平网格翼楼**。
- **新增成品**：`prototype/assets/cities/shenzhen/l2_mid_left_v8.png`（`720×181` / `146.4 KB`，原图归档 `prototype/assets/_raw/shenzhen_v8_l2_mid_left.jpg`），`--mode green` 抠图后边缘绿溢残留 `0 px`、中央门洞真透明率 `98.3%`。
- **停用留档**：`l2_mid_left_v7.png`、`l1_far_v2.png`（文件原样在盘保留供对比/回滚）。

### 6.2 原型层位与实机核验
- **资产切换**：`prototype/cities-data.js` 与 `prototype/longscroll.html` 深圳 `l1` 换回 `assets/cities/shenzhen/l1_far.png`（`900×272`），`l2` 切换为 `assets/cities/shenzhen/l2_mid_left_v8.png`。
- **CSS 精校（`index.html` 与 `longscroll.html` 同步）**：
  - `.city-scene[data-city="shenzhen"] .layer-l1 { left: 0; top: 152px; width: 390px; height: 276px; }`
  - `.city-scene[data-city="shenzhen"] .layer-l1 .pc-far { object-position: 30% bottom; }`
  - `.city-scene[data-city="shenzhen"] .layer-l2 { left: -4px; top: 364px; width: 240px; height: 82px; z-index: 20; }`
  - 其余 `L3 / L4 / L5 / spot / toy` 沿用 v7 定稿。
- **实机验证**：无头 Chrome `390×844 @2x` 截取 `index.html` 深圳五态与 `longscroll.html`（`p=0.48 / 0.15`），`Console/Page errors: 0`、`Broken images: 0`；市民中心中央门洞透出远景深圳湾水面并自然没入前景栈道，左翼尖与双塔结构清晰完整。QA 拼图：[prototype/assets/qa_v7_1_shenzhen_civic_and_bg.png](../../prototype/assets/qa_v7_1_shenzhen_civic_and_bg.png)。
- **回滚**：在 `index.html` 与 `longscroll.html` 中把深圳 `l1 / l2` CSS 退回 v7 段，并将 `cities-data.js` / `longscroll.html` `l1` 改回 `l1_far_v2.png`、`l2` 改回 `l2_mid_left_v7.png`。

---

## 7. v7.2 精修：市民中心放大少遮挡 + 前景轻盈亲水栈道 + 摩天轮去金调色（2026-12-18）

> **Owner 反馈**：① 市民中心在左侧再放大、减少遮挡；② 前景护栏太厚重，保留海浪与勒杜鹃并将护栏替换为轻盈海岸要素；③ 湾区之光摩天轮过金显土豪，调为现代清透质感。

### 7.1 新增版本资产（零覆盖旧 PNG）
- **`L3` 摩天轮去金调色**：基于 `l3_mid_right_v5.png` 使用 CIELAB 精准色彩重映射脚本（`.work/v7/recolor_ferris_v6.py`，100% 保留透明镂空与卡纸明暗纹理）生成 `prototype/assets/cities/shenzhen/l3_mid_right_v6.png`（`648×720` / `531.7 KB`），将金黄轮圈/支架转为建筑珍珠银白，轿厢窗转为清透冰蓝。
- **`L5` 轻盈海岸前景**：参照 `shenzhen_v7_l5_fg.jpg` 重制并抠图生成 `prototype/assets/cities/shenzhen/l5_fg_v5.png`（`900×248` / `406.2 KB`，原图 `_raw/shenzhen_v7_2_l5_fg.jpg`），完整保留 3–4 层立体纸雕叠浪与双角勒杜鹃，将厚重石柱护栏替换为极轻盈现代的弧形暖白亲水栈道边线（边缘绿溢 `0 px`，底边无透明空行）。
- **停用留档**：`l3_mid_right_v5.png`、`l5_fg_v4.png`（均原封保留）。

### 7.2 原型层位与实机核验
- **资产切换**：`prototype/cities-data.js` 与 `prototype/longscroll.html` 深圳 `l3` 切换为 `l3_mid_right_v6.png`、`l5` 切换为 `l5_fg_v5.png`。
- **CSS 精校（`index.html` 与 `longscroll.html` 同步）**：
  - `.city-scene[data-city="shenzhen"] .layer-l1 { left: 0; top: 152px; width: 390px; height: 288px; }`
  - `.city-scene[data-city="shenzhen"] .layer-l2 { left: -68px; top: 365px; width: 340px; height: 88px; z-index: 20; }`（v7.2.1 终定：市民中心再放大至 `340px` 宽并左移 `left: -68px`，红方塔 + 蓝拱 + 黄圆塔完全落在春笋左缘 `163px` 之外且留出 ~10px 呼吸空隙，同时底边在 `p=0.34..0.64` 全程藏入 `L5` 轻盈栈道之后零露底）
  - `.city-scene[data-city="shenzhen"] .layer-l5 { left: 0; top: 446px; width: 390px; height: 118px; z-index: 40; }`
- **实机验证**：无头 Chrome `390×844 @2x` 截取五态与 `longscroll.html`（`Console/Page errors: 0`、`Broken images: 0`），QA 拼图保存至 [prototype/assets/qa_v7_2_shenzhen_polish.png](../../prototype/assets/qa_v7_2_shenzhen_polish.png) 与 [prototype/assets/qa_v7_2_1_shenzhen_civic_scale.png](../../prototype/assets/qa_v7_2_1_shenzhen_civic_scale.png)。
- **回滚**：在 `index.html` 与 `longscroll.html` 退回 v7.1 CSS 段，并将 `cities-data.js` / `longscroll.html` 的 `l3 / l5` 退回 `l3_mid_right_v5.png` / `l5_fg_v4.png`。


