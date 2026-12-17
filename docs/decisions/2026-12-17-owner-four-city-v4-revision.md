# 决策同步书：Owner 四城 v4 修订（2026-12-17）

> **决策来源**：Owner 2026-12-17 对 v3（[2026-12-16-owner-seven-city-v3-composition.md](2026-12-16-owner-seven-city-v3-composition.md)）的四条反馈
> **执行**：ZCode，2026-12-17 12:10–13:10
> **适用对象**：本工作区全部协作 Agent（Antigravity / ZCode / MCode / Manager Bot）
> **关联铁律**：[AGENTS.md](../../AGENTS.md) 铁律一（素材只新增不覆盖）、铁律二（代码专用 Git）、铁律三（决策落盘）、铁律五（仅用订阅额度：image-gen MCP）
> **范围**：只动 **上海 / 广州 / 哈尔滨 / 深圳** 四城的对应层；其余 11 城与 v3 层位一律不变。v3 段 CSS 与旧素材全部原样保留供回滚。

---

## 1. Owner 原话与逐条处理

| # | Owner 原话（2026-12-17） | 处理 | 素材 |
| --- | --- | --- | --- |
| 1 | 上海右侧加上武康大楼 | 新增 `shanghai/l3_mid_right_v3.png`，落在画面右侧、东方明珠右后方 | 生图 1 张（参考照片辅助） |
| 2 | 广州骑楼带放大一些 | 纯层位：`l2` 宽 200 → 360（1.8×），左端出血，底边藏进珠江浪 | 无新素材 |
| 3 | 哈尔滨能接受右侧出血 | 纯层位：防洪纪念塔 128×159 → 188×233（1.47×），右缘出血 46px | 无新素材 |
| 4 | 深圳不要 3 座高楼，找横向的大型地标或者景点；中间改成春笋大厦，且要换更还原的图 | 平安 / 地王 / 旧春笋全部退场；主体换成还原版春笋；左后深圳湾公园海滨栈道、右后春茧；前景保留深圳湾大桥 | 生图 4 张 + 1 张派生前景 |

---

## 2. 逐城改法

### 2.1 上海：右侧加武康大楼

- **素材**：`prototype/assets/cities/shanghai/l3_mid_right_v3.png`（720×479 / 549.7KB，`green`）。gpt-image-2 `edit_image`，以 `docs/assets/references/shanghai/wukang-1.jpg` 为形制/比例/配色参考，重绘为纸雕风。特征：船头式圆转角 + 深灰孟莎屋顶 + 赭砖墙/米色石材 + 底层拱廊 + 金黄梧桐（画面零绿色，适配绿幕）。
- **层位**：`.layer-l3 { left: 170px; top: 337px; width: 225px; height: 150px; z-index: 21; }`
  - 停留态内容 x≈171–393、y≈328–474；船头转角朝向明珠（x≈250–273），长翼伸向右缘。
  - 屋顶线 y≈328：远景三件套（y≈207–350）仍露出上 2/3，天际线读序不变。
  - 底边 474 > 外滩石栏实墙线 468，藏进前景；栏顶 451。
- **小玩意儿**（`prototype/city-toys.js`）：手冲咖啡从 `translate(324, 336)` 移到 `translate(257, 341)`——原位与旅伴（x≈276–336）完全重叠、实际一直被挡住；现落在武康大楼船头街角，与「街角手冲咖啡」语义一致。

### 2.2 广州：骑楼带放大

- **层位**：`.layer-l2 { left: -70px; top: 359px; width: 360px; height: 157px; }`（原 `-45, 406, 200×87`）
- 停留态内容 x≈−70–290、y≈350–487。底边 487 ≥ 珠江水冠线（x≥185 处 464–482）且 ≥ 镇海楼基座 484，不出现悬空底边。
- 可见区：最左 x 0–60 全高（至水线 462–474）；五羊后方露屋脊与镬耳墙（y<395）；五羊与镇海楼之间 x 185–240。入场态（p=0.15）与退场态（p=0.80）整排骑楼露出，可读性最强。

### 2.3 哈尔滨：防洪纪念塔放大 + 右侧出血

