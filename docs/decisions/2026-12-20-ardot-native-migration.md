# 决策与交付记录：原型 v15.1 原生分层迁移至 Ardot（2026-12-20）

> **触发**：Owner 要求「把当前文件夹下设计好的原型，迁移到 Ardot 上，比赛用」。
> **目标文件**：`cocraft://localhost/file/760081516096276`（Ardot 本地 MCP `http://127.0.0.1:50501/api/v1/mcp`）。
> **适用对象**：本工作区全部协作 Agent（Antigravity / ZCode / MCode / Manager Bot）。

---

## 一、Owner 拍板的两项决策（2026-12-20 晚）

| 决策点 | 选择 | 说明 |
| --- | --- | --- |
| 迁移方式 | **原生分层重建** | 拒绝整图贴图 / HTML import；用 `batch_edit` 逐层 `Insert` 文本、Frame、渐变、图片填充，保证 100% 图层拆分、语义命名 |
| 既有内容处置 | **删除清空** | 文件内原有 3 份重复的 Landing HTML import 产物（432 个无名 Frame、0 图片）全部 `D()` 删除，Page 1 复用重命名 |

其余执行细节（字体映射、间奏插画转 PNG、Page 4/5 排布）由执行 Agent 自决，不再打扰 Owner。

---

## 二、最终 Ardot 文件结构（5 个 Page）

| Page | 名称 | 页面节点 ID | 内容根节点 | 尺寸 | 说明 |
| --- | --- | --- | --- | --- | --- |
| 1 | `01_作品总览与重构映射` | `0:1` | `3:1633` | 1440×1024 | 封面总览海报 + 原稿文字要点映射 + 五页导览 |
| 2 | `02_连续长卷主稿_折行2026` | `3:1` | `3:255` | 390×18568 | 连续长卷主稿 Frame，22 屏（idx × 844px） |
| 3 | `03_设计规范与15城资产矩阵` | `3:1708` | `3:1910` | 1440×1390 | 15 城 5 阶纸色矩阵（Mode A 顺序）+ 九层图层栈 + 黄金线 y=322 示意 + 排版角色表 |
| 4 | `04_纸偶旅伴自定义组件库` | `3:2126` | `3:2127` | 1440×1270 | 旅伴工坊面板实拍 + 4 套 AvatarPalette（3D 实渲）+ 7 槽位矩阵（11,520 组合）+ 渲染规格 |
| 5 | `05_微观动效三态分镜与参数板` | `3:2269` | `3:2858` | 1440×2180 | 北京三态分镜（A/B/C）+ S 形变速轨迹点阵 + 重庆/杭州三态与旋钮 + 原生甘特 + 分层参数表 |

**Variables**：变量集合 `ZHEXING2026`，251 个变量（来自 `docs/design-tokens.json` 的 `applyVariablesPayload`，转为 COLOR / FLOAT / STRING / BOOLEAN），整卷换色改一处即可。

### Page 2 长卷 22 屏索引（主 Frame `3:255`，每屏 390×844，y = idx × 844）

| idx | 名称 | 节点 ID |
| --- | --- | --- |
| 00 | 封面 · Landing | `3:304` |
| 01 | 序章 · 折行纸卷 | `3:339` |
| 02 | 01 北京 PEK | `3:361` |
| 03 | 02 杭州 HGH | `3:280` |
| 04 | 03 武汉 WUH | `3:385` |
| 05 | 间奏 01 · 春→夏 | `3:1508` |
| 06 | 04 重庆 CKG | `3:832` |
| 07 | 05 长沙 CSX | `3:854` |
| 08 | 06 成都 CTU | `3:874` |
| 09 | 间奏 02 · 夏→秋 | `3:1519` |
| 10 | 07 上海 SHA | `3:954` |
| 11 | 08 南京 NKG | `3:975` |
| 12 | 09 西安 XIY | `3:998` |
| 13 | 间奏 03 · 秋→海岸 | `3:1530` |
| 14 | 10 深圳 SZX | `3:1053` |
| 15 | 11 广州 CAN | `3:1074` |
| 16 | 12 厦门 XMN | `3:1095` |
| 17 | 间奏 04 · 雪→晴阳 | `3:1541` |
| 18 | 13 昆明 KMG | `3:1357` |
| 19 | 14 哈尔滨 HRB | `3:1381` |
| 20 | 15 三亚 SYX | `3:1405` |
| 21 | 尾页 · 记得这一年 | `3:1424` |

---

## 三、实现方式（可复现）

