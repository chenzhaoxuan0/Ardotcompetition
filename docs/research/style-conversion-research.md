# 地标参考图→插画 批量风格转换方法研究

> **研究时间**：2026-12-15 ｜ **执行**：Antigravity Research Worker ｜ **任务书**：[spec-style-conversion.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/spec-style-conversion.md)
> **边界声明**：**全程未查看** `docs/assets/samples/` 下任何原稿视觉；**未执行任何实际图片转换**；**未操作 Ardot 画布**；仅作方法调研、规格定义与流程设计，供 Phase 2/3 技术选型拍板。
> **上游衔接**：[PLAN.md](file:///C:/Users/chenziyu/project/Ardotcompetition/PLAN.md)（§0/§4 版权与隔离铁律）、[rules-library.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/rules-library.md)（去 AI 味硬指标）、[design-worker-playbook.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/design-worker-playbook.md)（v1.1 营销裁剪版 & MCP SOP）、[ardot-mcp-guide.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/ardot-mcp-guide.md)、[visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md)（主风格=多层剪纸 & §2.8 60fps 性能清单）、[mascot-avatar-research.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/mascot-avatar-research.md)（`L5.5` 旅伴同源材质）、[spec-image-sourcing.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/spec-image-sourcing.md)、[city-landmarks-atlas.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/city-landmarks-atlas.md) & [city-landmarks.json](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/city-landmarks.json)（Top15 城 65 地标）。
> **标注约定**：**【事实】**（来自仓库已验证文档、本机环境探测或 2025–2026 公开 API/工具文档）；**【推断】**（基于赛制约束、工期与工程经验的技术选型判断）。

---

## 0. 结论速览（给 Owner 与 Phase 2 决策者的 1 页纸）

### 0.1 一句话推荐管线

> **推荐路线：「分型双轨混合剪纸管线（Hybrid Tiered Paper-Cut Pipeline）」**——不把照片直接丢进 img2img 生成位图糊进画布，也不靠全手工一笔一画硬描；而是**用本地 OpenCV 网格线稿锚定几何准确度 → 按地标形态复杂度分 3 条通道生产语义分层矢量 SVG（规整建筑由 Agent 语义重绘；非敏感有机体由硬边剪纸 img2img 概念图 + `VTracer (Stacked)` / `Recraft Vectorize` 抽矢量再分层清洗；重复基底走参数化模板）→ Python 程序化注入 5 阶纸色、1px 纸厚边与 3 档投影 → `register_assets` + `html_to_ardot` 批量转入 Ardot 可编辑矢量图层并绑定 Token**。

### 0.2 为什么必须否定“纯 img2img 直接上画布”与“照片直接自动矢量化”

【事实】仓库现有规范已锁死三条不可绕过的技术红线：
1. **竞赛合规硬门槛**：作品必须在 Ardot 内完成且为**图层拆分的完整设计稿**，整图/扁平位图不受理（[award-style-notes.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/award-style-notes.md) §1、[design-worker-playbook.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/design-worker-playbook.md) §4 #1）。
2. **禁止 AI 生图直出主视觉**：[design-worker-playbook.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/design-worker-playbook.md) §4 #5 营销赛道改写明确「**不用 AI 生图做地标与主视觉**，一律原创矢量/剪纸再创作」；[PLAN.md](file:///C:/Users/chenziyu/project/Ardotcompetition/PLAN.md) §4 第 3 条要求不依赖商用摄影图，参考图仅作「画得对」的几何依据。
3. **60fps 动效与系统化约束**：[visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md) §2.8.4 硬规定「舞台内同时活跃动画元素 ≤25 个/城、**整个 DOM 内联 SVG、单层不嵌位图**」；[design-worker-playbook.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/design-worker-playbook.md) S6/S10 要求**裸色值 0 处**，全部填色走 `ApplyVariables`、投影走 `ApplyStyles`。

### 0.3 推荐管线核心指标卡片

| 决策维度 | 推荐方案（分型双轨混合剪纸管线） | 核心理由 |
| --- | --- | --- |
| **资产分流策略（65 地标）** | **通道 1（规整建筑/敏感地标 · 40 个）**：OpenCV 线稿网格 + Agent 语义 SVG 重绘<br>**通道 2（有机/复杂轮廓 · 14 个）**：img2img 硬边概念底图 → Stacked 矢量化 → 分层清洗<br>**通道 3（城墙/江浪/飞鸟/植物基底 · 11 个）**：参数化 SVG 模板复用 | 兼顾建筑层数与中轴对称的绝对准确（祈年殿/角楼/大雁塔）与有机形态的曲线效率（大熊猫/石林/春茧），同时避开敏感地标外部审核风险 |
| **敏感/特殊地标隔离** | **3 类敏感/商业地标（8 个实例）严禁外发云端商业 img2img**（天安门城楼、橘子洲·青年毛泽东艺术雕塑、南山海上观音、圣·索菲亚大教堂、灵隐寺·飞来峰、鸡鸣寺·药师佛塔、IFS「爬墙熊猫」、世界之窗·埃菲尔铁塔） | 全程本地 OpenCV 预处理 + Agent 克制剪影重绘，100% 遵守 [city-landmarks-atlas.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/city-landmarks-atlas.md) §0.4 庄严/去五官/去 Logo 红线 |
| **每地标外部 API 成本** | **主力零外购档：`$0.00 / 地标`（¥0）**（利用已有 Antigravity Nano Banana + ZCode/MCode 夜间订阅算力 + 本地开源工具）<br>**轻量云端混合档：`$0.04–$0.09 / 地标`（¥0.28–¥0.65）**（含 2.5× 抽卡冗余） | 15 Hero 先行总成本仅 **$0–$1.28（¥0–¥9.3）**；全量 65 地标总现金成本 **$0–$5.53（¥0–¥40）**，远低于纯商业 API 路线（$42–$59） |
| **批量生产总耗时** | **15 Hero 首波**：双 Worker 并行 **2.5–3.5 小时**<br>**全量 65 地标**：双 Worker 并行 **6.5–8.5 小时** | 可在 1.5 个夜间 03:00–10:00 空闲窗口内吃满算力产出，不挤占白天 Phase 2/3 审美拍板与动效调优时间 |
| **Ardot 入库路径** | `SVG HTML 打包页` → `register_assets` → `html_to_ardot` → `batch_edit`（命名 + `ApplyVariables` + `ApplyStyles`） | 【推断】通过官方 H2D 内联 `<svg>` 逆向转入原生矢量层，比手写千条 `Insert` 坐标快 1 个量级（须在小样阶段实机验证保留度） |

---

## 1. 方法选项空间深度盘点（四大路线）

> 统一采用 5 个硬评估维度：**① 质量上限（建筑正确度 + 剪纸高级感） / ② 批量可行性（65 地标、夜间算力适配） / ③ Ardot 图层友好度（可拆分矢量、Token 绑定、60fps SVG 复用） / ④ 成本与额度消耗 / ⑤ 版权与合规风险**。

### 1.1 路线 A：图像编辑模型 img2img 风格化

【事实】2025–2026 主流图像编辑/生成模型已支持强参考图结构保持（Reference / Edit / Control），但原生输出以光栅位图为主（仅 Recraft 家族支持原生 SVG 直出）。对 6 类代表模型的横向拆解如下：

| 模型 / 家族 | 建筑与地标风格化能力（线描 / 扁平 / 剪纸） | 提示词与跨批可控性 | 公开 API 成本（2025–2026 检索） | 版权与审核风险 / 核心短板 |
| --- | --- | --- | --- | --- |
| **Google Gemini Image**<br>*(Gemini 2.5 Flash Image / Nano Banana)* | **强**。多模态参考指令理解极准，可把实拍照片稳定简化为「无渐变 4–5 色扁平剪纸」，支持本环境 `image-generator` 直接调用 | 高。支持系统级风格模板 + 固定 Hex 色板约束；单次出图结构稳定 | 【事实】Vertex/AI Studio Token 计费 $0.30/1M input、$2.50/1M output，约 **$0.02–$0.04 / 张**；本工作流内置调用零额外网关费 | 输出位图（需二次矢量化）；多层中国古建屋檐层数（如祈年殿 3 层 vs 4 层）偶有增减幻觉，须加网格叠图复核 |
| **OpenAI GPT-Image-1 / 1.5 Edit** | **极强（透视锁定）**。擅长保持原图透视与局部材质替换，能按提示词严格剔除路人、杂线与写实纹理 | 高。遮罩与局部编辑精度最高，但长提示词下易偏“美式商业扁平插画”，纸张层叠感需强描述 | 【事实】1024×1024 输出 Low ~$0.009 / Medium ~$0.034 / High ~$0.133（1024×1536 分别约 $0.013 / $0.050 / $0.200），另计输入图像/文本 Token | 高质档单价最高；中国传统古建斗拱与特定地标易“西化”或简化走样；政治/宗教地标易触发内容审核拒画 |
| **BFL FLUX.1 Kontext (Pro / Max) & FLUX + ControlNet** | **强（结构保真）**。Kontext 对参考图几何骨架保留极稳；若自建 FLUX.1 Dev + Canny/Depth ControlNet，轮廓几乎零漂移 | 中高。Kontext 靠自然语言编辑指令；ControlNet 可量化控制边线强度，但需自备 GPU 或租用算力 | 【事实】Kontext Pro 约 **$0.04 / 张**，Max 约 **$0.08–$0.10 / 张**；开源 Dev 仅付 GPU 时长 | 对中国地标先验知识弱于国产大模型；输出仍是位图，直接贴画布违规 |
| **Recraft V3 / V4**<br>*(`vector_illustration` + `style_id` + `vectorize`)* | **特化矢量**。原生 `vector_illustration` 可直接生成扁平几何矢量图（SVG），线条极干净、节点少；对剪纸立体投影需后续加叠 | **极高（风格一致性最强）**。支持用 1–10 张样图注册 `style_id`（仅 ~$0.005），全 65 地标共用同一 `style_id` 风格锁死 | 【事实】API Units（$1=1,000 units）：`img2img` ~$0.04、V4 Styles Vector ~$0.05、Direct Vector ~$0.08、Pro Vector ~$0.21–$0.30、Standalone Vectorize ~$0.01–$0.011 | **中国地标原生知识偏弱**，需配合 `img2img`（保真度与纯粹风格一致性不如线稿重绘）；且直出 SVG **按颜色色块切分而非按物理景深 `L1–L5` 分层**，直接做视差聚拢动效会露底缝 |
| **Alibaba Qwen-Image-Edit / SeedEdit 3.0 & Seedream 4.0–5.0 / MiniMax (`mmx`)** | **中国建筑语义最佳**。本土训练数据充分，理解祈年殿、故宫角楼、洪崖洞吊脚楼、武康大楼等典型结构；本机已装 `mmx` CLI | 中高。对中文建筑名词（飞檐、牌坊、斜拉桥、骑楼）响应最准；易带出软渐变与柔光（需提示词显式禁用） | 【事实】Qwen-Image-Edit 1K 约 **$0.021–$0.030 / 张**（参考图附加 ~$0.002–$0.003）、Pro 2K ~$0.0525–$0.06；Seedream 4.0/4.5 ~$0.018–$0.030、5.0 Pro 1K ~$0.04 | 输出均为位图，存在“AI 味柔光/渐变/微噪点”回退倾向，必须经二值化/降色 + 矢量化清洗，不能直出交付 |

**路线 A 五维总评（作为最终交付方案 vs 作为中间概念底图）**：
- **若直接作终稿**：质量上限 ★★☆☆☆（易生 AI 味柔光与结构幻觉）｜批量可行性 ★★★★☆｜Ardot 图层友好度 **★☆☆☆☆（死刑：整图无分层，违反比赛硬门槛与 `R:I7`）**｜成本 $0.03–$0.15/张（含 3× 抽卡）｜版权/合规风险 **中高**（部分地标触发审核，且易被评审一眼判为 AI 生图）。
- **【推断】定位修正**：路线 A **绝对不能直接交付画布**，但用 Qwen-Image-Edit / Gemini Nano Banana 生成**「去写实纹理、4–5 色硬边剪纸参考图」**，作为通道 2 有机地标的矢量化上游底图，或通道 1 复杂地标的构图归纳参考，性价比极高。

---

### 1.2 路线 B：矢量化管线（照片 → 线稿/降色预处理 → 自动描摹矢量分层）

【事实】将位图转换为 SVG 路径主要有三类引擎：**开源几何拟合（VTracer / Potrace）**、**商业深度学习描摹（Vectorizer.AI / Recraft Vectorize）**、**VLM 代码生成式 Image-to-SVG（StarVector / OmniSVG）**。

#### 关键工程机理：`Stacked`（层叠）vs `Cutout`（平铺嵌合）
【事实】这是决定自动矢量化能否服务“多层剪纸”的分水岭：
- **Cutout（平铺嵌合）模式**：VTracer / Vectorizer.AI 默认或可选的嵌合模式将相邻色块像拼图一样严丝合缝拼接，上层色块占用的区域会从下层“挖掉”，**层间零重叠**。**致命缺陷**：在剪纸动画中一旦做 1–3px 视差错位或给上层加右下 45° 投影，底层缺失的空白缝隙会立刻露馅（穿帮）。
- **Stacked（层叠背衬）模式**：VTracer 的 `--mode` 与 `hierarchical="stacked"` 以及 Vectorizer.AI 的 `Shape Stacking = Stacked` 会保留完整的下层轮廓背衬，上层叠压其上。**天然契合剪纸物理逻辑**——底层是整张浅色背景纸，上层叠放深色/点缀色纸片并向底层投出阴影，移动时绝不露白缝。

#### 主流矢量化工具对比

| 工具 / 引擎 | 本机与部署成本 | 曲线质量与节点精简度 | 分层结构与 Ardot 友好度 | 适用与禁用场景 |
| --- | --- | --- | --- | --- |
| **VTracer** *(Rust 开源)* | **免费 / 零 API 费**（本机已有 `uv`，10 秒可装 `uv pip install vtracer`） | 较优（支持样条曲线拟合与滤斑阈值 `filter_speckle`），但对大面积复杂照片仍会产生数百碎斑 | 支持 `stacked` 叠层输出 `<path>`；需用 Python 脚本按面积/颜色二次归并进 3–5 个语义 `<g>` | **禁用直接描实拍照片**；**最适合描摹「经过去背 + K-Means 降到 4–5 色 + 形态学去噪」的剪纸中间图** |
| **Recraft Vectorize API** | **~$0.01–$0.011 / 张**（10–11 units） | **极优**。专对插画/图形优化，直线与光滑贝塞尔弧线控制极稳，节点数常仅为 VTracer 的 1/3–1/2 | 输出极干净的单组 `<path>`，按色彩自动合并，仍需脚本/Agent 按景深重排 Z-Order | 极适合通道 2 经 img2img 硬边扁平化后的 SVG 抽取，65 张全跑仅 ~$0.65 |
| **Vectorizer.AI API** | **Web $9.99/月含 100 次；独立 API $9.99/50 次（~$0.20/张，高用量降至 ~$0.05）** | **极优（行业上限）**。深度学习拟合真圆弧/圆角矩形/直线，边缘锐利 | 原生支持 `Stacked` 按深度层次分组输出，支持控制最小色块与曲线容差 | 单价是 Recraft Vectorize 的 5–20 倍；仅在 VTracer 与 Recraft 对极复杂有机曲线处理不佳时作备选 |
| **Potrace / Inkscape** | **免费**（本机暂无，需另装） | 仅支持黑白二值图平滑拟合，多色需人工/脚本分色拆通道后逐层描摹再叠加 | 适合单色剪影提取（如远景山脊、纯黑轮廓检查基准），多色流效率不如 VTracer | 可作远景山脊/波浪轮廓快速提取辅助 |
| **StarVector / OmniSVG** *(VLM 端到端转 SVG)* | 开源需本地 **PyTorch + GPU**（实测本机 `torch=False`） | 对图标/简图（SVG-Icon）效果惊艳，可输出语义原语 | 直接生成代码级 SVG，但目前对复杂中式地标建筑结构稳定性差、易丢细节 | **不推荐纳入 5 天比赛管线**（环境部署与稳定性风险过高） |

#### 照片直接自动矢量化的“三大陷阱”与 Ardot 入库实机路径
1. **照片直转陷阱**：实拍照片存在天空渐变、水面反光、玻璃幕墙倒影、游客与树叶噪点。直接进 VTracer/Vectorizer.AI 会产出 **500–3,000+ 个碎裂 `<path>`**——不仅瞬间摧毁 [visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md) §1.1 的 **70/25/5 留白法则**，还会突破单城动画 ≤25 个活跃元素预算，导致手机端渲染掉帧与 Ardot 画布卡顿。**结论**：照片必须先经「去背 + 几何归纳/扁平降色到 ≤5 色」才可进矢量化。
2. **Ardot 图层入库实机路径**：
   - 【事实】据 [design-worker-playbook.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/design-worker-playbook.md) §0 与 Ardot MCP 架构调研：`batch_edit` 的 `Insert` 偏向 Frame / Text / Rectangle / Component 等布局原语，直接用 `Insert` 灌入复杂多段贝塞尔 `<path d="...">` 存在 NodeSpec 限制且极易触碰单批操作上限；
   - 【事实】Ardot MCP 顶层工具提供 **`register_assets` + `html_to_ardot`**：通过将干净的多层 SVG 写入静态 HTML 容器，调用 `register_assets` 获取临时 `uploadUrl`/`downloadUrl` 并上传，再调 `html_to_ardot(downloadUrl)`，官方机制会将 `<svg>` 原生解析为**画布内可编辑的 Vector 矢量图层**；另有客户端**本地拖入 `.svg` 文件**作为零风险兜底。入库后只需 1 轮 `batch_read` + `batch_edit` 即可完成语义重命名（`R:K7`）、变量绑定（`ApplyVariables`）与投影样式挂载（`ApplyStyles`）。

---

### 1.3 路线 C：线稿提取 + Agent 重绘（半自动 / 最高可控语义矢量）

【推断】这是针对**规整建筑与几何地标**质量上限最高、最零 AI 味的路线。核心思想不是让算法“猜测照片里的色块”，而是**把人类/Agent 的结构抽象能力与参考图的精确比例锚定结合起来**：

1. **本地确定性预处理（Python + OpenCV + Pillow，本机已实测预装）**：
   - 读取 `docs/assets/references/<city>/<landmark>.jpg`，裁剪主体并做轻度透视梯形校正；
   - 自动生成两张辅图：**① `400×400` 归一化百分比坐标网格叠加参考图**（每 50px/100px 一格，让 Agent 写 SVG 坐标时有精确比例尺，彻底杜绝“凭空画歪/比例失调”）；**② Canny + XDoG 多尺度主轮廓线稿图**（过滤纹理噪点，只留建筑骨架边线）。
2. **语义分层 SVG 代码编写（Antigravity 定模板，ZCode/MCode 吃夜间算力批量执笔）**：
   - Agent 同时读入：`预处理网格图` + `city-landmarks.json` 中的 `silhouette.shapeFeatures` / `classicView` / `vectorSimplificationNotes`；
   - 严格按剪纸分组规范输出纯净 SVG：
     - `<g id="layer-far">` / `<g id="layer-mid">` / `<g id="layer-hero-body">` / `<g id="layer-hero-detail">` / `<g id="layer-accent">`；
     - **重复结构代码化复用**：如祈年殿三重檐、故宫角楼飞檐、外滩 16 扇拱窗、武汉长江大桥钢桁架、鸟巢编织线，直接用 `<defs><g id="unit">...</g></defs>` + `<use>` 或 Python 循环生成，保证左右对称、间距等比且节点极少（单地标总拐点 8–40 个）；
     - **真负形镂空**：桥洞、城门拱洞、窗格直接用单一复合路径的 `fill-rule="evenodd"` 挖通，透出下层纸色，绝不用“盖白色矩形”假冒镂空。
3. **闭环视觉校验（Overlay + 黑剪影门禁）**：
   - Python 自动把 Agent 生成的 SVG 光栅化，与预处理原图做 **50% 透明度半透明叠图（Overlay Check）**，同时渲染一张 **120px 宽纯黑剪影图**，回传多模态 Agent 自检 1 轮；关键檐线/比例偏差 >5% 即修坐标，1–2 轮即定稿。

**路线 C 五维总评**：
- 质量上限 **★★★★★（最高：完全符合“大师剪纸”几何归纳与 70/25/5 呼吸感）**｜批量可行性 ★★★☆☆（规整建筑极快，但纯有机曲面如大熊猫、石林岩壁、五羊石像手写贝塞尔曲线较耗时）｜Ardot 图层友好度 **★★★★★（图层组、路径数、镂空、变量绑定 100% 原生契合）**｜成本 **$0 外部现金**（全走已有订阅制夜间算力）｜版权与合规风险 **★★★★★（100% 原创矢量再创作，零商业 API 审核/侵权隐患）**。

---

### 1.4 路线 D：剪纸风专用管线（物理景深分层 + 纸艺光学栈）

【事实】结合 [visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md) §1.1 的 7 条高级剪纸美学拆解，“照片 → 剪纸风”与“照片 → 普通扁平插画”存在三个本质差异，通用转换工具默认全部做不到：
1. **层间物理关系**：不是一张图切碎成马赛克，而是 **3–5 张带完整背衬的实心纸片自后向前叠压**（每层须向下延伸出承接下一层的搭接区，便于动效做错峰聚拢与视差漂移）；
2. **焦点镂空语法**：70% 大块素面纸 + 25% 中等折面 + ≤5% 高密镂空“糖点”，且小屏镂空短边 ≥4px；
3. **统一纸艺光学栈**：全稿唯一左上 45° 主光、1px 纸张截面厚边（左上内高光 + 右下内暗边）、按层深分级的 3 档投影、全卷共享的 `L0` 细纤维纸纹（正片叠底 3%–6%）。

#### 两种剪纸专用实现路径对比

- **路径 D1 · 纯 CV 深度切片管线（`SAM 2` + `Depth Anything V2` + `VTracer Stacked`）**：
  - 原理：先用 Depth Anything V2 预测照片单目深度图并量化为 4–5 个离散深度桶，结合 SAM 2 语义分割抠出每层物体，逐层跑 VTracer Stacked 转成叠加 SVG。
  - **为什么不作为本项目主力**：① **正面建筑仰拍“深度坍塌”**——天坛祈年殿的蓝瓦、红柱、汉白玉台基在相机光轴上深度几乎相等，深度图会把它切成一整坨，无法按“瓦檐 / 柱身 / 台基”建筑结构分层；② **依赖重型 GPU 环境**——本机已探测 `torch=False`，临时配置 SAM 2 + Depth Anything V2 会挤压 5 天赛程；③ 树枝/游客/云雾等背景杂物仍需手动清理。仅适合大景深山水风光照。

- **路径 D2 · 分型双轨混合剪纸管线（本报告主推 ★）**：
  - 核心策略：**前端按地标形态复杂度分流（规整建筑走通道 1 语义手写 SVG；有机地标走通道 2 硬边 img2img 概念底图 + Stacked 矢量化清洗；基底元素走通道 3 参数化模板），后端 100% 汇聚到同一套 Python「纸艺光学栈程序化精修脚本（`papercut_polish.py`）」**。
  - 这意味着无论是手写 SVG 还是自动描摹清洗后的 SVG，都会经过同一道工业化流水线：**自动映射城市 5 阶明度色板 → 自动生成 1px 纸厚偏移高光片 → 自动挂载 3 档投影标签 → 自动清理碎节点与违规渐变/描边 → 自动输出叠图与黑剪影质检卡**。从而在多 Agent 并行生产下依然保证 15 城 65 地标像“同一把剪刀裁出来的”。

---

### 1.5 四大路线（6 种方案）总对比矩阵表

| 评估方案 | 质量上限 | 批量可行性 (65地标) | Ardot 图层友好度 | 60fps SVG 动效适配 | 外部 API 成本/地标 | 版权与敏感审核风险 | 核心短板与项目定位 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A. 纯 img2img 直出** | ★★☆（易柔光/结构幻觉） | ★★★★☆ | **★☆☆☆☆（不拆分、违禁整图）** | ★☆☆☆☆（位图违禁） | $0.03–$0.20 | 高（敏感地标易拒画；AI 生图感强） | **淘汰作终稿**；仅降级用作通道 2 概念底图 |
| **B1. 照片直转矢量化**<br>*(VTracer/Vectorizer)* | ★☆☆☆☆（碎斑噪点爆炸） | ★★★★☆ | ★★☆☆☆（500–3000 碎路径） | ★☆☆☆☆（节点超限掉帧） | $0.00–$0.20 | 中（无语义归纳，留白丧失） | **明确否定**：完全破坏 70/25/5 与 Ardot 性能 |
| **B2. 硬边扁平化后矢量化**<br>*(Recraft/VTracer Stacked)* | ★★★☆☆（有机轮廓强，对称建筑弱） | ★★★★★ | ★★★☆☆（按色聚类，需重排景深层） | ★★★☆☆（需抽稀节点） | $0.01–$0.09 | 中（需剔除敏感地标，须后处理分层） | **作为通道 2 核心工艺**，专攻有机形态与雕饰 |
| **C. 线稿提取 + Agent 重绘** | **★★★★★**（极高审美与精准度） | ★★★☆☆（有机曲线较慢） | **★★★★★**（原生语义图层+镂空） | **★★★★★**（极简路径） | **$0.00**（订阅额度） | **★★★★★（全原生零侵权/零审核阻断）** | **作为通道 1 主力工艺**，专攻规整建筑与敏感地标 |
| **D1. 纯 CV 深度切片**<br>*(SAM2 + Depth V2)* | ★★☆（建筑正面深度失效） | ★★☆☆☆（需配 GPU/PyTorch） | ★★★☆☆ | ★★☆☆☆ | $0.00（需 GPU） | ★★★★☆ | **不采用**：建筑结构无法按深度图拆分 |
| **D2. 分型双轨混合剪纸管线（推荐 ★）** | **★★★★★**（集 C 的精准与 B2 的效率） | **★★★★★**（双 Worker 并行 ~7.5h） | **★★★★★**（全矢量+变量+阴影样式） | **★★★★★**（内联 SVG 零位图） | **$0.00–$0.09** | **★★★★★**（敏感地标专项本地隔离） | **Phase 2/3/4 唯一主推方案** |

---

## 2. 插画风格目标定义（对齐 `rules-library.md` × 多层剪纸规格草案）

> 【推断】为让转化后的 65 个地标天然避开 [award-style-notes.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/award-style-notes.md) 的 8 类 AI 味并满足 [rules-library.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/rules-library.md)「每条规则有取值、可机器检查」，将「转成插画」精确定义为如下 **4 个技术维度的量化规格**（可直接写入 Phase 2《城市设计原则 v1》）：

### 2.1 四大维度量化规格表

| 维度 | 量化规则（取值硬约束） | 解决的 AI 味 / 违和风险 | 机器 / 人眼检查方法 |
| --- | --- | --- | --- |
| **1. 扁平度与立体机制** | • **纯 2D 纸面填充**：默认 100% 纯色（`SOLID`）；单层内部若需表达受光微过渡，仅允许同色相明度差 **L ≤12%**、色相角差 **≤20°** 的线性渐变（对齐 `R:C2`）<br>• **禁装饰模糊**：`blur > 40` 装饰性光斑 = **0 处**（`R:C3`）；玻璃拟态 = **0 处**（`R:C7`）；外发光/霓虹发光 = **0 处**<br>• **夜景灯光表达**：重庆洪崖洞、上海外滩、长沙湘江等夜景，严禁用发光 blur，一律用**暖黄/金亮高明度小纸片色块**（纯色矩形/梯形贴片）表现灯火 | 彻底根除 img2img 常见的“AI 油腻体积光”“紫蓝极光模糊团”“3D 低多边形插件感” | **机器**：Python 解析 SVG `<linearGradient>`/`<radialGradient>`/`feGaussianBlur`；Ardot 扫描 `gradientStops` 色相角差与 `blur` 图层（应为 0） |
| **2. 色阶数与色彩预算** | • **单城 5 阶明度梯队**（以 [city-landmarks.json](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/city-landmarks.json) `palette.primary` 为锚）：`L1` 锚点暗部（L 38–45%）→ `L2` 锚点主色（L 45–55%）→ `L3` 中景（L 55–68%）→ `L4` 远层（L 78–86%，色相向冷/灰漂移 **5°–10°**、降饱和 **15%–25%**）→ `L5` 全稿暖米白纸底（`#F3EDE2–#F7F1E3`）；相邻阶明度差 **10%–15%**<br>• **色彩预算上限**：每城 **≤3 色族 + 纸底**；城市点缀色（`palette.accent` 如琉璃黄、明珠玫红）占视口面积 **≤10%**<br>• **全稿唯一跨城强调色**：锁定印章红 `#C83E2B`（与 `L5.5` 纸偶 `AvatarPalette` 共用，只进邮戳/坐标点/页码，不混进地标主体，对齐 `R:C1/C5/Y6`） | 防止“彩虹高饱和剪贴画”“远层发黑发脏”“相邻城市撞色”与“第 8 类奶油纸+赤陶单一模板味” | **机器**：SVG 解析后统计 `fill` distinct 色值总数 ≤8/城；Ardot `FetchVariables` 校验裸色值 = **0 处** |
| **3. 轮廓线条、镂空与细节密度** | • **黑描边 = 0 处**：严禁给纸层加统一 `1–2px` 纯黑/纯灰外描边（`R:K3` / 反儿童贴纸化）<br>• **切口倒角统一**：统一「直切刀口 + 极小倒角 `0–1px`」（仅远层山云水波允许大弧线），单地标内禁混用圆润卡通与尖锐折角（`R:I1`）<br>• **70/25/5 细节法则**：70% 大块素面纸 + 25% 中等结构折面 + **≤5% 高密焦点糖点**（只集中于塔刹/屋脊/漏窗等 1 处重心，其余大胆留白）<br>• **路径与层数预算**：Hero 独立纸层 **3–5 层**、总 `<path>` **≤35**（关键轮廓拐点 8–20，极繁地标 ≤40 且须 `<use>` 复用）；Midground **2–3 层**、`<path>` **≤20**；Foreground **1–2 层**、`<path>` **≤12**<br>• **手机小屏可读底线（390×844 @1x）**：所有负形镂空（`fill-rule="evenodd"` 桥洞/窗格/檐缝）短边 **≥4px**，细线间距 **≥4px**，最细实体构件 **≥1.5px** | 消除自动矢量化造成的“千条碎斑”“小屏发糊成脏噪点”与“各处塞满碎装饰” | **机器**：Python 校验 SVG `<path>` 数、`<stroke>` 是否为 `none`、外接框换算到 `234px`（Hero 宽）后最小特征尺寸 ≥4px<br>**人眼**：**120px 纯黑剪影 1 秒可辨** |
| **4. 纸纹质感与光源投影** | • **全稿唯一光源**：**左上 45°**（阴影朝右下 `+x, +y`，角度偏差 ≤10°，与 `L5.5` 纸偶旅伴完全对齐）<br>• **1px 纸厚边机制**：给 `L4` 主锚点与 `L5` 前景纸片加左上 `1px` 内高光（主色提亮 25%–35%、不透明度 60%–80%）+ 右下 `1px` 内暗边（**优先用几何偏移裁切矢量片表达**，确保跨平台 SVG 导出保真）<br>• **三档剪纸阴影（增补 `K2-PAPERCUT`）**：只允许 `ApplyStyles` 统一建 3 档：`PaperShadow/Far`（无或 `0 2 4 rgba(28,25,22,0.06)`）、`PaperShadow/Mid`（`0 2 6 rgba(28,25,22,0.10)`）、`PaperShadow/Hero`（主落影 `0 6 14 rgba(28,25,22,0.16)` + 接触影 `0 2 3 rgba(28,25,22,0.18)`；前景主落影至 `0 8 18 0.20`）<br>• **全局共享纸纹 `L0`**：**单地标 SVG 严禁内嵌任何滤镜噪点或位图纸纹**；全卷顶层全局叠 1 张细纤维单色纸纹（`multiply` 3%–6%，`R:I4`） | 解决“纸层漂浮无接触感”“各层投影角度乱飘成贴纸”“每城纸纹不一像素材拼贴” | **机器**：校验 SVG 内 `<image>`/`feTurbulence` = **0**；Ardot 校验阴影全部引自 `ApplyStyles` 预设集<br>**人眼**：3 米眯眼看叠层纵深是否稳立于纸面 |

### 2.2 `rules-library.md` 核心条目映射与合规扩展说明

- **色彩（`C1/C2/C4/C6`）**：每城虽有专属场景色（红/蓝/绿/琥珀交错，相邻城 Δhue ≥25°），但全部按“5 阶明度纸色”收敛，确保不与全稿唯一强调色 `accent-stamp`（`#C83E2B`）抢交互注意力；所有中性纸底与阴影统一使用带 `2%–3%` 暖偏的炭墨色 `rgba(28, 25, 22, ...)`（`R:C4`），禁用纯黑纯灰。
- **阴影规则增补建议（`K2-PAPERCUT`）**：【推断】[rules-library.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/rules-library.md) `K2` 原条文为「只有浮层用阴影；卡片不用」，主要针对 UI 扁平卡片。在营销长卷剪纸体系下，建议 Phase 2 显式增补 `K2-PAPERCUT` 豁免：允许**地标剪纸层与 `L5.5` 纸偶**使用且仅使用 `ApplyStyles` 预注册的 3 档物理纸厚阴影，信息文本区与档案卡片容器依然严格遵守 0 阴影规则。
- **特殊/敏感地标安全红线（继承自 [city-landmarks-atlas.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/city-landmarks-atlas.md) §0.4）**：
  - **天安门城楼（北京）**：严禁绘制领袖画像与墙体标语，只保留黄瓦大屋顶、红墙城台、5 拱门负形与双华表剪影；
  - **橘子洲·青年毛泽东艺术雕塑（长沙）**：严格对照官方正面视角参考图，保留庄重清晰的雕塑剪影轮廓与山体基座，严禁任何夸张变形、五官卡通化或非正面畸变；
  - **南山海上观音（三亚）、圣·索菲亚大教堂（哈尔滨）、灵隐寺·飞来峰（杭州）、鸡鸣寺·药师佛塔（南京）**：仅表达庄严建筑与外部宏大轮廓剪影，不画神像面部五官细节、不卡通萌化；
  - **IFS「爬墙熊猫」（成都）、世界之窗·埃菲尔铁塔（深圳）**：剥离一切商业商场招牌与景区商业 Logo，仅作地标形态剪影表达。

---

## 3. 批量工作流草案（端到端流水线与 65 地标成本估算）

### 3.1 端到端批量工作流图（参考图入库 → 风格转换 → 质检 → Ardot 组装）

```mermaid
flowchart TD
    A["阶段1: 参考图入库与校验 (docs/assets/references/ + manifest)"] -->|"仅放行 ✅ 图; ⚠ 图挂起补源"| B["阶段2: 本地确定性预处理 (Python + OpenCV + Pillow)"]
    B -->|"生成 400x400 坐标网格参考图 + Canny/XDoG 主线稿"| C{"分型路由决策 (依据地标形态 & 敏感白名单)"}

    C -->|"通道1: 规整建筑/敏感地标 (40个)"| D1["Agent 语义分层手写 SVG (含重复单元 defs/use 与 evenodd 镂空)"]
    C -->|"通道2: 有机/复杂轮廓 (14个, 非敏感)"| D2["img2img 硬边剪纸底图 -> K-Means降色 + VTracer Stacked / Recraft 抽矢量 -> Agent 合并为 3-5 层"]
    C -->|"通道3: 城墙/江浪/飞鸟/植物基底 (11个)"| D3["参数化 SVG 模板生成 (弧线/波浪/阵列表)"]

    D1 --> E["阶段3: 程序化纸艺精修脚本 (papercut_polish.py)"]
    D2 --> E
    D3 --> E

    E -->|"注入 5 阶城市色板 + 1px 纸厚边 + 3 档阴影标识 + 静态合规校验"| F["自动生成三合一质检卡: 原图 / 50%叠图 / 120px黑剪影"]
    F --> G{"阶段4: 分级质检 Gate"}

    G -->|"未通过 (比例偏差>5% / 路径超限 / 孔洞<4px / 黑剪影不可辨)"| C
    G -->|"通过 (Hero 15个逐一人工/Antigravity确认; 其余机器100%+抽检20%)"| H["阶段5: 双轨产出组装"]

    H -->|"轨A: 清洁 SVG HTML 打包页"| I1["Ardot MCP: register_assets -> html_to_ardot (兜底: 桌面端拖入SVG)"]
    I1 --> I2["batch_read 核验节点树 -> batch_edit 语义命名 + ApplyVariables 绑色 + ApplyStyles 挂阴影"]
    I2 --> I3["capture_screenshot + CaptureLayout 验收交付"]

    H -->|"轨B: 剥离固定底色后的内联 SVG 分层资产"| J1["直接注入 Web GSAP ScrollTrigger + Lenis 60fps 动效原型"]
```

### 3.2 Top15 城 65 地标通道分布清单（基于 `city-landmarks.json` 实盘清点）

【事实】`city-landmarks.json` 共计 **15 城 65 地标**（10 深度主线城 × 5 + 5 轻量收束城 × 3 = **15 Hero + 25 Midground + 25 Foreground**）。按形态特征与敏感红线划分如下：

| 执行通道 | 数量占比 | 覆盖范围与典型地标清单（与 `city-landmarks.json` 一一对应） | 关键工艺要求 |
| --- | --- | --- | --- |
| **通道 1：规整建筑 & 敏感隔离重绘** | **40 个 (61.5%)**<br>*10 Hero + 21 Mid + 9 Fore* | • **Hero (10)**：天坛祈年殿、东方明珠、大雁塔、广州塔「小蛮腰」、中山陵、橘子洲·青年毛泽东艺术雕塑 *(敏感)*、平安金融中心、黄鹤楼、圣·索菲亚大教堂 *(敏感)*、南山海上观音 *(敏感)*<br>• **Mid (21)**：故宫角楼、天安门城楼 *(敏感)*、陆家嘴「三件套」、外滩万国建筑博览群、宽窄巷子、安顺廊桥、朝天门来福士、解放碑、西安钟楼、大唐不夜城、雷峰塔、灵隐寺·飞来峰 *(敏感)*、镇海楼、鸡鸣寺·药师佛塔 *(敏感)*、南京长江大桥、爱晚亭、天心阁、中国华润大厦「春笋」、地王大厦（信兴广场）、厦门世茂双子塔、中央大街<br>• **Fore (9)**：鸟巢（国家体育场）、武康大楼、IFS「爬墙熊猫」*(去Logo敏感)*、李子坝轻轨穿楼、钱江新城「日月同辉」、杜甫江阁、世界之窗·埃菲尔铁塔（微缩）*(去Logo敏感)*、武汉长江大桥、金马碧鸡坊 | **绝对禁用外部商业 img2img 接触 8 个敏感实例**；所有建筑楼阁利用 `<defs>/<use>` 复用飞檐/拱窗单元，严格对齐 `400×400` OpenCV 网格线稿 |
| **通道 2：有机轮廓 / 复杂雕塑曲壳** | **14 个 (21.5%)**<br>*5 Hero + 2 Mid + 7 Fore* | • **Hero (5)**：成都·大熊猫（大熊猫繁育研究基地）、重庆·洪崖洞 *(山体+多层吊脚楼极复杂构图)*、杭州·西湖·断桥 *(湖山垂柳水波)*、昆明·石林 *(喀斯特峰林)*、厦门·鼓浪屿·日光岩 *(巨岩+亭阁)*<br>• **Mid (2)**：广州·五羊石像、武汉·武汉大学樱花（老斋舍·老图书馆）<br>• **Fore (7)**：豫园·九曲桥湖心亭 *(曲桥假山荷池)*、兵马俑（一号坑军阵）、陈家祠 *(繁复屋脊灰塑)*、沙面岛 *(洋楼与榕树冠)*、夫子庙·秦淮河 *(画舫水波)*、梅溪湖国际文化艺术中心 *(扎哈流线曲壳)*、深圳湾体育中心「春茧」*(流线网壳)* | 非敏感有机体先跑 1 次硬边 4–5 色剪纸概念底图 → 本地 K-Means 降色 + `VTracer (Stacked)` / `Recraft Vectorize` 抽取干净曲线 → SVGO 抽稀 + Agent 重建为 3–5 个带背衬的语义纸层（**洪崖洞优先用概念图辅佐 Agent 模块化重构**以防节点超标） |
| **通道 3：模块化基底 / 地貌 / 飞行单元** | **11 个 (17.0%)**<br>*0 Hero + 2 Mid + 9 Fore* | • **Mid (2)**：滇池·红嘴鸥、亚龙湾·椰林海岸<br>• **Fore (9)**：八达岭长城、武侯祠·红墙竹影、长江索道、西安明城墙（永宁门）、三潭印月、南京明城墙·中华门、环岛路·椰风寨、哈尔滨冰雪大世界、天涯海角 | 由 Agent 直接编写可跨城微调的参数化 SVG 模板（城墙垛口、海浪叠层、飞鸥/竹叶飞行粒子），直接对齐 [visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md) §2.7 的微性格飞行元素参数 |

### 3.3 本机工具链就绪度实盘检查（【事实】）

经本机实测探测，当前执行环境已具备核心预处理与媒体工具，开工前仅需补装 2 个轻量 CLI 工具：
- **已就绪**：`Python`（已含 `PIL / Pillow`、`cv2 / OpenCV`、`numpy`、`lxml`）、`node` / `npx`、`uv`、`ffmpeg`、`mmx`（MiniMax CLI）。
- **需补充（1 分钟零难度）**：`uv pip install vtracer`（开源 Rust 矢量描摹）、`npx svgo`（SVG 路径抽稀与节点精简）。无需配置 PyTorch / GPU（已验证本机 `torch=False`）。

### 3.4 批量成本与时长估算（分「15 Hero 先行」与「全量 65 地标」）

#### ① 现金成本估算（三档对比，均含 2.5× 重试/抽卡冗余系数）

| 方案档位 | 适用配置说明 | 15 Hero 总成本 | 全量 65 地标总成本 | 折合单地标外部现金成本 |
| --- | --- | --- | --- | --- |
| **档位 1 · 零外购纯订阅主力档（推荐 ★）** | 本地 Python/OpenCV/VTracer/SVGO + 已有 Antigravity（Nano Banana）概念辅助 + ZCode（GLM5.3 Flash）/ MCode（DeepSeek Flash）夜间订阅制空闲算力 | **$0.00（¥0）** | **$0.00（¥0）** | **$0.00（¥0）** |
| **档位 2 · 轻量云端混合提速档** | 仅对通道 2（14 个）及部分复杂架构（约 16 个，共 30 个）调 Qwen-Image-Edit（$0.03×2.5 抽卡 = $2.25）+ 对 14 个有机体调 Recraft Vectorize（$0.01×2 = $0.28） | **$1.28（≈ ¥9.3）** *(10 复杂/有机 Hero 抽卡 $0.85 × 1.5× 备选冗余)* | **$2.53–$5.53（≈ ¥18–¥40）** *(基础 $2.53，含 2× 备选重跑冗余上限 $5.53)* | **$0.04–$0.09（≈ ¥0.28–¥0.65）** |
| **档位 3 · 全商业高配 API 对照档（不推荐）** | 65 地标全量调用 Recraft V4 Pro Vector（~$0.25×3 抽卡）或 GPT-Image-1.5 High Edit（$0.133×3）+ Vectorizer.AI（$0.20） | **$10–$14（≈ ¥72–¥100）** | **$42–$59（≈ ¥305–¥425）** | **$0.65–$0.90（≈ ¥4.7–¥6.5）** *(且仍需人工拆景深层)* |

#### ② 工期与夜间并行排班估算（按 `PLAN.md` 03:00–10:00 窗口）

| 阶段批次 | 地标数量 | 单地标平均工时（预处理 + 转换 + 精修 + 质检 + 入库） | 双 Worker 并行总耗时（ZCode + MCode） |
| --- | --- | --- | --- |
| **Phase 2/3 前置：小样验证** | 2 个（祈年殿 + 洪崖洞） | 45–60 min/个（含 3 组对照实验 + `html_to_ardot` 实机调通） | **1.5–2.0 小时**（Antigravity 主导） |
| **第一波：15 Hero 主锚点** | 15 个 | 18–22 min/个（通道 1/2 已模板化，含叠图复核与 Antigravity 逐一确认） | **2.5–3.5 小时** |
| **第二波：25 Midground 中景** | 25 个 | 10–12 min/个（复用同类建筑/桥梁代码模板） | **2.0–2.5 小时** |
| **第三波：25 Foreground 基底** | 25 个 | 5–8 min/个（半数为通道 3 参数化模板复用） | **1.5–2.5 小时** |
| **全量合计（不含小样）** | **65 个** | 平均 **~11–14 min/个**（人工/串行需 12–15h） | **6.5–8.5 小时**（约 **1.5 个夜间窗口**吃满） |

---

## 4. 小样验证方案（Owner 定方向后、批量前必跑）

> 【推断】在正式放量 15 Hero / 65 地标前，必须以最小代价（总预算 `<$1`、耗时 `≤2 小时`）跑通「参考图 → 剪纸 SVG → Ardot 原生矢量图层 → Web 动效预览」全链路，消除 `html_to_ardot` 导入风险并校准实际工时。

### 4.1 选样方案（跨度最大的 2 个 Hero + 1 个可选有机快测）

1. **小样 ①：北京 · 天坛祈年殿**（`beijing/temple-of-heaven`）
   - **代表类型**：通道 1（规整中轴古建）＋ 严格 3 层对称结构；
   - **检验要点**：三重蓝瓦檐/红柱/三层白色圆台 3 层分离与搭接、鎏金宝顶 ≤10% 点缀色控制、禁止斗拱碎细节、`ApplyVariables` 动态换色。
2. **小样 ②：重庆 · 洪崖洞**（`chongqing/hongyadong`，同时是 [visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md) §5 推荐的 Phase 3 样板城）
   - **代表类型**：通道 1/2 混合极复杂建筑（高密度多层吊脚楼 + 山体崖壁 + 夜景灯火）；
   - **检验要点**：飞檐重复单元复用、山城琥珀 `#D9832E` + 辣椒红 `#C8322B` 5 阶配色、夜景无光斑纯色暖灯纸片表达、390px 手机小屏窗格与檐缝是否糊成噪点。
3. *（可选第 3 号快测样：成都·大熊猫 或 昆明·石林）*：若 Owner 同时关心纯有机无直线的曲线动物/岩石表现，可追加 1 个通道 2 地标同步验证 `VTracer (Stacked)` / `Recraft Vectorize` 抽稀效果。

### 4.2 A/B/C 三组小样对照实验设计

对上述 2 个地标分别跑以下三条工艺路径并横向对比（同源参考图来自 `docs/assets/references/`）：
- **对照组 X（纯 img2img + Stacked 自动矢量化）**：用 Gemini Nano Banana / Qwen-Image-Edit 生成 4–5 色硬边剪纸图 → `VTracer (Stacked)` / `Recraft Vectorize` 转 SVG → `papercut_polish.py` 精修。
- **对照组 Y（纯粹 OpenCV 线稿 + Agent 代码 SVG）**：本地 OpenCV 网格 + XDoG 线稿 → Agent 直接写语义 SVG → `papercut_polish.py` 精修。
- **实验组 Z（混合双轨预期最优解 ★）**：祈年殿走 Y；洪崖洞先出 1 张硬边 5 色剪纸概念参考图做块面归纳参考，同时叠加 OpenCV 网格锚定透视，由 Agent 按重复单元手写分层 SVG + `papercut_polish.py` 精修 → **并实机走完 `register_assets` → `html_to_ardot` → `batch_edit` 绑定变量与阴影**。

### 4.3 小样验收门禁清单（10 条量化标准，全过才放量）

| 维度 | # | 验收项 | 量化通过标准（Pass Gate） | 检查方式 |
| --- | --- | --- | --- | --- |
| **建筑正确性** | 1 | **轮廓与结构保真** | 与参考图 50% 半透明叠图对齐，关键屋檐层数（祈年殿 3 檐 / 洪崖洞层叠阶梯）、主体高宽比偏差 **≤5%** | `papercut_polish.py` 叠图 + 人眼 |
| | 2 | **1 秒黑剪影识别** | 全层填纯黑 `#000` 缩至 **120px 宽**，不看文字可在 **1 秒内**一眼认出地标名称 | 自动生成黑剪影卡 + Owner 盲测 |
| **美学与去 AI 味** | 3 | **零禁用样式** | 跨色相渐变 = **0**、`blur>40` 光斑 = **0**、统一黑外描边 = **0**、内嵌位图 `<image>` = **0**（符合 `R:C2/C3/K3/I7`） | Python SVG 解析自动扫描 |
| | 4 | **5 阶纸色与点缀控制** | 严格落入该城 5 阶明度梯队（相邻 L 差 10%–15%）；点缀色面积 **≤10%** | Python 像素面积统计 + 校验 |
| | 5 | **70/25/5 与小屏底线** | 素面留白占比 ≥70%，仅 1 处高密糖点；按 390×844 @1x 视口缩放后，所有负形孔洞短边 **≥4px**、最细结构 **≥1.5px** | Python 几何边界盒扫描 + 手机真机/模拟截图 |
| | 6 | **45° 光源与纸厚触感** | 1px 左上内高光 + 3 档阴影全部朝右下 `+x, +y`（偏差 ≤10°），无脏糊投影 | 截图放大 200% 人工核验 |
| **Ardot 与动效就绪** | 7 | **路径与图层轻量化** | Hero 独立纸层 **3–5 层**、总 `<path>` **≤35**（洪崖洞放宽至 ≤45 但须含 `<use>` 复用） | Python DOM 计数 |
| | 8 | **Ardot 原生矢量入库验证 ★** | 通过 `register_assets` + `html_to_ardot`（或兜底拖入）进入 Ardot 后，**`batch_read` 确认子节点为可编辑 Vector 路径组**（非整图 IMAGE），且可批量改名 `landmark/{city}/{tier}-{id}` 并绑定 `ApplyVariables`（裸色值 = **0**） | Ardot 本地 MCP 实机 `batch_read` + `CaptureLayout` |
| | 9 | **视差拆层与导出无穿帮** | 单层错位移动 ±15px（模拟聚拢视差）时**底层有完整背衬不露白缝**；从 Ardot `export_nodes(format="svg")` 导出后可直接内联进 Web 原型 | HTML 试跑 1 城聚拢测试 |
| **经济性回填** | 10 | **工时与成本校准** | 实测单地标端到端耗时 **≤20 min**、外部 API 成本 **≤$0.10**，据实更新 Phase 4 排班表 | 计时与账单统计 |

---

## 5. 风险清单、未验证项与兜底预案

| # | 风险 / 未验证项 | 影响程度 | 应对策略与兜底预案 |
| --- | --- | --- | --- |
| 1 | **`html_to_ardot` 导入内联 `<svg>` 的结构保留度尚未实机测试** | **高**（直接决定 Ardot 批量组装速度） | 在小样实验第 8 步**优先实机跑通**。若发现 `html_to_ardot` 将多层 `<g>` 压平或丢失 `fill-rule="evenodd"` 复合镂空，立刻启用**兜底方案**：按 `L1–L5` 拆分成单个 `<svg>` 文件通过桌面端批量拖入（或拆为单路径独立 HTML 导入），再用 `batch_edit` 自动编组与绑定变量；同时保留原多层 SVG 直供 Web 60fps 动效原型。 |
| 2 | **Ardot 纸厚高光、多层投影与 `multiply` 混合模式导出保真度** *(呼应 [visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md) §5)* | 中高 | 纸厚 `1px` 内高光**不要依赖专有图层内发光滤镜**，统一在 SVG 中用**几何偏移 1px 布尔裁切矢量条**表达，100% 跨软件无损；`L0` 纸纹混合模式如在导出 SVG 时失效，Web 端改用独立顶层 `<div class="paper-grain">` CSS `mix-blend-mode: multiply` 覆盖全舞台。 |
| 3 | **多 Worker 夜间并行导致的画风漂移** | 中 | 冻结 2 个小样 SVG 作为《标准编码范例》；所有 Worker 必须统一调用同一版 `papercut_polish.py` 注入色板与投影；**15 Hero 必须由 Antigravity 逐个截图审核通过后**，再放开 50 个 Midground/Foreground 并行。 |
| 4 | **上游参考图溯源缺口或 `⚠` 疑点图阻塞** | 中 | `docs/assets/references/` 正由并行 Worker 推进中；批量管线设置「就绪队列」机制——仅消费 `landmark-image-manifest.md` 标为 `✅` 的地标，先跑通已就绪 Hero，`⚠` 疑点地标先挂起等待补源，严禁在无确切参考图时靠模型臆测画建筑。 |
| 5 | **本地工具链缺口与夜间额度耗尽** | 低 | 开工前 1 分钟执行 `uv pip install vtracer` 并验证 `npx svgo --version`；65 地标任务按城市拆分在 ZCode 与 MCode 之间负载均衡，主力通道 1 零外部现金依赖，即使不充值第三方图像 API 也能全量交付。 |

---

## 6. 信息来源与参考文献

### 6.1 仓库内权威文档（【事实】）
- [PLAN.md](file:///C:/Users/chenziyu/project/Ardotcompetition/PLAN.md)（项目五阶段路线图、03:00–10:00 算力调度、原稿隔离与版权红线）
- [docs/rules-library.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/rules-library.md)（去 AI 味规则库 v1：`C1–C8`、`K1–K9`、`I1–I7`、`Y1–Y11`）
- [docs/award-style-notes.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/award-style-notes.md)（评审权重 70/25/5、AI 味 8 特征、图层拆分硬门槛）
- [docs/design-worker-playbook.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/design-worker-playbook.md) & [docs/ardot-mcp-guide.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/ardot-mcp-guide.md)（Ardot 本地 MCP 12 工具实机能力、`batch_edit`/`ApplyVariables`/`ApplyStyles`/`register_assets`/`html_to_ardot`）
- [docs/research/visual-motion-references.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/visual-motion-references.md)（多层剪纸美学 7 要素、70/25/5 密度、390×844 黄金线与 60fps 内联 SVG 性能规范）
- [docs/research/mascot-avatar-research.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/mascot-avatar-research.md)（`L5.5` 旅伴同源剪纸规范与 `AvatarPalette`）
- [docs/research/city-landmarks-atlas.md](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/city-landmarks-atlas.md) & [docs/research/city-landmarks.json](file:///C:/Users/chenziyu/project/Ardotcompetition/docs/research/city-landmarks.json)（Top15 城 65 地标、几何轮廓、矢量简化要点、色板与 §0.4 敏感红线）

### 6.2 外部模型定价、矢量化与 Ardot 工程参考（2025–2026 公开检索【事实】）
- **OpenAI `gpt-image-1` / `gpt-image-1.5` API 定价**：按 Low / Medium / High 分档（1024×1024 约 $0.009 / $0.034 / $0.133；1024×1536 约 $0.013 / $0.050 / $0.200，含图像/文本输入 token 计费）。
- **Google Gemini 2.5 Flash Image（Nano Banana）API 定价**：Vertex AI / AI Studio 输入 $0.30/1M tokens、输出 $2.50/1M tokens，折合 ~$0.02–$0.04/张。
- **BFL FLUX.1 Kontext API 定价**：Kontext Pro ~$0.04/张、Kontext Max ~$0.08–$0.10/张。
- **Recraft V3 / V4 / V4.1 API 文档与定价**：Unit 体系（$1 = 1,000 units，永不过期）；`img2img` ~$0.04、V4 Styles Vector ~$0.05、Direct Vector ~$0.08、Pro Vector ~$0.21–$0.30、Style 创建 ~$0.005、Standalone Vectorize ~$0.01–$0.011。
- **Alibaba Qwen-Image-Edit / ByteDance Seedream API 定价**：Qwen-Image-Edit 1K 约 $0.021–$0.030/张（参考图 ~$0.002–$0.003）、Pro 2K ~$0.0525–$0.06；Seedream 4.0/4.5 约 $0.018–$0.030/张，5.0 Pro 1K ~$0.04 / 2K ~$0.08。
- **矢量化与剪纸分割管线**：VTracer（`Stacked` vs `Cutout` 架构文档）、Vectorizer.AI（`Shape Stacking` 文档与 API 套餐：$9.99/月含 100 次，独立 API 50 次 $9.99 起至 $0.05/张）、Depth Anything V2 + SAM 2 景深切片与 StarVector / OmniSVG 端到端图像转 SVG 研究进展。
- **Ardot MCP 逆向解析与矢量文档**：`docs.ardot.tencent.com`（`register_assets` 临时上传/下载 URL → `html_to_ardot` 将 `<svg>` 标签原生解析为可编辑矢量图层工作流）。