- **层位**：`.layer-l3 { left: 250px; top: 256px; width: 188px; height: 233px; }`（原 `258, 324, 128×159`）
- 停留态内容 x≈252–436（右缘出血 46px，右翼廊柱被屏幕裁掉）、y≈247–476；柱身 x≈333–356。
- 柱顶 247 低于教堂钟楼顶（≈215），仍是配角；左翼廊柱藏在教堂之后；底座 476 沉入冰墙（不透明线 452）。

### 2.4 深圳：整体重构

**退场素材**（文件保留，仅不再引用）：`l4_hero.png`（平安 v1）、`l4_hero_v2.png`、`l2_mid_left.png`（地王 v1）、`l2_mid_left_v2.png`（市民中心）、`l2_mid_left_v3.png`（地王 + 市民中心合成）、`l3_mid_right.png`（旧春笋 v1）、`l3_mid_right_v2.png`、`l5_fg_v2.png`（前景，被派生版取代）。

**横向地标 / 景点选型**：候选有市民中心（Owner 曾因其遮挡主体否决）、春茧、深圳湾公园、莲花山、世界之窗。最终选 **春茧（横向地标）+ 深圳湾公园海滨栈道（景点）+ 深圳湾大桥（前景）**——三者与春笋同属后海·深圳湾的真实地点，且与该城文案「深圳湾海风散步 / 日落栈道 / 骑行 15 公里」一致。

| 层 | 素材 | 来源 | 尺寸 / 体积 | Chroma |
| --- | --- | --- | --- | --- |
| L4 主体 | `shenzhen/l4_hero_v3.png` 春笋 | 原图 `zcode_shenzhen_l4_hero_v3a.png`（纯文字 prompt） | 165×720 / 145.2KB | `green` |
| L4 备选 | `shenzhen/l4_hero_v3b.png` | 原图 `zcode_shenzhen_l4_hero_v3b.png`（`edit_image` + 参考照片 `chunshun-crtower-1.jpg`） | 145×720 / 166.7KB | `green`（未接入，偏夜景质感） |
| L2 左后 | `shenzhen/l2_mid_left_v4.png` 深圳湾公园海滨栈道 | 原图 `zcode_shenzhen_l2_mid_left_v4.png` | 720×372 / 290.4KB | `magenta`（含椰树/草坪） |
| L3 右后 | `shenzhen/l3_mid_right_v3.png` 春茧 | 原图 `zcode_shenzhen_l3_mid_right_v3.png` | 720×177 / 198.6KB | `green` |
| L5 前景 | `shenzhen/l5_fg_v3.png` 深圳湾大桥 | 派生自 `l5_fg_v2.png`（见下） | 900×374 / 302.7KB | — |

- **春笋为什么换图、新图怎么锁**：旧图底宽:高 ≈ 1:3、粗菱形格、深青蓝，被 Owner 两次判「太丑 / 不还原」。新 prompt 明确锁：`TOTAL HEIGHT IS ABOUT 6 TIMES THE BASE WIDTH`（实测约 5.8:1）、`needle-sharp pointed apex`、`palest silver-white and pearl-gray … ultra-fine delicate diamond micro-lattice`、`NOT teal, NOT saturated blue`、圆形双层裙房。两个候选中文字版轮廓最干净、纸雕感最强且为白天银白质感（与全城蓝调白天场景一致），采用之；参考照片版更接近夜景实拍，留档备选。
- **派生前景 `l5_fg_v3.png`**：`l5_fg_v2.png` 右下角自带一段「春茧白弧」，与新春茧重复。用 PIL 以左侧干净桥面（x−200 列）按桥面坡度（上沿 +10px / 下沿 +4px）平移补到右段（x≥696），抹掉白弧；水面行（≥226）原样保留。原图未动。脚本：`.work/v4/derive_fg_v3.py`。
- **层位**（`index.html` 与 `longscroll.html` 同段同步）：