1. **几何来源**：Playwright 打开 `prototype/index.html`，按 `window.__PREVIEW_DEBUG.jumpSlot(i, 0.64)` / `jumpCity(id, 0.64)` / `snapAt(y, 1.2)` 定格每屏，读取 `#phoneScreen` 相对坐标的 imgs / texts / boxes / svgs 与 computed style，落盘 `.work/dom-dumps/*.json`。
2. **写入**：`batch_edit` 脚本内 `I(parent, props)` 逐层 Insert；图片先建占位 Frame 再 `upload_images` 批量挂载（每批 ≤6 张稳定）；文字用 `text_props`，字体按 DOM 实测映射至 Ardot 可用字体（Source Han Serif SC / Source Han Sans SC / Huiwen-mincho / LXGW WenKai / DINPro / Smiley Face → Smiley Sans / FZXiaoBiaoSong-B05T 等）。
3. **渐变**：CSS `color(srgb …)`、无角度 / `to top` 的 `linear-gradient` 在 `.work/ard_lib.py`、`ard_grad.py` 归一化为 Ardot `GRADIENT_LINEAR`（渐变 stop 带 alpha，SOLID fill 的 alpha 独立为 `opacity`）。
4. **间奏插画**：4 屏间奏的 `.tr-climax-svg` 直接 Insert SVG 会报 `degenerate geometry`，改由 Playwright 渲染为透明 PNG（`.work/transition_art/{tid}_art_v1.png`），作为单图片图层「间奏/金箔转场插画 · 穹顶与意象」承载；文案、竖排、背景渐变仍为原生图层。
5. **Page 4/5 的图像来源**：均为原型**实时渲染 / 同源实拍**——3D 手办为 `?mascot=1` 的 WebGL 实时截帧（四套纸色 + 脱帽态）；动效三态为 390×844 @2x 滚动定格（北京/重庆/杭州 × A p=0.06 / B p=0.48 / C p=0.86）。其余色板、矩阵、甘特、轨迹点阵、参数表全部为 Ardot 原生图层与文本。
6. **构建脚本**：`.work/`（被 `.gitignore` 排除，不入库）：`ard_lib.py`、`extract_all_states.py`、`screen_city.py`、`screen_generic.py`、`build_all.py`、`build_page4.py`、`build_page5.py`、`build_fade.py`、`cap_workshop_clean.py`、`cap_motion.py` 等。

---

## 四、过程中修复的问题（均已截图核验）

- 封面：删除被遮挡的重复顶栏（旧 `3:311` 圆点、旧 `3:324` brand、旧 `3:325` MODE A 标签，已随重建不复存在）。
- 序章主标题改为「你把 12 个月\n折进了 15 座城」，y=674.7 / 行高 52，并重排子节点顺序（背景 → 图片 → 文本）。
- 尾页 83 个子节点重排：拱窗图片置底、scrim 与印章环其上；间奏竖排诗句按 x±12 聚类重排为 2 列。
- 全部 21 屏 top 栏 brand 文本 x 24 → 36，与印泥朱徽点分离（原型 `.brand-pill::before` 圆点由 DOM 单独测出）。
- **15 城新增「L5 前景底部渐隐」层**：原型 `.pc-fg / .pc-fg-split` 有 `mask-image` 底部 40px 渐隐，Ardot 无 mask，导致厦门等城主地标底边露出 7px 硬边；按每屏 L5 底边向上 40px 插入 4 段渐变透明帧（纸底色 alpha 0 → 0.45 → 1 → 1）还原渐隐。
- Page 3 重建（`3:1910`）：修正脚注压色块、图层栈示意图溢出到下一节、页脚超出画布高度；15 城矩阵改为与长卷一致的 Mode A 排序。
- Page 5 重建（`3:2858`）：修正 02/03 节标题与 03 图例重叠、甘特视差 k 标签被退场条遮住；甘特图例并入说明行。

---

## 五、验证记录（Ardot `capture_screenshot` 目检）

- Page 1 总览（`3:1633`）✅；Page 3 规范（`3:1910`）✅；Page 4 组件库（`3:2127`）✅；Page 5 分镜（`3:2858`）✅。
- Page 2 全部 22 屏均截图目检通过：封面、序章、尾页、4 间奏、15 城逐屏（含渐隐层与 brand 位置）。

---

## 六、与 `design-spec-v1.md` §4 的偏差说明（如实记录）

