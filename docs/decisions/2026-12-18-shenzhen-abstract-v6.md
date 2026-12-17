# 决策同步书：深圳 v6 抽象重做——文化广场不再像烟雾、右侧春茧重做（2026-12-18）

> **决策来源**：Owner 2026-12-18 对 v5 深圳的反馈（原话）：「1. 找一下深圳湾文化广场的图，再把这个图抽象一下，现在这个看着就是一坨烟雾。2. 其次，深圳右边的这个是什么东西也没看出来，这个地标可能也有问题。」
> **执行**：ZCode，2026-12-18
> **适用对象**：本工作区全部协作 Agent
> **关联铁律**：[AGENTS.md](../../AGENTS.md) 铁律一（素材只新增不覆盖）、铁律三（决策落盘）、铁律五（不调用付费 API：本轮零生图调用）
> **范围**：只动深圳的 L2（左后）与 L3（右后）两层；L1 远景、L4 春笋 `l4_hero_v4`、L5 深圳湾大桥与其余 14 城不变。
> **上一版**：[2026-12-17-shenzhen-photo-derived-v5.md](2026-12-17-shenzhen-photo-derived-v5.md)

---

## 1. 问题诊断

| 层 | v5 现状（Owner 原话） | 根因 |
| --- | --- | --- |
| L2 文化广场 `l2_mid_left_v5` | 「一坨烟雾」 | 从夜景照片按亮度只抠了最上面那块巨石：灰、软、边缘毛糙，没有檐带 / 拱洞 / 树带，读不出是建筑 |
| L3 春茧 `l3_mid_right_v3` | 「是什么东西也没看出来」 | AI 图被塞进 242×60 的框、水平镜像，静止态只露出约 45px，又和同色的大桥融在一起；春茧真实形态本身又长又矮（约 4–5:1），撑不起一个独立侧位 |

## 2. 处理：实拍量形 → 矢量抽象

两层的共同做法：**先从实拍里量轮廓和比例，再重画成边缘干净的矢量纸片**，不再直接用照片像素。新工具 [`scripts/papercut_abstract.py`](../../scripts/papercut_abstract.py)（Python + OpenCV，零 AI、零付费 API）：控制点经 Catmull-Rom 样条平滑 → 4 倍超采样填充 → 平面色 + 定向明暗 + 左上受光高光 / 右下暗边（遵循 `design-tokens.md` 的 `paperEdgeSpec`，不描黑边）+ 细纸纹；纸片之间的投影只压暗下层、不烘焙外投影（原型 `.pc-mid` 自带 CSS drop-shadow）。

### 2.1 L2 深圳湾文化广场 → `l2_mid_left_v6.png`（504×468）

- **图源**：Commons《深圳湾文化广场》（NAN LIU，夜景，CC BY-SA 4.0）。Commons 上室外照只有 3 张，另两张用于核对结构（《深圳湾文化广场 1》确认前景三块是**石鸟雕塑**而非建筑；《深圳湾文化广场 - 54975951103》确认檐下拱洞形态）。
- **量形**：巨石顶部轮廓用「亮度阈值 55 + 41px 开运算去掉灯杆拉线 + 最大连通块 + 每列最高点」逐点量取（36 点，宽 1764px、脊线到树线 663px，**宽 : 可见高 ≈ 2.6 : 1**）；树带、波浪檐、拱洞按同一比例尺换算。
- **画面**（自上而下）：巨石（纸白，左亮右暗）→ 深色树冠带 → 草坡 + 栏杆线 → 起伏的白色波浪檐 → 檐下暖光大拱洞（3 根细竖梃）+ 两侧凹入的廊洞 → 基座带。纵向整体夸张 12%（巨石宽 150px、可见高约 63px）。

### 2.2 L3 春茧（深圳湾体育中心）→ `l3_mid_right_v4.png`（534×300）

- **图源**：Commons《Shenzhen BaySports Center Exterior（east）》（Charlie fong，CC BY-SA 4.0），并对照南视图《Shenzhen Bay Sports Center202012fromsouth》里「春笋 + 春茧」的真实关系。
- **画面**：蓝灰壳体 + 白色菱形网格（真实数十格简化为约 26 格）+ 屋顶椭圆开口 + 前缘白色飘带 + 下半部深色玻璃带 + 基座。高宽比由真实约 4–5:1 夸张为约 2.2:1，以适配层位框。
- **为何不换地标**：项目地标档案（`docs/design-tokens.json` 的 `landmarkTiers`）本来就把春茧列为深圳的「前景基底」级地标，且它与春笋是深圳湾经典同框。问题是画坏了，不是选错了。

## 3. 构图对比与层位

**试拍过「文化广场放右侧」**（右侧没有桥塔 / 旅人遮挡，展示最完整）：左半边只剩桥塔，整体失衡，**弃用**。定稿为文化广场留在左侧、春茧在右侧。