```css
.city-scene[data-city="shenzhen"] .layer-l2 { left: -80px; top: 323px; width: 250px; height: 130px; z-index: 20; }
.city-scene[data-city="shenzhen"] .layer-l2 .pc-mid { transform: scaleX(-1); }
.city-scene[data-city="shenzhen"] .layer-l3 { left: 150px; top: 399px; width: 242px; height: 60px; }
.city-scene[data-city="shenzhen"] .layer-l3 .pc-mid { transform: scaleX(-1); }
/* l4 盒子沿用 v3：left 45 / top 154 / 300×356；l5 沿用 v3：top 358 / height 190 / object-position right bottom */
```

  - 主体：内容 x≈156–233、y≈143–495；桥面 437–453 压住主体底部约 45px（≈13%）。
  - L2 栈道：水平镜像让高椰树靠内（x≈93–165），底边 441 藏在桥面（434–443）之后，桥面与水面之间的透明缝里不露内容。
  - L3 春茧：水平镜像让拱冠落在主体右侧可见区（x≈283–390），底边 446 贴在桥面上沿之后；桥塔始终在画面左侧（x≈9–60），不与春茧重叠。
- **文案**（`cities-data.js` Mode A + `longscroll.html` 内联）：metricNote「看完平安金融中心与春笋天际线」→「看完春笋与深圳湾大桥的海岸天际线」。
- **小玩意儿**（`city-toys.js`）：塔尖微光 `cy` 60 → 56（贴回新春笋塔尖）。

---

## 3. 新增素材清单（全部为新增文件，旧 PNG 一字未动）

| 文件 | 类型 | 尺寸 / 体积 | 状态 |
| --- | --- | --- | --- |
| `prototype/assets/_raw/zcode_shanghai_l3_mid_right_v3.png` | 原图（1536×1024） | 2360.9KB | 已采用 |
| `prototype/assets/_raw/zcode_shenzhen_l4_hero_v3a.png` | 原图（1024×1536） | 1279.7KB | 已采用 |
| `prototype/assets/_raw/zcode_shenzhen_l4_hero_v3b.png` | 原图（1024×1536） | 1313.9KB | 已采用（备选件） |
| `prototype/assets/_raw/zcode_shenzhen_l3_mid_right_v3.png` | 原图（1536×1024） | 1311.4KB | 已采用 |
| `prototype/assets/_raw/zcode_shenzhen_l2_mid_left_v4.png` | 原图（1536×1024） | 1628.0KB | 已采用 |
| `prototype/assets/cities/shanghai/l3_mid_right_v3.png` | 成品 | 720×479 / 549.7KB | 在用 |
| `prototype/assets/cities/shenzhen/l4_hero_v3.png` | 成品 | 165×720 / 145.2KB | 在用 |
| `prototype/assets/cities/shenzhen/l4_hero_v3b.png` | 成品（备选） | 145×720 / 166.7KB | 未接入 |
| `prototype/assets/cities/shenzhen/l3_mid_right_v3.png` | 成品 | 720×177 / 198.6KB | 在用 |
| `prototype/assets/cities/shenzhen/l2_mid_left_v4.png` | 成品 | 720×372 / 290.4KB | 在用 |
| `prototype/assets/cities/shenzhen/l5_fg_v3.png` | 成品（派生） | 900×374 / 302.7KB | 在用 |
| `prototype/assets/qa_v4_four_city_sheet.png` | QA 拼图 | 1600×940 | 留档 |

生图用量：image-gen MCP **5 张**（quality=high），两批并发（3 + 2）。全库口径更新：成品 100 → **106** 张，原图 133 → **138** 张（增量登记见 [asset-ledger.md](../research/asset-ledger.md) §8、[asset-raw-registry.md](../research/asset-raw-registry.md) §7）。

---

## 4. 层位汇总（v4 段，停留态 p≈0.48 实测内容框）

| 城市 | 层 | v4 盒子（left / top / width / height） | 屏上内容 | 与前景关系 |
| --- | --- | --- | --- | --- |
| 哈尔滨 | L3 防洪纪念塔 | 250 / 256 / 188 / 233 | x 252–436，y 247–476 | 底座沉入冰墙（452） |
| 上海 | L3 武康大楼 | 170 / 337 / 225 / 150，z 21 | x 171–393，y 328–474 | 底边藏进石栏（实墙 468） |
| 深圳 | L2 海滨栈道 | −80 / 323 / 250 / 130，z 20，scaleX(-1) | x −79–168，y 315–441 | 底边藏进桥面（434–443） |
| 深圳 | L3 春茧 | 150 / 399 / 242 / 60，scaleX(-1) | x 151–390，y 390–446 | 底边贴桥面上沿之后 |
| 深圳 | L4 春笋 | 45 / 154 / 300 / 356（沿用 v3 盒子） | x 156–233，y 143–495 | 桥面压住底部 ≈13% |
| 深圳 | L5 大桥 | top 358 / height 190（沿用 v3） | 桥面 437–453 | — |
| 广州 | L2 骑楼带 | −70 / 359 / 360 / 157 | x −70–290，y 350–487 | 底边藏进珠江浪（≤482） |