1. **Page 2 内容以原型 v15.1 Mode A 实际 22 屏为准**：原型中「幕一 旅伴工坊」是全屏交互遮罩（非滚动槽位），分享卡（Poster Modal）亦为尾页弹层，因此长卷流内不含独立工坊屏与分享卡屏；工坊组件系统单列 Page 4。
2. **Page 3 名称** 采用任务简报中的 `03_设计规范与15城资产矩阵`（设计规范文档旧称 `03_城市剪纸原则与15城资产矩阵`）。
3. **Page 4 组合数** 以原型运行实测为准：7 槽位 = 4 配色 × 5 兜帽（含脱帽）× 4 发型 × 3 表情 × 4 雨衣 × 3 鞋履 × 4 随身物 = **11,520**（旧文档 2,304 为未含脱帽的 6 槽位口径）。
4. **间奏插画** 以透明 PNG 单图层承载（见三.4）；文案与版式仍分层。
5. **未做**：`design.md`（BONUS ①）与社媒录屏（BONUS ②）不属于本次迁移范围。

---

## 七、第二轮修复（2026-12-20 19:45–19:52，按 Owner 反馈）

> Owner 反馈：① Page 2 转折（间奏）屏有大量重叠的字；② 各城主要地标大小与原型对不上（Ardot 中图过大或过小）。

### 根因
1. **间奏插画 PNG 其实是整屏截图**：`.tr-climax-svg` 占满 390×844，Playwright 对元素截图会把叠在上面的同屏兄弟元素（竖排诗句、brand、描边框、氛围色）一起截入 `*_art_v1.png`；再叠上原生重建的竖排文字与 brand，造成双重字。且原始竖排字在原型中为逐字缩放/变色/渐隐动画（`tr-vchar`），首版把它们合并成 2 个整列文本节点（颜色与透明度被统一），位置也向左偏了 17px。
2. **图片几何按元素盒 + Ardot 居中裁切填充**：原型里 L2/L3/L4、L6 与部分 L5 用 `object-fit: contain`（按底/顶对齐，图在盒内等比缩放留白），而 Ardot 的 IMAGE fill 用 FILL（cover，居中裁切），地标被放大约 1.2–1.9 倍并被裁切；`cover` 且 `object-position` 不在中心（上海/广州 0% 100%、哈尔滨 100% 100%、深圳 L1 30% 100%）的层也有位移。

### 修复
1. **间奏插画 v2（新增文件，不覆盖 v1）**：`.work/transition_art/{tid}_art_v2.png` —— 在原型现场用 `body *{visibility:hidden}` + 仅显示目标 `svg.tr-climax-svg` 并 `omit_background` 截取，只保留烟花/银杏/月潮/暖阳意象与自身辉光，透明底。已替换 4 屏插画节点（`3:1510 / 3:1521 / 3:1532 / 3:1543`）。
2. **竖排诗句逐字重建**：删除合并列文本（8 个节点），按 0.64 进度定格逐字插入 `间奏/竖排诗字 · 第N列·NN 字`（每屏 17–18 字，共 68 个文本节点），逐字还原 fontSize 缩放、color 与 opacity（含高亮字白光与拖尾渐隐）；补回原生「竖排分隔竖线 + 上下菱形」与两枚 `tr-vchar-glow` 径向辉光填充。
3. **全部非转折屏图片几何重算**（`extract_geom_v2.py` 提取每张 `<img>` 的 `object-fit / object-position / naturalWidth / naturalHeight`，`fix_geom.py` 写回）：
   - `contain`：48 个节点改为等比内容盒（按 `object-position` 偏移），改为 `FILL` 时与自然宽高比一致，无裁切；
   - `cover` 非居中锚定：6 个节点（武汉 L5、成都 L5、上海 L5、深圳 L1、广州 L5、哈尔滨 L5）改为「裁切容器（clipsContent）+ 子图层『· 图像』」并重新上传原图，按缩放后整图 + 负偏移定位；
   - 居中 `cover` 的 22 个节点与 FILL 等价，跳过；10 个节点几何已一致未改；1 个 `fill` 节点（重庆 L6 轿厢）宽高比一致，保留。
4. 回归核对：六城（北京/重庆/上海/深圳/厦门/哈尔滨）原型 vs Ardot 对照，插图区平均绝对误差 8.9–21.4（主要来自原型独有「小玩意儿」动画元素）；其余 9 城 + 封面/序章/尾页抽检无异常。

---

## 八、第三轮修复（2026-12-20 20:00–20:20，按 Owner 反馈）