```css
/* v6 段，index.html 与 longscroll.html 同段同步 */
.city-scene[data-city="shenzhen"] .layer-l2 { left: -6px; top: 298px; width: 168px; height: 156px; z-index: 20; }
.city-scene[data-city="shenzhen"] .layer-l2 .pc-mid { transform: none; }
.city-scene[data-city="shenzhen"] .layer-l3 { left: 172px; top: 353px; width: 206px; height: 116px; z-index: 21; }
.city-scene[data-city="shenzhen"] .layer-l3 .pc-mid { transform: none; }   /* 取消 v3 起的镜像 */
```

| 层 | 停留态（p≈0.48）屏上位置 | 说明 |
| --- | --- | --- |
| L2 文化广场 | 内容区 x −6–162、y 292–443：巨石 x 4–154、y 292–356；树冠带 356–366；草坡到 386；波浪檐 386–402（向右下探到约 405–420）；拱洞约 406 起、底部被桥面（437）压住 | 桥塔（顶 345）在巨石左下角之前；拱洞暖光从旅人两侧透出 |
| L3 春茧 | 内容区 x 172–378（x<225 的尾部约 53px 在春笋之后）、壳顶 y≈362、底边 458 藏于桥面 | 露出桥面之上约 **75px**（v3 约 45px） |

**底边约束**：两张画布底边在未位移态分别落在 y=454 / 469（≥453）。因 L5 位移恒为 L2 的 1.5 倍、L3 的约 1.41 倍，零位移不露底则全程不露底——入场（p=0.15）与退场（p=0.80）里各层底边的短暂露出与全项目一致（主体春笋退场时同样是平切线），素材最底部加了一条稍深的基座带让它读成基座。

## 4. 验证

- 390×844 无头 Chrome，**23 张截图零 console 报错**：深圳入场（p=0.15）/ 停留区两端（0.34 / 0.64）/ 停留（0.48）/ 退场（0.80）、长卷 `?p=0.48|0.15`、其余 14 城停留态回归（全部正常）。
- 构图试拍：广场左 / 右各一组（1x + 3x），春茧两档尺寸对比，取大的一档。
- QA 拼图：`prototype/assets/qa_v6_shenzhen_abstract_v2.png`（前后对比 + 入场态 + 3x 细节 + 两张参考实拍 + 新旧素材）。`qa_v6_shenzhen_abstract.png` 是版式重叠的废稿，按素材不覆盖规则保留，**以 `_v2` 为准**。
- 未重测：Mode C（本轮只换素材与层位，未动叙事逻辑）。

## 5. 新增 / 停用素材（全部为新增文件，旧 PNG 一字未动）

| 文件 | 类型 | 尺寸 / 体积 | 状态 |
| --- | --- | --- | --- |
| `prototype/assets/cities/shenzhen/l2_mid_left_v6.png` | 成品（矢量抽象） | 504×468 / 219.1KB | 在用（L2） |
| `prototype/assets/cities/shenzhen/l3_mid_right_v4.png` | 成品（矢量抽象） | 534×300 / 171.0KB | 在用（L3） |
| `prototype/assets/_raw/photo/shenzhen_chunjian_commons_Charlie_fong_CC-BY-SA-4.0.jpg` | 实拍参考 | 1920×1080 / 701.7KB | 春茧量形参考 |
| `prototype/assets/_raw/photo/shenzhen_bay_culture_plaza_stones_commons_NAN_LIU_CC-BY-SA-4.0.jpg` | 实拍参考 | 4032×3024 / 2218.2KB | 仅核对台基结构，未派生 |
| `prototype/assets/qa_v6_shenzhen_abstract_v2.png`（+ 废稿 `_abstract.png`） | QA 拼图 | 1600×1430 | 留档 |
| `scripts/papercut_abstract.py`、`scripts/papercut_recipes/shenzhen_{plaza_v6,cocoon_v4}.json`、README | 代码 | — | 入库 |

停用留档：`l2_mid_left_v5.png`（夜景抠图巨石）、`l3_mid_right_v3.png`（AI 春茧）。磁盘成品 108 → **110 张**。

## 6. 回滚

删除两个原型里的「v6 深圳抽象重做」段，并把 `cities-data.js` / `longscroll.html` 内联 `assets` 的深圳 `l2` 退回 `l2_mid_left_v5.png`、`l3` 退回 `l3_mid_right_v3.png`。

## 7. 遗留 / 待 Owner 决定

1. **授权**：同 v5 决策书 §2——两张参考实拍均为 CC BY-SA 4.0；矢量抽象稿不含照片像素，但仍按保守口径要求署名。页面里尚未加署名，等 Owner 定。
2. **春茧辨识度**：现在是放大的抽象稿（网格壳 + 椭圆开口 + 飘带）。若 Owner 仍觉得这个地标不行，备选是**深圳市民中心**（波形大屋顶 + 红黄翼，辨识度更高，但不在深圳湾片区；Commons 有干净的白天照，Sparktour / CC BY-SA 4.0）——本轮未制作。
3. **设计令牌文档需同步**：`docs/design-tokens.json` / `.md` 的 `layerProfile.cityOverrides.shenzhen` 与 `assets` 仍是 v4 / v5 的层位与文件名（由 `scripts/generate_design_tokens.py` 生成，属其他 Agent 在改的文件），本轮未碰；请负责该脚本的 Agent 重跑一次。
4. Ardot 落地、Ardot 画布：同 v4 决策书 §8。