---

## 5. 验证记录

无头 Chrome 390×844，共 **51 张**截图、**零 console 报错**：

- 四城停留态 + 入场态（p=0.15）+ 停留区两端（p=0.34 / 0.64）+ 退场态（p=0.80）：`index.html?view=<city>&guides=0` + `jumpToScroll(y, true)`，逐城五态拼图 `.work/v4/strip_<city>.png`。入场/退场的层间分离表现与其他城市一致。
- `longscroll.html?city=<city>&p=0.48|0.15`：四城渲染与 index 一致（`.work/v4/ls_grid.png`）。
- 回归：其余 11 城停留态无变化（`.work/v4/g_reg_a.png`）；Mode B（哈尔滨卡片）/ Mode C（上海 / 深圳 / 广州）正常（`.work/v4/g_reg_modes.png`）。
- 抠图 QA：宣纸底 `#F7F1E3` 目检零肉眼可见绿边/品红边；自动计数（半透明边缘像素中键色占优者）：春笋 v3 34/5608、v3b 87/5689、武康 905/11695（全部为金黄树叶与绿幕的过渡色，3× 放大目检无绿边）、春茧 70/5565、栈道 3501/23343（黄绿叶片与品红幕过渡色，目检无品红边）。单张均 ≤650KB。
- QA 拼图：`prototype/assets/qa_v4_four_city_sheet.png`（四城停留态 + 6 张新成品）。

---

## 6. 对 `docs/spec-fix-shanghai.md`（P0-2「上海 L4/L5 竖向割裂 80–100px」）的核实

工作区另有一份未跟踪任务书 `docs/spec-fix-shanghai.md`，要求「把上海 L5 上移约 80–100px」，称 v3 之后问题仍在。**该诊断在当前主检出上不复现**：

- 停留态实测：东方明珠内容底边 y≈475（三根斜撑一直延伸到此），外滩石栏栏顶 y≈451、实墙 y≈468；斜撑连续没入石栏，之间无空隙（放大图 `.work/v4/z_sh_base.png`，带屏幕 y 网格）。斜撑之间看到的浅蓝是三脚支撑本身的镂空，不是「基座与前景割裂」。
- 若按任务书上移 80–100px，石栏顶会到 y≈355，横切下球体（y≈365–420），压住主体约 140px（≈42%），违反「前景压主体底部 10%–18%」口径。

**建议**：关闭该任务书，或由 Owner 确认看到的具体画面后再定。已在该任务书末尾追加本条核实反馈。

---

## 7. 回滚方法

- 删除 `index.html` 与 `longscroll.html` 中「v4 构图修订」整段即回到 v3 层位。
- `cities-data.js` 与 `longscroll.html` 内联：上海 `l3` → `null`；深圳 `l2` → `l2_mid_left_v3.png`、`l3` → `l3_mid_right.png`、`l4` → `l4_hero.png`、`l5` → `l5_fg_v2.png`；深圳 metricNote 同步回退。
- `city-toys.js`：上海咖啡 `translate(257, 341)` → `(324, 336)`；深圳微光 `cy` 56 → 60。
- 所有旧 PNG 均在盘，未被覆盖。

---

## 8. 遗留 / 待 Owner 决定