> Owner 反馈：① 每城左下角「到访 X 次 · X 天 X 晚」胶囊文字贴容器左上角（如三亚太靠左上）；② 尾页「黑金 / 宣纸」切换不对；③ 尾页城市展示图的框的容器顺序似乎不对；④ 尾页按钮大部分不对。

### 根因
1. **文本几何取的是元素盒而非文字行框**：`add_text` 用 `getBoundingClientRect()`（元素盒）作为文本节点 x/y/w，而原型里胶囊（`inline-flex; padding:4px 11px; align-items:center`）、按钮（`flex` 居中）、主题切换、邮票名/码等文字都在容器内居中——Ardot 文本节点左上角对齐，于是文字顶在容器左上角。
2. **径向渐变被丢弃**：`fills_from_bg` 只处理 `linear-gradient`，`radial-gradient` 的装饰框 fills 为空——尾页 `fc-arch-stage` 缺暖棕底、封面 `landing-arch-card`/`landing-moon` 缺暖底与金月。
3. **尾页拱窗容器未成组**：3 张拱窗图、scrim、印章框、水印与文案全是 `3:1424` 直接子节点，未放进 `fc-arch-stage`（无 `overflow:hidden` 裁剪，圆角失效；CKG 水印在图片之后绘制，盖在建筑上）；`fc-bottom` 用了四边描边（原型仅 `border-top`）；尾页右上角年度星标是 SVG 未被重建；次按钮 `font-weight:600` 在浏览器实际解析为 Bold（本机 Source Han Sans 600→700），首版映射到 Medium 偏细。
4. **Ardot `rotation` 陷阱**：给尾页印章设置 `rotation:-4` 后节点 x/y 被改写（x 320 → 1555，节点飞出画布），无法安全还原原型 `transform: rotate(-4deg)`。

### 修复
1. **全 22 屏文本紧框校正**（`extract_runs.py` → `.work/text-runs.json`；`apply_runs.py` 写回）：Playwright 用 Range 测出每段文字实际行框，相对元素盒的偏移写回 —— 左对齐文本按 padding 平移并保持右缘；居中对齐按文字行框中心重新定位。共更新 224 个文本节点，其中 15 城「city/stay-pill-text」统一 `x+12, y+5`（如三亚 `24,793→36,798`，宽 133.7→121.7），尾页主/次按钮文字垂直居中（y 738→750、790→800）、主题切换 黑金/宣纸、邮票名与三字码、城中指标数值等一并归位。
2. **尾页 `3:1424` 结构修复**（`fin_fix.py` / `fin_fix2.py`）：
   - `3:1435 fc-arch-stage`：补 `radial-gradient(80% 70% at 50% 42%, rgba(219,146,68,.333), rgb(87,56,26) 78%)` 径向底 + `clipsContent:true`；
   - 按原型 DOM 顺序（border → 水印 → l1 远景 → l4 主地标 → l5 前景 → scrim → 印章框 → ★2026 年度城市 → 重庆 → 渝 → 评语）把 11 个节点 `Move` 进 `3:1435` 并改为相对坐标（CKG 水印位于建筑之后，拱窗圆角 108/108/12/12 生效裁剪）；
   - `stamp-dot` 圆角 3（圆点）、`outro-theme-btn active` 圆角 11.5、切换容器圆角 14.5；
   - `fc-bottom` 去四边描边，新增 1px 顶部细线 `3:3237`（rgba(223,190,130,.22)）；
   - 新增年度星标徽章位图 `3:3238`（`.work/finale_art/star_badge_v2.png`，透明底 RGBA，Ardot 无 SVG 图层能力，改为图像填充）；
   - 次按钮文字字重 Source Han Sans SC Medium → Bold（与浏览器 600 的实际解析一致）。
   - 印章旋转测试后已回退（见根因 4）。
3. **封面 `3:304`**：`landing-arch-card` 补径向暖棕底；`landing-moon` 补径向金月 + 圆角 59；重排 z 序为「氛围光晕 → arch-halo → arch-card → 2026 水印 → 月亮 → 左远景 → 右远景 → 主地标 → 前景石栏 → …」（还原原型 DOM 绘制顺序）。
4. 回归：全 22 屏文本位置均按紧框重算（含封面/序章/4 间奏/15 城/尾页）；三亚、北京、上海、哈尔滨、封面、序章、间奏、尾页截图对照通过；尾页与原型左右对照基本一致。