1. **深圳左缘**有一小截被屏幕裁掉的椰树冠（栈道横带出血所致，x 0–19）。若不喜欢，可把 `l2` 的 `left` 改为 −105 让它完全出画，但横带右端会露在 x≈145（旅伴与春笋之间），需要再派生一张左裁版素材。
2. **深圳春笋偏细长**（屏上底宽 ≈ 77px，为真实比例）。若希望更醒目，可把 `l4` 的 `height` 从 356 提到 372。
3. **春笋备选 `l4_hero_v3b.png`**（参考照片·夜景质感）留档未接入，如 Owner 更喜欢夜景版可一行切换。
4. **`guangzhou/l4_hero_v3.png`**（他人塔冠修色派生件，`asset-ledger.md` §7 已列）仍未接入，与本轮无关，沿用该处待决。
5. **Ardot 落地**：本轮新增素材尚未经 `ardot-local` MCP `upload_images` 置入画布，Phase 3 建稿按 §4 层位执行。
6. **生成额度**：本轮 image-gen MCP 5 张（quality=high），均为新增文件；如需迭代请按 `_vN+1` 新增。

---

## 附录 A · 五张生图的 Subject 段要点（两段锁死模板按 SOP 原样拼接，此处省略）

1. **shenzhen l4 v3a（春笋，纯文字，1024×1536，green）**：ONE single skyscraper: China Resources Headquarters, Shenzhen（华润总部大厦「春笋」, KPF）；ultra-slender tapered CONE with a circular plan, continuous smooth slightly convex curve to a needle-sharp apex；TOTAL HEIGHT IS ABOUT 6 TIMES THE BASE WIDTH（NOT a fat bullet / egg / pinecone）；palest silver-white and pearl-gray perforated metal mesh as ultra-fine diamond micro-lattice hollow-outs over cool light blue-gray glass，faint horizontal floor lines，two or three softly lit pale-warm window bands；NOT teal / saturated blue / dark navy；low wide two-tier round podium；alone and centered，full height with margins。
2. **shenzhen l4 v3b（春笋，`edit_image` + `chunshun-crtower-1.jpg`，1024×1536，green）**：Use the attached night photograph ONLY as the exact architectural reference for the central pointed tower；ignore night lighting / sky / other buildings / trees / water；其余同上。
3. **shanghai l3 v3（武康大楼，`edit_image` + `wukang-1.jpg`，1536×1024，green）**：Wukang Mansion（武康大楼 / Normandie Apartments, 1924）；rounded SHIP-BOW corner with stacked balconies at left-center，LONG wing receding right in a very gentle oblique；eight stories；warm ochre / terracotta-brick walls，cream limestone trim，rusticated brown-brick banding；dark slate-gray mansard roof with dormers above a cream cornice；cream rusticated ground floor with arched openings；two or three plane trees with ONLY golden-yellow and amber autumn foliage（absolutely NO green leaves）；no people / cars / signs / lettering / blue sky；fully inside the frame。
4. **shenzhen l3 v3（春茧，纯文字，1536×1024，green）**：Shenzhen Bay Sports Centre「春茧」；large LOW, WIDE, HORIZONTAL：one long sweeping shell roof of white / palest silver steel lattice（fine diamond grid hollow-outs）wrapping the building like a giant silkworm cocoon resting on the ground；raised rounded crown on the left third，long gently sloping back to the right，slightly lifted pointed prow at the right end；two overlapping curved shells with a narrow sliver of light blue-gray glass between；thin white stone plaza deck with two low steps；white / palest silver，NOT teal；flat front elevation，width ≈ 3.5× height。
5. **shenzhen l2 v4（海滨栈道，纯文字，1536×1024，magenta）**：seaside promenade of Shenzhen Bay Park（深圳湾公园海滨栈道）；LOW, WIDE, HORIZONTAL strip：curving wooden boardwalk with white railing along the bottom edge edge-to-edge；rolling fresh green lawn and clipped shrubs；three slender coconut palms（tallest left，shortest right）+ one broad banyan；small white rest pavilion with thin flat roof；tiny orange-yellow marigold patches；one tiny red bicycle on the railing；one tiny sky-blue kite；Absolutely NO pink / magenta / purple / violet / peach / sunset colors；no people / text / buildings / skyline / clouds。

---

> **后续修订**：Owner 复看后认为深圳仍差，要求不用 AI 生图、改用实拍原图加工并换掉椰树。深圳部分已被 [2026-12-17-shenzhen-photo-derived-v5.md](2026-12-17-shenzhen-photo-derived-v5.md) 取代（本文 §2.4 的 `l4_hero_v3` 与 `l2_mid_left_v4` 已停用留档）；上海 / 广州 / 哈尔滨部分继续有效。