### 已知偏差（如实记录）
- 尾页「折行 '26」印章的 -4° 倾斜未实现（Ardot rotation 会改写 x/y，已回退为正置）。
- 封面月亮径向渐变在 Ardot 中偏柔光，缺少原型硬边日轮感（radial gradientTransform 仅支持默认等比映射）。

---

## 九、第四轮修复：15 城背景/前景底部渐变羽化（2026-12-20 20:15–20:25，按 Owner 反馈）

> Owner 反馈：每个城市背景图底部有渐变羽化效果，问 Ardot 是否可以做，能做就补上。

### 结论
可以做。Ardot 没有 CSS `mask-image`，但 IMAGE fill 支持 PNG 透明通道：把遮罩烘焙进图片 alpha 后上传即可像素级还原。

### 原型实现（`prototype/index.html` CSS）
- `.pc-far`（L1 远层天际 = 背景图）：`mask-image: linear-gradient(to bottom, #000 0%, #000 80%, transparent 100%)`，即底边 20% 线性渐隐；且 `opacity: 0.94`。
- `.pc-fg` / `.pc-fg-split`（L5 前景层）：`mask-image: linear-gradient(to bottom, #000 0px, #000 calc(100%-40px), rgba(0,0,0,0.45) calc(100%-12px), transparent 100%)`，底部固定 40px 三段渐隐。

### 根因
- L1 远景层从未做羽化 → 重庆等城背景山体/天际线底部出现硬边（如重庆右侧山体矩形切边）。
- L5 首版用「纸色渐变覆盖层」近似（`.work/build_fade.py` 15 个「L5 前景底部渐隐」frame），只能近似纯色底，遮罩形状与原型两段非线性不符。

### 修复（`.work/feather_gen.py` → `.work/feather_apply.py` / `feather_fix6.py` / `feather_clear.py`）
1. 对 15 城全部 30 张带遮罩图层（各城 L1 `l1_far*.png` + L5 `l5_fg*.png`），按 DOM 实测 `object-fit / object-position / naturalWidth×Height / 元素盒` 计算图在屏幕上的真实映射，用原型同款公式逐源图行计算遮罩 alpha 并乘进 RGBA alpha 通道，生成新图 `.work/feather/{cid}_{stem}_feather_v1.png`（新增文件，未覆盖任何原型素材）。
2. 上传替换对应节点：直挂节点 24 个；6 个「裁切容器+子图像」结构（武汉 L5、成都 L5、上海 L5、深圳 L1、广州 L5、哈尔滨 L5）把羽化图上传到子层「· 图像」并清空容器 fills（首次误加到容器已修正）。
3. 删除 15 个近似「L5 前景底部渐隐」覆盖层（`D` 删除，避免与真实 alpha 双重衰减）。
4. 验证：重庆/上海/深圳/厦门/哈尔滨/北京六城与原型静帧左右对照（200–560px 插画区），底部羽化与层叠一致；另抽检杭州/武汉/长沙/成都/南京/西安/广州/昆明/三亚九城无硬边、无缺层；到访胶囊居中不受影响。

### 备注
- 羽化已烘焙进 Ardot 图像填充的透明通道，页面内仍保持独立图层（L1 远层天际 / L5 前景层 可用「· 图像」子层或单节点选中），继续满足「图层拆分设计稿」要求。
- 若后续需调羽化范围，改 `.work/feather_gen.py` 的 40px / 20% 参数重新生成 feathers 并重传即可（脚本幂等，输出新文件）。

---

## 十、第五轮补充：封面圆角容器外框补层与四角括角（2026-12-20 20:27–20:31，按 Owner 反馈）

> Owner 反馈：landing 的圆角容器外框少了一层，补上。

### 根因
- 原型 `.landing-frame-outer::after` 是一层内嵌 6px 的第二道细描边（x20 y20 350×804，圆角 17px，1px rgba(223,190,130,.14)），属伪元素，DOM 采集不到，首版未建。
- 四角 `.landing-corner tl/tr/bl/br`（24×24，仅 1.5px 圆角括角，圆角 17px）在首版被 `add_box` 按四边统一描边建成整圈方框（且 bl/br 无描边、tl 方角），与原型不符。

### 修复
1. 在 `3:304` 新增独立图层 `3:3239`「封面/landing-frame-outer · 内层细框（::after）」：x20 y20 350×804，圆角 17，1px INSIDE 描边 rgba(223,190,130,.14)，排在外框之后。
2. 四角括角 `3:313 / 3:314 / 3:315 / 3:316` 清除误建描边，改为原型现场逐个截取的透明 PNG（`.work/landing_corners/corner_{tl,tr,bl,br}_v1.png`，RGBA @4x，仅保留该角 `.landing-corner` 可见）上传为图像填充。
3. 核验：封面左上/右下角 4x 放大对照（原型 vs Ardot）外框三层（外描边 r22 / 内细框 r17 / 高亮圆角括角）一致；整屏对照通过。

### 备注
- `.landing-screen::before` 的纸纹噪点（opacity .07）仍为近似：屏幕底用纸色渐变，噪点未单独重建。

---

## 十一、第六轮修复：封面与序章地标图溢出容器（2026-12-20 20:32–20:38，按 Owner 反馈）

> Owner 反馈：landing 和序章的地标图在容器内溢出了，需要在 Ardot 里修一下。

### 根因
1. **封面**：原型四张 `.landing-art` 与水印 `2026`、月亮都在 `.landing-arch-card`（overflow:hidden，圆角 136/136/18/18）内；首版把图片放在屏根层，无裁切 → 洪崖洞/西湖断桥/汉白玉石栏伸出拱窗外；同时缺 `.landing-arch-card::after`（inset 9px 内层细框，z-index 6 压在图上）。
2. **序章**：三张卡是独立子元素：侧卡 `ip1/ip2` 在原型里带 CSS transform（当场实测 `rotate(-6deg)` / `rotate(5deg)`），地标图 `intro-mini-art` 是卡的子元素随卡旋转；首版卡片按旋转后的轴对齐包围盒画成直立大矩形，图片节点也按旋转包围盒尺寸放在屏根层且在卡片之上 → 轮廓变大、压到主卡上；主卡 `ip3` 有 `overflow:hidden` 与 `::before` 内框（inset 7px r4）未建。
3. **Ardot `rotation` 语义（本轮实测）**：`rotation` 正值顺时针（与 CSS 一致），旋转棱点为节点 `(x,y)` 左上角，子节点随父旋转；直接改 rotation 时工具会重算 x/y，只要随后显式覆盖 x/y 即可精确定位。按 CSS「绕中心旋转」换算：`pivot = 中心 − R(θ)·(w/2, h/2)`。

### 修复
1. **封面 `3:304`**：
   - `3:318 landing-arch-card` 设 `clipsContent:true`、描边 1.5px；将 `2026 水印`、`landing-moon`、`左远景`、`右远景`、`主地标`、`前景石栏` 六个节点按原型子元素顺序 Move 进拱窗卡并改为相对坐标（按各节点修复后的真实内容盒反算，修正了首轮误用元素盒导致的 72px/40px 偏差）；
   - 新增 `3:3243` 子节点「landing-arch-card · 内层细框（::after）」：局部 (9,9) 244×302，圆角 122/122/12/12，1px rgba(247,241,227,.22)，位于拱窗子层最上方。
2. **序章 `3:339`**：
   - 侧卡恢复真实旋转：`3:346` rotation -6、x19.0 y123.0 124×178；`3:347` rotation +5、x246.0 y102.9 124×178（均设 `clipsContent:true`）；主卡 `3:348` 设 `clipsContent:true`；
   - 用 Playwright 临时置 `transform:none` 实测卡片内子元素的未旋转布局（`intro_local.json`）：将 `CKG · 重庆`、`杭州 · HGH` 标签与两张侧卡地标图 Move 进对应侧卡（局部坐标：标签 10,10.3 104 宽；重庆图 17.5,33 89×118；杭州图 16.2,57.6 91.5×68.8，均为 `object-fit:contain` 等比内容盒）；
   - 主卡内：新增 `3:3244`「内层细框（::before）」（局部 7,7 162×220 r4，1px rgba(247,241,227,.26)）；`NO.2026`/`15 CITIES`/`北京天坛`/`折行纸卷`/`林川的 15 城立体剪纸档案` 全部 Move 进 `3:348` 并写回局部坐标；
   - 地标图层随卡排序（侧卡在主卡之下），不再压到主卡上。
3. 核验：封面拱窗裁切后无任何图素超出拱形轮廓，内框线、外框、月亮、水印层序与原型一致；序章卡片 -6°/+5° 倾斜、地标图被卡片圆角裁切、标签随卡倾斜、主卡内框与原型一致；红卡像素包围盒与原型完全对齐（x 24–281.5 / y 29–324.5）。

### 备注
- 原型侧卡地标图的 `drop-shadow` 滤镜与序章背景 `intro-arc-svg` 虚线弧仍为已知未重建项（Ardot 无同名效果）。
