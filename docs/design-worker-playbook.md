# 设计 Worker 操作手册（MCP 改造流程 SOP）

> 版本：**v1.1**（2026-12-14 按实机 v2.2.0 校正）｜ 适用：赛道确定前的通用流程，UI / 营销通用
> **适用赛道：营销·年度旅行报告（v1.1 裁剪版）** ｜ 裁剪日期：2026-12-15 ｜ 依据：`docs/direction-decision.md` §1（赛道锁定）。**本版不删除任何历史内容**，只做三类标注：`【通用】`原样适用；`【改写】`步骤保留、UI 专属做法换成营销等效做法（海报 / 长卷 / 传播物料视角）；`【本赛道不适用】`UI 赛道专属内容，本赛道跳过。逐步骤的标注见各 S 节首行，汇总见 §10。
> 读者：**执行改造的 agent（设计 Worker）** 与 **验收的 owner**
> 配套：规则口径来自 `docs/rules-library.md`（下文写 `R:` 前缀即引用该文件的规则编号）；工具能力的实机结论见 `docs/ardot-mcp-guide.md` §0.5 与 `docs/local-mcp-test.md`
> 本文件的每条流程都写成三块：**调用要点 / 常见失败与恢复 / 验收标准**。没有验收标准的步骤不允许标记完成。
>
> **v1.1 改了什么（务必先看）**：v1.0 是按官方"18 个原子工具"写的，**实机不是那样**。客户端 2.35.8 的服务端只暴露 **12 个顶层工具**，旧的 `fetch_editor_state` / `fetch_file_info` / `apply_variables` / `get_available_fonts` / `capture_layout` / `locate_available_space` / `create_new_page` / `scan_exportable_resources` **都不是能直接调的工具名了**，而是 `batch_read` / `batch_edit` 里 `operations` 脚本中的**一行 operation**。按 v1.0 的写法去调会直接失败。

> **v1.1 裁剪版怎么读（营销·年度旅行报告）**：先看 §10 裁剪总表，再按 S0–S12 顺序执行；每个步骤标题下第一行「赛道标注」说明这一步在本赛道是通用、改写还是不适用。两条项目门禁先于本手册任何步骤：① **Phase 2 门禁（Owner 拍板）之前不上画布批量出图**（`PLAN.md` §0 第 2 条、§4 第 1 条）——Phase 1 只允许 S0–S3 的只读回读；② **原稿视觉隔离**（`PLAN.md` §0 第 3 条、`docs/direction-decision.md` §2 原则一）——原稿只做一次性只读文本提取，不截图、不看图、不沿用版式与配色。（2026-12-16 owner 拍板更新：原稿**纯文字要点已授权**只读提取并作为 Phase 2 参考要点使用，回读后生效——见 [docs/decisions/2026-12-16-owner-three-decisions-doc-alignment.md](decisions/2026-12-16-owner-three-decisions-doc-alignment.md)；视觉隔离不变。）

---

## 0. 工具形态速查（背下来这一节就够开工）

**顶层只有 12 个工具**，改造流程实际只会用到 7 个：

| 顶层工具 | 干什么 | 本手册用在哪 |
| --- | --- | --- |
| `batch_read` | 只读脚本：读文件/画布/节点/变量/字体/布局 | S1 S2 S3 S7 S10 S12 |
| `batch_edit` | 写脚本：建节点/改变量/建页面/复制/删除 | S6 S8 |
| `capture_screenshot` | 截图（返回落地文件路径） | S4 S9 |
| `export_nodes` | 导出 PNG/JPEG/WEBP/SVG/PDF/PPTX | S12 |
| `search_style_guide` | 搜风格候选 | S5 |
| `build_style_guide` | 建完整设计系统 | S5 |
| `fetch_guidelines` | 取官方分主题规范 | S5 |
| 其余 5 个 | `fetch_comments` / `upload_images` / `download_source_media` / `register_assets` / `html_to_ardot` | 按需 |

> **赛道标注（营销·年度旅行报告）｜【通用】**：12 个工具与下文的脚本语法全部通用。本赛道只有三处用法变化——`FetchComponentLib()` 从「查按钮 / 输入框组件」变成「查品牌组件与城市段落模板」（S8）；`CaptureLayout()` 报出的「重叠」在剪纸层叠长卷里可能是有意叠放，清零判据要改（S10）；`Insert` 示例里的「卡片」在本赛道是「画板 / 长卷分段 / 地标纸层」。另：**严禁对样本详情页 URL 用 `html_to_ardot`**——那等于把原稿视觉整页搬进文件，违反原稿隔离。

**`operations` 里能用的 operation（实测可用）**：

```js
// —— 读（batch_read）——
FetchFileInfo()                      // { fileName, fileUrl, fileId, permission }
FetchEditorState()                   // { currentPage, pageList, currentPageTopLevelNodes, selection, viewport }
Read(nodeId, { depth: 2 })           // { nodes: [...], issues }
GetChildren(nodeId)                  // { nodes: [...] }
Search([{ type: "FRAME" }])          // { nodes: [...] }　按 name 正则 / type 搜
LocateAvailableSpace({ pageId, width, height, direction })
GetAvailableFonts({ keywords: ["Inter"] })   // { fonts: [{ family, styles: [...] }], totalFamilies }
CaptureLayout(frameId, { problemsOnly: true })   // 数组；空 = 没问题
ScanExportableResources(nodeId?)     // { image: [...], svg: [...] }
FetchVariables()                     // { modeMap, variableSets }
FetchComponentLib()                  // { libraryKey, isLocal, components, componentSets }

// —— 写（batch_edit）——
const id = Insert(parentId, { type: "frame", name: "卡片", width: 320, ... })
Update(nodeId, { fills: [...] })
Copy(srcId, parentId, { name: "副本", x: 620 })
Move(nodeId, parentId, index?)
Delete(nodeId)                       // 对 page 也有效
ApplyVariables({ variables: { "集合名": { modes: ["Light"], variables: {...} } } })
ApplyStyles({ styles: { "卡片阴影": { type: "EFFECT", effects: [...] } } })
CreateNewPage({ name: "改造版_v1", select: true })
```

**五条脚本语法硬规矩**（违反直接整段失败，不是部分失败）：

1. **必须显式 `output(...)`**，否则 operation 跑了但什么都不返回（默认静默）。
2. **变量必须 `const` / `let` 声明**，裸赋值 `x = Insert(...)` 报错。
3. **写错一个标识符 = 整段解析失败、一个操作都不执行**（实测：`Undeclared identifier` 会让整次调用白跑）。所以别在一段脚本里塞没验证过的新写法。
4. **（2026-12-20 补）不能给对象成员赋值**：`out[key] = {...}` 实测报 `Parse error at line N, column C: Unexpected token '='`（列号精确指向那个 `=`），同样是整段一个操作都不执行。收集结果改用数组 `push`，计数用 `let n = 0; n += 1`。`submission/paper-scroll-annual-report/scripts/ardot_audit.py` 文件头记有完整清单：不能调用自定义函数、没有 `while`、不能递归，数组方法只有 `push` / `pop` / `indexOf` / `filter` / `map` / `reduce` / `join`。
5. **（2026-12-21 补）循环只认 `for (... of ...)`**：经典 `for (let i = 0; i < n; i++)` 报 `Only 'for (... of ...)' loops are supported`；要下标就写 `for (const i of [0, 1, 2])`。**不支持正则字面量**（`/\n/g` 报 `Unexpected character '\'`），换行替换用 `String(s).split("\n").join("|")`。

**脚本能力**：`for…of` / `if` / 三元 / 箭头函数 / 模板串 / 展开 `...` / `map` `filter` `find` `reduce` 都能用；上限 **500 个 operation、100 个 `output()`**、50000 步循环。

**文本宽度（2026-12-21 实测，很重要）**：Ardot 的实际字宽**比用字体文件（PIL）量的宽**，按字体文件算出的固定盒宽会在 Ardot 里折行。单行标签的做法：先 `U(id, {textAutoResize: "WIDTH_AND_HEIGHT"})`（`Insert` 同样接受该属性），回读 `width / height` 就是真实字宽，再按原边缘回位——右对齐的 `x = 右缘 − width`。需要多行换行的标题不要用。

**`Insert` 的两个进阶写法（2026-12-21 实测可用）**：① `I(parent, {type: "frame", svg: "<svg …>…</svg>", x, y, width, height, name})` 把 SVG 解析成带矢量子节点的 frame（circle / ellipse / line / polygon / path / `stroke-dasharray` / `fill-opacity` 均正常）；② `fills: [{type: "IMAGE", scaleMode: "FILL", imageHash: "<同文件已有的哈希>"}]` 直接复用文件里已有的图片（哈希从同类节点的 `Read` 结果里取）。

**结果转存的两种格式**：`Read` 的树超过阈值会转存到 `%TEMP%\.ardot\reads\*.jsonl`（首行 `_meta`，其后每个请求节点一行，超出读取深度的 `children` 是 id 字符串）；其他查询结果转存为整文件 JSON。被转存时 `output()` 只回 `{offloaded: true, summary: "… written to: <路径>"}`，脚本要按路径自己读。

---

## 0.1 两条前置纪律

1. **不读状态不动手。** 每一次会话（哪怕只是接着上一轮继续）都必须先跑 S0–S3，因为 owner 可能在你不在的时候手改过画布。跳过这步的后果是：你会按旧结构继续做，甚至把 owner 的修改当成「不一致」改回去。
2. **每批改完立刻截图。** 攒到最后一次看是最常见的翻车方式——发现方向错了时，已经改了 200 个节点。

> **赛道标注（营销·年度旅行报告）｜【通用】**：两条纪律照用。补三点：① Phase 1 只跑到 S3（只读回读），之后的步骤要等 Phase 2 门禁；② 「回读」在本赛道只读**自己新建的长卷页**，不回读原稿页的视觉；③ 原稿的文本回读只做一次（R1，**已授权**，其纯文字要点可作为 Phase 2 参考要点使用），产出 `sample-mkt2-content-brief.md` 后原稿视觉仍封存，后续会话不再对原稿跑 S3。

---

## 1. 角色分工（先定好，避免互相覆盖）

| 环节 | owner（人）决定 | 设计 Worker（agent）执行 |
| --- | --- | --- |
| 方向 | 改成什么调性、保留什么、放弃什么 | 复述一遍方向，写成一句话确认 |
| 规则取值 | 定主色、字阶、密度档 | 落成 Token 变量 |
| 结构 | 哪一块是主角、哪块降级 | 按层级重建，报结构差异 |
| 视觉验收 | 眯眼看落点、看像不像人做的 | 截图、跑布局自查、报数字 |
| 文案 | 最终措辞拍板 | 出 3 个备选 + 说明为什么 |

**交接规则**：owner 手改过画布后，Worker 第一步是 `batch_read` 回读 + 列出变化清单，等 owner 确认后再继续。不允许「顺手改回去」。

> **赛道标注（营销·年度旅行报告）｜【通用 + 补充】**：分工与交接规则照用。补充：「方向」一行在本项目由 **Phase 2 门禁**决定（Owner + Antigravity 拍板，`PLAN.md` §1），门禁前 Worker 不自行定调性；「文案」一行的 3 个备选不得出现 `赋能 / 奔赴山海 / 每一程都是热爱 / 不负韶华` 等 AI 营销腔（`PLAN.md` §4 第 2 条），数据与地理事实不得虚构。

---

## 2. 改造主流程（S0 → S12）

     S0 环境自检 + 连接适配器   ← 本版新增，最常卡的一步
     S1 FetchEditorState        ─┐
     S2 FetchFileInfo            ├ 只读阶段：确认我在哪、能不能写（可合并成 1 次 batch_read）
     S3 Read / Search            │
     S4 capture_screenshot      ─┘ Before 存档
     S5 search_style_guide / build_style_guide   → 方向候选 → 风格系统
     S6 ApplyVariables                           → 落 Token
     S7 GetAvailableFonts                        → 字体校验
     S8 FetchComponentLib + batch_edit           → 组件化重建
     S9 capture_screenshot                       → 逐批自查
     S10 CaptureLayout(problemsOnly)             → 交付前清零
     S11 迭代（回读人手改 → 再改）
     S12 ScanExportableResources + export_nodes  → 导出对照图

> **赛道标注（营销·年度旅行报告）｜【流程改写】**：UI 赛道是「看着原稿改」，本赛道是「隔离原稿、从研究衍生新长卷」。等效流程：
> `S0 环境自检 → S1–S2 读状态 / 权限 → S3 只读文本回读（R1，一次性；模板 docs/research/s3-content-audit-template.md）→ 【Phase 2 门禁：Owner 拍板方向】→ S5 方向候选（研究驱动）→ S6 Token → S7 字体 → S8 分批建长卷 → S9 逐批自查 → S10 清零 → S11 迭代 → S12 导出`
> 其中 S4「Before 存档」执行 Worker 不对原稿执行（见 S4 标注）；每个步骤在本赛道的适用性见 §10。

---

### S0 环境自检 + 连接适配器

> **赛道标注（营销·年度旅行报告）｜【通用】**：原样适用。无论是 R1 只读回读还是 Phase 3 之后的正式建稿，每次会话都从这一步开始；`adapters: 0` 就让 owner 点「立即连接」。

> **这是 v1.1 新增的独立步骤，也是实机踩坑最多的一步。跳过它，后面每一步都会返回 `NO_ADAPTER`。**

**调用要点**（顺序不能换：**先起服务 → 再开文件 → 再确认已连接**）

1. 打健康端点：
   ```bash
   curl http://127.0.0.1:50501/api/v1/health
   # {"version":"2.2.0-be219dbb","connections":{"mcpServers":0,"adapters":1}}
   ```
   端口以客户端首页 MCP 设置里显示的为准（默认 50501，被占用会自动换）。
2. **看 `connections.adapters`，这是关键字段**：
   - `adapters: 1` → 编辑器已连上，可以开工；
   - `adapters: 0` → 服务活着但**编辑器没连适配器**，让 owner 在编辑器**右侧栏「本地 MCP」点「立即连接」**，状态变「已连接」后再重试。
3. 真实验证一发（比 health 更可靠）：
   ```js
   // batch_read
   const f = FetchFileInfo();
   const s = FetchEditorState();
   output({ file: f.fileName, permission: f.permission }, "file");
   output({ page: s.currentPage, pages: s.pageList }, "state");
   ```
   能返回文件与页面 = 通了。

**常见失败与恢复**

| 现象 | 原因 | 恢复动作 |
| --- | --- | --- |
| 连接被拒 / `curl exit 7` | 客户端没启动，或它的 MCP 服务没起来 | **让 owner 干净重启一次客户端**（关掉所有 Ardot 进程再启动）。见下方"首启陷阱" |
| `NO_ADAPTER: No design file is open or connected` | **不是"没开文件"，是编辑器标签页没连适配器**（v1.0 这条写错了） | 右侧栏「本地 MCP」→「立即连接」；判据看 health 的 `adapters` 是否为 1 |
| 文件已开、`adapters` 仍是 0 | 先开文件、后起服务，该标签页**不会自动重连** | 点「立即连接」；或关掉该标签页重新打开 |
| 端口不通但客户端在跑 | 端口被换掉了 | 去客户端 MCP 设置抄实际端口 |
| 弹窗报"连接不上本地 MCP 服务" | 客户端**首次启动**时自带的 mcp-server 会短暂监听后退出 | 干净重启一次客户端即可常驻（见下方"首启陷阱"） |

**首启陷阱（必须知道）**：客户端**首次启动**时，它自带的 `mcp-server.exe` 会在 50501 上监听一两秒就退出（日志只有 `Same or newer instance is running`，没有报错），此后所有请求都连不上。**干净重启一次客户端**后它拉起的实例才常驻。
⚠️ **不要**自己手动 `Start-Process .../resources/ArdotMCP/mcp-server.exe` 当常规方案——手动实例虽然 health 正常，但**和编辑器没有配对关系**，所有画布操作照样 `NO_ADAPTER`。手动启动只能当诊断手段。

**验收标准**：health 里 `adapters: 1`，且一次 `batch_read` 能返回 `fileName` + `permission` + `currentPage`。三个都有才算过 S0。

---

### S1 `FetchEditorState()` —— 我在哪

> **赛道标注（营销·年度旅行报告）｜【通用】**：原样适用。补充：本项目的文件里会同时存在 owner 复制进来的原稿页与自己新建的长卷页——`currentPage` 指向原稿页时只允许做 R1 的只读文本回读；`selection` 非空时先确认 owner 不是正在手改。

**调用要点**
- 每次任务开局第一个跑，不要凭上一轮的记忆操作。
- 读三样：当前活跃文件、活跃画布（页面）、当前选区。选区非空时要先确认「owner 是不是想让我只改选区」。
- 建议和 S2 合并成**同一次 `batch_read`**（省调用、省一轮往返）。

**常见失败与恢复**
- 返回空 / 无活跃文件 → 让 owner 在客户端里点开目标页面；或改用云端 MCP 并显式传 `fileUrl`。
- 返回的是样本文件而不是自己的文件 → **停手**。样本多为 `permission: readonly`，下一步会失败；按官方流程先把样本复制进自己的文件。
- 同时开着多个文件时，不传 `fileUrl` 会返回可用文件列表让你选 —— 这时**显式传 `fileUrl`**，别猜。

**验收标准**：能明确说出「文件 = X，页面 = Y，选区 = 空 / N 个节点」。说不出来就不许进 S2。

---

### S2 `FetchFileInfo()` —— 我能不能写

> **赛道标注（营销·年度旅行报告）｜【通用 · 一处改写】**：权限判断照用，但本赛道有两种目标：**回读原稿（R1）只需要 `readonly`**，样本是只读属正常，不要去复制；**正式建稿必须在 owner 自己的参赛文件里 `readwrite`**。下表「复制样本到自己的文件」这一步在本项目由 owner 在浏览器侧完成（`docs/direction-decision.md` §4.1），Worker 不打开、不截图原稿页。交付前把分享链接改成评审可访问，照旧是硬门槛。

**调用要点**
- 只读四样：文件名、文件链接、文件 ID、**当前用户权限**（`readonly` / `readwrite`）。
- 权限必须是 `readwrite`。`readonly` 能连上但改不动，越早发现越省时间——而且服务端会直接给你一句 `permissionNotice`「只读，禁止调用编辑工具」，看到这句立刻停手。

**常见失败与恢复**

| 现象 | 原因 | 恢复动作 |
| --- | --- | --- |
| `permission: readonly` | 直接打开的是样本 / 别人的文件 | 回到官方流程：样本画布全选复制 → 粘贴到自己的 Ardot 文件 → 在自己的文件里开工 |
| 链接不是公开的 | 默认私有 | 提醒 owner 交付前把链接改成评审可访问（这是提交硬门槛） |

**验收标准**：`permission === "readwrite"`，且文件是自己的参赛文件（不是官方样本）。

---

### S3 `Read` / `Search` / `GetChildren` —— 图层盘点

> **赛道标注（营销·年度旅行报告）｜【改写】**：UI 赛道的 S3 是对原稿做**视觉盘点**（节点数、字号档、圆角档、色值、阴影容器）。本赛道**禁止对原稿记录任何视觉属性**（`PLAN.md` §0 第 3 条、`docs/direction-decision.md` §2 原则一：原稿只做一次性只读**文本**提取）。等效做法：S3 = R1 只读**内容模块**回读——只抄屏序、标题、指标名、数字原文、CTA 与小字，产出「内容模块实测表」，模板见 `docs/research/s3-content-audit-template.md`（按推导骨架 18 主线 + 6 边缘模块逐行对照）。下文四种读法、分批纪律、返回精简的处理全部照用；「盘点要产出数字」一段里的字号 / 圆角 / 色值 / 阴影**对原稿不适用**，只用于 S10 对自己新稿的交付自查。

**调用要点**
- 四种读法，按目的选：
  ```js
  const root = Read("2:1", { depth: 3 });          // 已知 nodeId：精读子树，depth 控制层级
  const kids = GetChildren("2:1");                  // 只要直接子级
  const frames = Search([{ type: "FRAME" }]).nodes; // 按 type 过滤：数 Frame
  const texts  = Search([{ type: "TEXT" }]).nodes;  // 按 type 过滤：数字号
  // 按 name 正则搜同类元素，如 Search([{ name: "^card/" }])
  ```
- **一次调用里把要数的一次数完**（`batch_read` 最多 500 operation）：先把计数类 `Search` 全跑一遍，再对可疑子树 `Read`。
- 大文件返回会被精简（`children: "..."`），**要分批读**：先 `Read(根, { depth: 2 })` 拿骨架，再按需深入。
- 盘点要产出数字，不要产出形容词。至少要数出：节点总数、Frame 数、TEXT 数、distinct 字号 / 字重 / 圆角 / 色值个数、带阴影容器数、命名是否规范。

**常见失败与恢复**
- 返回被精简、拿不到属性 → 缩小 `depth`，或对单个子树重新 `Read`。
- 节点 ID 对不上 → 目标可能被复制过（复制后子节点 ID 会重新生成），重新读一次父节点拿新 ID。
- 名字全是 `Frame 12` → 先别改名，记入诊断（这是要写进 design.md 的「系统层」证据），到 S8 再批量改。
- 出现 `issues: ["Some nodes do not have the specified properties will be omitted"]` → 正常提示，不是错误，说明部分节点缺你问的属性。

**验收标准**：交得出一张「原稿实测表」——节点数、字号档数、圆角档数、强调色个数、阴影容器数、命名不合规节点数。这张表是 design.md 诊断章节的原料。

> **赛道标注（营销·年度旅行报告）｜【改写】· 验收标准**：交得出一张**内容模块实测表**——25 行（文件层 1 行 + 24 个骨架模块）回读状态全部为「已核对」，无空白单元格，且未记录任何颜色 / 字体 / 坐标 / 版式信息。这张表是正式 brief 与 design.md「信息要点映射」的原料；上面的视觉盘点口径在本赛道只用于自己新建的长卷稿。

---

### S4 `capture_screenshot` —— Before 存档

> **赛道标注（营销·年度旅行报告）｜【本赛道不适用（对原稿）】**：Before 存档是 UI 改造「看着原稿改」的做法。本项目执行 Worker **不得对原稿截图，也不得查看原稿截图**（原稿视觉隔离）；「改造前」一侧由 owner 用官方样本页或自行截图保留，供 Phase 4–5 的前后对照图使用。本节的工具用法（一次 ≤10 个节点、节点必须可见、给 `screenShotDir`）在 S9 对自己新建的长卷页照常适用。

**调用要点**
- 它是个**顶层工具**（不是 operation），参数：`{ nodeIds: ["..."], screenShotDir: "<已存在的绝对目录>" }`。**server 3.0.0 起 `screenShotDir` 事实必填**：不传会返回 `capture_screenshot: screenShotDir is required`（`tools/list` 的 schema 里它仍标成可选，别被误导）。目录建议放系统临时目录，不要放进仓库素材区。
- **一次把需要的节点全传进去**（服务端建议单次 ≤10 个），返回落地文件路径，例如 `Saved 1 screenshot(s): 2:7 → ...png`。
- 节点必须在画布可见范围内，否则截空。

**常见失败与恢复**
- 截出空白 → 目标节点在可视范围外，用 `batch_read` 拿坐标后让 owner 滚动，或先 `LocateAvailableSpace` 确保位置。
- 图片太大 → 分区块截。
- 报 `capture_screenshot: screenShotDir is required` → 没给 `screenShotDir`，补上绝对路径。（2.2.0 时代不传会走默认目录并回一串 base64，server 3.0.0 起直接报错。）

**验收标准**：有一份和原稿对应的 Before 截图存档，后面每一步都能与之对照。

---

### S5 `search_style_guide` / `build_style_guide` —— 方向候选与风格系统

> **赛道标注（营销·年度旅行报告）｜【改写】**：① 搜索的题材词用「年度旅行报告 / 城市剪纸地标 / 连续长卷 / 旅行年报」，不用 UI 题材词；② `fetch_guidelines` 的 7 个主题里只取 `landing-page` / `slides` 作参照，`web-app` / `mobile-app` / `table` / `code` / `tailwind` 五个是 UI 赛道专属，本赛道不适用；③ 本项目的方向不是在这里搜出来的——Phase 1 研究已给出初始工作假设（剪纸地标四面聚拢至黄金分割线 + 连续长卷，见 `docs/research/visual-motion-references.md`、`docs/research/cities-landmarks.md`），S5 只用来验证与补候选，且 **Phase 2 门禁（Owner 拍板）之前不 `build_style_guide`、不落正式系统**（`PLAN.md` §0 第 2 条、§4 第 1 条）；④ 验收标准里的「30 秒说清为什么是这个方向」保留，对照物换成品类雷区（`docs/research/genre-benchmarks.md` §6）而不是 UI 样本。下表「题材（如工业检测 SaaS 后台）」是 UI 赛道示例，本赛道换成上面的题材词。

**调用要点**
- 顺序是：先 `search_style_guide`（6 个维度：风格 / 配色 / 字体 / 布局 / 场景 / 构图，`styleKeywords` 必填），**owner 选定 2–3 个方向**后，再 `build_style_guide` 把选中的候选物化成完整设计系统。
- 不要跳过搜索直接 build —— 那等于让模型替你决定方向，会回退到训练里的平均值（紫蓝渐变 + 三等分卡片的来源就是这个）。
- build 出的规范必须**再叠一层** `docs/rules-library.md` 的规则：风格指南给的是「长什么样」，规则库管的是「不许长成什么样」。
- 需要官方通用规范时用 `fetch_guidelines`（`topic` 必填，主题：`web-app` / `mobile-app` / `table` / `landing-page` / `slides` / `code` / `tailwind`）。

**常见失败与恢复**

| 现象 | 原因 | 恢复动作 |
| --- | --- | --- |
| 候选全是同一类（都极简 / 都奶油纸） | 查询词太窄 | 换维度搜：按「题材」而不是按「风格」搜（如「工业检测 SaaS 后台」） |
| 风格与样本题材不匹配 | 踩了 R:Y6 / 第 8 类 AI 味 | 退回搜索，把题材关键词写进查询 |
| build 出的规范里仍有渐变 / 发光 | 模型回退 | 用规则库的禁用项覆盖它，写进 Token 注释 |

**验收标准**：有一份可执行的设计系统 md（含颜色表、字阶表、间距阶、效果规则），且能在 30 秒内向 owner 说清「为什么是这个方向，没选另外两个」。

---

### S6 `ApplyVariables`（在 `batch_edit` 里）—— 落 Token

> **赛道标注（营销·年度旅行报告）｜【改写】**：「底 / 面 / 浮层 / 文字三级 / 描边两级 / 品牌 1 / 语义 3，≥11 个颜色变量」是 UI 界面的角色位。本赛道等效结构（R:Y6；`docs/research/cities-landmarks.md` §4.3，以 Phase 2 定稿的《城市设计原则》为准）：**纸底 1 个（全稿统一暖米白）+ 文字 2–3 级 + 每城「主色 1 + 辅色 1 + 点缀 1」**。面 / 浮层 / 描边两级 / 语义色 3 个这些 UI 角色位，以及 `is-compact` / `font-scale` 这类 BOOLEAN / STRING 变量，**本赛道不适用**（长卷没有卡片、弹窗、输入框）；暗色模式（`modes: ["Light", "Dark"]`）本赛道不要求。间距 {0,4,8,12,16,24,32,48,64} 照用；字号仍是 6 档，但取**营销档 14/18/24/36/56/88**（R:T3），不是 UI 档 12/14/16/20/28/40。
> **赛道改写后的验收标准（营销·年度旅行报告）**：`FetchVariables()` 能看到「纸底 + 文字 + 城市色」三类集合，Top15 每城 3 个色值齐全且相邻城市主色不撞（S10 复核裸色值 0 处）。

**调用要点**
- **`apply_variables` 不再是工具名**，它是 `batch_edit` 脚本里的一次调用：
  ```js
  ApplyVariables({
    variables: {
      "Brand": {
        modes: ["Light", "Dark"],          // 要暗色模式就在这一步建第二个 mode
        variables: {
          "brand-primary": { type: "COLOR", value: { r: 0.15, g: 0.39, b: 0.92, a: 1 } },
          "space-16":      { type: "FLOAT", value: 16 },
          "radius-card":   { type: "FLOAT", value: 12 },
          "is-compact":    { type: "BOOLEAN", value: false },
          "font-scale":    { type: "STRING", value: "display" }
        }
      }
    }
  });
  ```
- 类型：`COLOR` / `FLOAT` / `BOOLEAN` / `STRING`；默认**合并**（`replace: false`），不需要先删后建。
- 按 `docs/rules-library.md` §1.1 建结构：底 / 面 / 浮层 / 文字三级 / 描边两级 / 品牌 1 / 语义 3，≥11 个颜色变量。
- 间距与字号用 `FLOAT`：间距 {0,4,8,12,16,24,32,48,64}，字号 6 档（R:S1、R:T3）。
- ⚠️ **变量集的 COLOR 允许 `a`，但节点 fill 不允许**（见 S8 的坑），两处写法不一样。

**常见失败与恢复**

| 现象 | 原因 | 恢复动作 |
| --- | --- | --- |
| 变量建了但图层没引用 | 只建了变量，没回写节点 | 在 S8 的 `batch_edit` 里显式把 fill / 间距绑到变量，不能靠「新建的会自动用」 |
| 同义变量重名（`brand` / `primary` / `main` 并存） | 分批建的时候没查已有的 | 先 `FetchVariables()` 读现状，再决定是补还是改 |
| 集合名 / 变量名带 `$` 或 `:` 被拒 | 命名限制 | 去掉这两个字符 |
| 改了一个色，画布没变 | 图层上是硬编码，没绑变量 | 这正是要修的东西；列入 S8 的 update 清单 |

**验收标准**：`FetchVariables()` 返回的集合覆盖 §1.1 的 11 个角色位；画布上没有变量之外的裸色值（这条在 S10 复核）。

---

### S7 `GetAvailableFonts()`（在 `batch_read` 里）—— 字体校验（别跳过）

> **赛道标注（营销·年度旅行报告）｜【通用 + 补充】**：字体校验原样适用，营销稿更不能跳过——标题字一旦 fallback，整张长卷的气质就变了。补充三条：① 字体 ≤2 套（R:T2 / R:Y5）：中文 1 套 + 数字 / 拉丁 1 套，标题与正文分别校验；② 优先 Ardot 在线字体库里有的中文字体，本地字体必须确认会嵌入或导出时转曲（S12）；③ 缺字体就换等价字体并在 design.md 记下替换理由。

**调用要点**
- 建文本节点**之前**调。字体不在列表里会静默 fallback，质感断崖下跌，而且截图看不出来（你本地有、评审端没有）。
  ```js
  const f = GetAvailableFonts({ keywords: ["Inter", "Noto Sans", "思源黑体"] });
  output({ total: f.totalFamilies, hit: f.fonts.map(x => x.family + " [" + x.styles.join(", ") + "]") }, "fonts");
  ```
- `keywords` 是**字体家族名关键词数组**（最多 20 个），不是题材词。
- 返回的 `styles` 是**该家族精确的 style 名**（`Regular` / `SemiBold` / `Semi Bold`… 各家族写法可能不同）。**写 `fontName` 必须照抄返回的字符串**，不要自己拼 `"Semi Bold"`。
- 优先选 Ardot **在线字体库**里有的中文字体；本地字体必须确认文件会嵌入或在导出时转曲。

**常见失败与恢复**
- 想要的中文字体不在列表 → 换等价字体（同为几何黑体 / 人文黑体），并在 design.md 记下替换理由。
- 已在画布上的文本字体不在列表 → 这批文本要重设，列入 S8 的 update 清单。
- `fontName.style` 写错 → 不会报错但会静默降级，**照抄返回的 style 字符串**是唯一安全做法。

**验收标准**：画布上所有 TEXT 节点的字体名都在 `GetAvailableFonts` 返回列表内，且 style 字符串逐字一致。

---

### S8 `FetchComponentLib` + `batch_edit` —— 组件化重建

> **赛道标注（营销·年度旅行报告）｜【改写】**：① 「组件化」保留，但组件不是按钮 / 输入框 / 卡片，而是**城市段落的可复用单元**——批次顺序改为「地标纸层（原子）→ 单城段落骨架 → 逐城内容 → 城间衔接 → 批量改名」（`PLAN.md` §1 Phase 4 明确要求 Token / 组件化 / 图层命名清零）；② 「状态变体」（default / hover / disabled，R:K6）是 UI 交互组件的要求，**本赛道不适用**——长卷里对应的「变体」是每城换主色与地标层，同中有异（`docs/direction-decision.md` §2 原则四）；③ 「UI 稿按 R:I7 一律用色块占位，不用生图」在本赛道改写为：地标与主视觉一律**原创矢量 / 剪纸再创作**，不用 AI 生图、不用商用摄影图（`PLAN.md` §4 第 3 条版权红线；整图层提交不受理），R:I7 给营销 KV 留的生图口子在本项目不用；④ 批次纪律、填色写法、失败恢复表全部通用；命名沿用「类型 / 名称」，例如 `landmark/hero`、`section/chongqing`（示例，Phase 2 可改）。
> **赛道改写后的验收标准（营销·年度旅行报告）**：「原稿的 IA 与功能数量不增不减」是 UI 赛道的保留信息架构要求；本赛道对应的是**原稿的信息模块（R1 内容清单）只增不减**——正式 brief 列出的模块必须在新长卷里有落点（`docs/direction-decision.md` §3「信息要点映射」）；每批完成有截图；命名全部符合「类型 / 名称」。

**调用要点**
- 先用 `batch_read` 里的 `FetchComponentLib()` 看有没有可复用组件 / 组件集合（返回 `{ libraryKey, isLocal, components, componentSets }`），**能建实例就别重画**。
- `batch_edit` 的写操作：`Insert` / `Copy` / `Update` / `Move` / `Delete` / `GenerateImage` + `CreateNewPage` / `ApplyVariables` / `ApplyStyles`。
- **批次纪律**：
  1. **每批 5–25 个操作**是最优区间（不是硬错误线）；硬上限是**单次 500 个 operation**。质量优先的话按「原子组件 → 骨架 → 内容 → 状态 → 改名」切 3–5 批；
  2. **每个新建节点都要主动给有意义的 `name`**（R:K7）。注意：v2.2.0 **不会因为你没给 name 而报错**（v1.0 说的"必须带 binding name 否则报错"是错的），但交付时可读性直接扣分；
  3. **不要 Update 刚 Copy 出来的节点的子节点** —— 子节点 ID 会重新生成，会打空。
- 建议批次顺序：**原子组件 → 主结构骨架 → 各区块内容 → 状态变体 → 批量改名**。
- 一次只改一类属性（先全改颜色，再全改间距），比一锅端更容易定位失败。
- `Insert` 会自动做重叠检测，给你 `issues: ["node(...) will overlap existing nodes"]` —— 看到就去挪位置，别忽略。
- UI 稿按 R:I7 一律用色块占位，不用生图。

**填色写法（踩过坑，照抄）**

```js
// ✅ 正确
fills: [{ type: "SOLID", color: { r: 0.15, g: 0.39, b: 0.92 } }]
// ❌ Unrecognized key(s): 'a' at [0].color   —— 节点 fill 不接受 alpha
fills: [{ type: "SOLID", color: { r: 0.15, g: 0.39, b: 0.92, a: 1 } }]
// ❌ Expected object at [0].color, but received 'string'   —— 也不接受 hex 字符串
fills: [{ type: "SOLID", color: "#2664EB" }]
```

**常见失败与恢复**

| 现象 | 原因 | 恢复动作 |
| --- | --- | --- |
| `Undeclared identifier 'X'` | 脚本里有拼错的/不存在的函数名，**整段不执行** | 改对标识符重发；不要在一段里塞没验证过的写法 |
| 报错 `Root node must be a container, not a page` | 把 pageId 传给了需要容器的 operation（典型是 `CaptureLayout`） | 传 Frame 节点 ID |
| 超出操作数 | 超过 500 | 拆批，按「原子组件 / 骨架 / 内容」切 |
| 改了没反应 / 打空 | 对刚复制节点的子节点做 Update | 先 Copy → 重新 `Read` 拿新 ID → 再 Update |
| 复制出来的节点重叠 | 坐标没给 | 用 `LocateAvailableSpace` 先找位置，或显式给 x / y |
| 一批里个别失败 | 部分操作无效（如目标已删） | 读 `issues` 定位失败项，只重发失败的那些，不要整批重发 |

**验收标准**：每批完成后 `capture_screenshot` 一次；结构上原稿的 IA 与功能数量不增不减；命名全部符合「类型 / 名称」（R:K7）。

---

### S9 `capture_screenshot` —— 逐批自查

> **赛道标注（营销·年度旅行报告）｜【通用 + 补充】**：逐批截图照用，只截自己新建的长卷页。看三件事之外再加三件：④ 有没有滑回「一页一屏割裂切屏」的分页方式或任何原稿式版式（原稿隔离）；⑤ 文案里有没有 `赋能 / 奔赴山海 / 每一程都是热爱 / 不负韶华` 类 AI 腔（`PLAN.md` §4 第 2 条）；⑥ 城市名、地标名、城市数据是否来自已核实的研究文档（`docs/research/cities-landmarks.md`、`docs/research/verification-log.md`），不现编。

**调用要点**
- 每批 `batch_edit` 结束立刻截。看三件事：① 有没有明显错位 / 溢出；② 有没有偷偷加回渐变、光斑、第三个强调色；③ 和 Before 比，改善是不是可见。
- **服务端每次返回都会提醒你「analyze each image」——照做，真的把图看一遍**，别只存不看。
- 截图要**和 owner 一起看**，不要自己判「通过了」。

**常见失败与恢复**
- 看到渐变 / 发光回来了 → 这是模型回退，用规则库禁用项再压一遍，别只删一次（会反复出现）。
- 发现方向不对 → 立刻停，回去和 owner 对方向，不要继续铺其余区块。

**验收标准**：每批都有截图对照，且没有「AI 回退」迹象（渐变、光斑、装饰徽章、第三强调色）。

---

### S10 `CaptureLayout(problemsOnly=true)`（在 `batch_read` 里）—— 交付前清零

> **赛道标注（营销·年度旅行报告）｜【改写】**：「必须跑到返回 `[]`」在 UI 稿成立；剪纸层叠长卷里**地标纸层的有意叠放会被报成重叠**。本赛道清零判据改为：**溢出 / 裁剪类 = 0**（竖屏长卷的文案溢出是最低级失分点）；**重叠类逐条人工确认**——属于构图叠放的记入「有意重叠清单」并写进《城市设计原则》，不属于的才修。根节点传整条长卷的 Frame（不能传 pageId）。裸色值 0 处、字体全部可用两条照用。

**调用要点**
- **根节点必须是容器（Frame），不能传 pageId**：
  ```js
  const issues = CaptureLayout("2:1", { problemsOnly: true });  // "2:1" 是 Frame
  output({ count: issues.length, issues }, "layout");
  ```
- 只返回重叠 / 裁剪 / 溢出这类问题节点。**必须跑到返回 `[]` 才算过**，不能「大概看了一下」。
- 顺带在同一次 `batch_read` 里跑 `FetchVariables()`，核对没有变量外的裸色值。

**常见失败与恢复**

| 问题类型 | 常见原因 | 恢复动作 |
| --- | --- | --- |
| `Root node must be a container, not a page` | 传了 `0:1` 这类 pageId | 换成 Frame 节点 ID |
| 文本溢出 | 宽度设为自适应内容 + 文案变长（官方坑） | 固定宽度 + 限制行数，或做长文案压力测试（R:T7） |
| 元素重叠 | 绝对定位冲突，或 flex 顺序错 | 改成 flex 自动布局，少用绝对定位 |
| 裁剪 | 父容器开了裁剪 + 子元素超框 | 关裁剪或放大父容器 |
| 图表超框 | 包围盒没算进去 | 单独校图表容器尺寸 |

**验收标准**：`problemsOnly` 返回空数组；裸色值 0 处；字体全部可用。

---

### S11 迭代 —— 回读人手改，别改回去

> **赛道标注（营销·年度旅行报告）｜【通用】**：原样适用。补充：回读与变化清单只针对 owner 的**新长卷页**；owner 若直接改了原稿页，不回读其视觉，只在清单里记「原稿页有改动（未回读）」。

**调用要点**
- owner 在画布上手改之后，第一件事是 `batch_read` 回读 + **列变化清单**（改了什么、改了几处），发给 owner 确认，再继续。
- 不列出变化就直接继续，会出现两种情况：按旧方案覆盖掉人的修改，或把人的修改当「不一致」自动改回去。这两种都会让 owner 失去信任。

**常见失败与恢复**

| 现象 | 原因 | 恢复动作 |
| --- | --- | --- |
| 回读结果和上一轮完全一样 | 读到的是旧快照，或 owner 改的是另一个页面 | 核对 `FetchEditorState()` 的活跃页面，再补一次 `batch_read` |
| 说不出改了哪几处 | 盘点粒度太粗 | 按节点 ID 逐个比对，只报「新增 / 删除 / 属性变化」三类 |
| 自己改完后 owner 又说"我改过的没了" | 你覆盖了人的修改 | 立即停止批量写操作，用历史或 Before 截图恢复，并把变化清单先发给 owner |
| owner 的修改触发了布局问题 | 人的改动往往不做对齐 | 只修问题、不改设计意图；修完把「修了什么」单独列出来给 owner 确认 |

**验收标准**：每次接续前有一份「变化清单」，且 owner 确认过。

---

### S12 `ScanExportableResources` + `export_nodes` —— 导出对照图

> **赛道标注（营销·年度旅行报告）｜【改写 + 补充】**：导出对象是**自己新建的长卷页与规范页**；「同尺寸、同裁切的 Before / After 对照图」里 Before 一侧由 owner 侧提供（Worker 不截原稿，见 S4 标注）。营销补充：① 社媒素材（BONUS ②）优先导出 PNG（`scale` 2–3），前后对照与提案用 PDF 合并多个 Frame；② SVG 只用于把单城地标矢量交接给 Web 动效原型；③ **60fps 动效录屏不在 MCP 流程里**，由 Web / HTML 原型另行产出（`docs/direction-decision.md` §3）；④ 交付前确认文本字体已嵌入或转曲（评审端没有本地字体）。

**调用要点**
- 先扫范围（在 `batch_read` 里）：`const s = ScanExportableResources("2:1")` → `{ image: [...], svg: [...] }`；再 `export_nodes` 导出。
- `export_nodes` 是**顶层工具**，参数 `{ nodeIds, outputDir, format, scale }`。**`format` 是大小写敏感的小写枚举**：`png` / `jpeg` / `webp` / `svg` / `pdf` / `pptx` / `pagx` / `html`。传 `"PNG"` 直接报 `format: Invalid input`。
- `scale` 默认 2（SVG / PDF / PPTX / HTML 忽略此项）。
- **（2026-12-21 补）批量自查可以走导出而不是截图**：`export_nodes` 每批 ≤ 5 个节点，PNG 落盘后用 Read 逐张看；`capture_screenshot` 每个修复批只允许 ≤ 2 次，留给收尾确认。长任务可能返回 `status: pending` + `taskId`，带 `taskId` 原样再调一次取结果。
- **PDF 模式可把多个 Frame 合并成一个文件** —— 前后对照、Keynote 提案都靠这个。
- 导出的图是社媒素材（BONUS ②）和 design.md 附录的来源。

**常见失败与恢复**
- `format: Invalid input` → 改成小写枚举。
- 导出空白 / 缺图层 → 检查节点是否被隐藏或不在导出范围；用 scan 结果核对数量。
- 导出太大 → 分批或降 `scale`。
- 需要传本地图补位 → `upload_images`（单次 ≤20 项，PNG / JPEG / WEBP）。

**验收标准**：有一张同尺寸、同裁切的 Before / After 对照图，手机上能看清。

---

## 3. 写操作纪律（汇总）

1. **每批 5–25 操作最顺**，硬上限单次 500 operation。
2. **每个新建节点都给有意义的 `name`**（R:K7）。不报错，但交付要扣分。
3. **不对刚复制节点的子节点做 Update**。
4. **一次一类属性**：先颜色，再间距，再字号，再文案 —— 便于定位失败。
5. **新页面用 `CreateNewPage({ name: "改造版_v1" })`**，原页面不动 —— 这是保留 IA 的证明，也是评审要看的前后对照。它返回新 pageId，后续 `Insert` 拿它当 parent。
6. **新页面位置用 `LocateAvailableSpace({ pageId, width, height, direction })`** 找（返回 `"Find empty space at x: 620, y: 0 on Page (0:1)"`），不要手算坐标压到旧稿上。
7. **一段脚本里别混没验证过的新写法**——一个拼错的标识符会让整段白跑。

> **赛道标注（营销·年度旅行报告）｜【通用 · 一处改写】**：七条照用。第 5 条的页面命名在本赛道示例为「年度旅行报告_长卷_v1」「城市设计原则_规范页」；「原页面不动」在本项目指 owner 复制进来的原稿页不动——它是「改造前」的对照证据，Worker 不在上面做任何写操作，也不进去看。

---

## 4. 禁止事项（硬红线，任何情况都不做）

| # | 禁止 | 为什么 |
| --- | --- | --- |
| 1 | **不做整图替换 / 不把设计稿拍成一张图贴上去** | 提交硬门槛：整图（扁平化单图层）不受理 |
| 2 | **不做破坏性删除**：不删原页面、不删原稿主体 Frame、不批量 Delete 未确认的节点 | 评审要判断「是否保留原 IA」；删了无法对照，且不可恢复（`Delete` 对 page 也生效，格外小心） |
| 3 | **不在官方样本文件上直接改** | 样本多为 `readonly`；即使可写也违反「复制到自己的文件」这一流程 |
| 4 | **不硬编码颜色** | 改一个色要改 40 处，评审一眼看出没有体系 |
| 5 | **不用 AI 生图填 UI 关键位置** | 风格漂移是 AI 味最大来源之一（R:I7） |
| 6 | **不改回 owner 手改过的地方** | 人的判断是这次比赛的核心资产 |
| 7 | **不把渐变 / 发光 / 第三强调色加回来** | 模型回退的典型表现（R:C1 / C2 / C3） |
| 8 | **不交 `Frame 12` 式图层名** | 可交付性直接扣分（R:K7） |
| 9 | **不在未跑 `CaptureLayout` 的情况下说「做完了」** | 溢出 / 重叠是最低级的失分点 |
| 10 | **不虚构数据** | 汇总对不上分项（如「7 ↓ 12」）是设计不专业的直接证据（R:U2） |
| 11 | **不对原稿截图、不看原稿视觉**（样本详情页、`docs/assets/samples/`、owner 复制进来的原稿页；含对样本 URL 用 `html_to_ardot`） | 项目铁律：原稿只做一次性只读文本提取，之后彻底隔离视觉（`PLAN.md` §0 第 3 条；`docs/direction-decision.md` §2 原则一） |
| 12 | **不沿用原稿的版式、配色、组件风格、分页方式** | 同上；跟着原稿做就失去原创性，也拿不到「跳出来」的评审分 |
| 13 | **不在 Phase 2 门禁前上画布批量出图** | `PLAN.md` §0 第 2 条、§4 第 1 条；方向未定先画等于返工 |
| 14 | **文案不出现 `赋能 / 奔赴山海 / 每一程都是热爱 / 不负韶华` 等 AI 营销腔；地理事实（D 类）不编** | `PLAN.md` §4 第 2 条；`docs/research/sample-mkt2-content-brief-skeleton.md` §1.2 |

> **赛道标注（营销·年度旅行报告）｜【通用 · 第 5 条改写】**：第 11–14 条为营销·年度旅行报告赛道追加（2026-12-15）；第 1–4、6–10 条全部通用；第 5 条「不用 AI 生图填 UI 关键位置」在本赛道改写为「**不用 AI 生图做地标与主视觉**，一律原创矢量 / 剪纸再创作」（`PLAN.md` §4 第 3 条）。

---

## 5. 错误码与现象速查（实机版）

| 症状 | 最可能原因 | 第一动作 |
| --- | --- | --- |
| `NO_ADAPTER` | **编辑器标签页没连适配器**（不是没开文件） | 右侧栏「本地 MCP」→「立即连接」；查 health 的 `adapters` 是否为 1 |
| 连接拒绝 / `curl exit 7` | 客户端未启动，或首启 mcp-server 已退出 | 干净重启一次客户端，再打开文件 |
| `permissionNotice: read-only` | 打开的是样本 / 别人文件 | 复制到自己的文件再改 |
| `Unrecognized key(s): 'a'` | 节点 fill 的 color 带了 alpha | 改成 `{ r, g, b }` |
| `Expected object at [0].color` | 节点 fill 的 color 写成了 hex 字符串 | 改成 `{ r, g, b }` 对象 |
| `format: Invalid input` | `export_nodes` 的 format 用了大写 | 改小写枚举 (`png`…) |
| `Root node must be a container, not a page` | 给 `CaptureLayout` 传了 pageId | 传 Frame ID |
| `Undeclared identifier 'X'` | 脚本里函数名拼错，**整段不执行** | 改对标识符重发 |
| `will overlap existing nodes`（issues） | Insert 位置压到已有节点 | 用 `LocateAvailableSpace` 挪位置 |
| 更新无效 | 改了刚复制节点的子节点 | 重读拿新 ID |
| 截图空白 | 节点在可视范围外 | 移动画布或分区块截 |
| 字体看着不对 | style 名没照抄，静默降级 | `GetAvailableFonts` 校验并照抄 |
| 云端 429 | 超过 20 次 / 分钟 或 600 次 / 天 | 降频、合并调用，或切本地 MCP（本机已可用） |

> **赛道标注（营销·年度旅行报告）｜【通用】**：全部照用。本赛道的高频场景是 Phase 4 批量复制城市，优先本地 MCP；一段 `batch_read` 里把多城的计数一次数完。

---

## 6. 与规则库的接口（哪一步用哪一节）

| 流程步骤 | 依赖 `rules-library.md` 的 |
| --- | --- |
| S3 盘点 | §5 机器可查清单（要数的就是那些） |
| S5 方向 | §1.1 调色板结构、§3 营销版式（若走营销） |
| S6 Token | §1.1 色彩、§1.2 间距、§1.3 字号（T3 六档） |
| S8 重建 | §1.4 组件（K1–K9）、§1.5 留白对齐（L1–L5）、§2 UI 专属 / §3 营销专属 |
| S9 自查 | §1.6 微交互、§1.7 图形、§4 八类 AI 味对照 |
| S10 清零 | §5 机器可查清单（全部） |
| S12 导出 | §6 人眼清单（对照图判断用） |

> **赛道标注（营销·年度旅行报告）｜【读法改写】**：上表是通用写法，本赛道这样读 `rules-library.md`——

| 流程步骤 | 本赛道读 rules-library 的 |
| --- | --- |
| S3 内容回读 | 不适用（规则库面向设计稿，原稿不做规则体检） |
| S5 方向 | §3 营销专属 Y1–Y11（必读，尤其 Y1 一页一句话、Y6 配色出自题材、Y10 数据页一个大数字）；§1.1 只取「先建结构再挑色值」的做法 |
| S6 Token | §1.2 间距、§1.3 字号取营销档 14/18/24/36/56/88（T3）、字体 ≤2 套（T2 / Y5）、字距（T6） |
| S8 重建 | §1.7 图形（I1 / I2 通用，I7 按赛道改写）、§1.5 留白对齐（L2 营销 ≥40%、L3 每屏一个最重、L4 非等分）、§3 营销专属 |
| S9 自查 | §4 八类 AI 味对照、§7 黑名单、`docs/research/genre-benchmarks.md` §6 品类雷区 |
| S10 清零 | §5 机器可查清单（「溢出、重叠、裁剪」一项按 S10 赛道标注拆成溢出 / 裁剪清零 + 重叠人工确认；「变量模式 U5」本赛道不要求） |
| S12 导出 | §6 人眼清单（「前后并排」一条由 owner 侧执行） |
| 不适用 | §2 UI 赛道专属 U1 / U4–U7（U2 数字自洽、U3 真实内容仍适用于文案与数据） |

---

## 7. 一轮改造的时间盒（建议）

| 阶段 | 步骤 | 时间盒 | 产出 |
| --- | --- | --- | --- |
| 摸底 | S0–S4 | 20 min | 原稿实测表 + Before 截图 |
| 定向 | S5 + owner 拍板 | 15 min | 一句话方向 + 风格系统 |
| 立系统 | S6–S7 | 20 min | 变量集 + 字体校验通过 |
| 重建 | S8（分批）+ S9 | 主力时间 | 骨架 → 内容 → 状态 |
| 收口 | S10–S12 | 20 min | 问题清零 + 对照图 |

> 摸底与收口加起来控制在 1 小时内。中间的重建是唯一可以花大块时间的地方——因为它才是「改得好不好看」那 70%。

> **赛道标注（营销·年度旅行报告）｜【改写】**：上表是「单轮改造」的时间盒，对应到本项目是 **Phase 3 的样板城市一轮**（`PLAN.md` §1）。整体节奏由五阶段倒排决定（12-20 23:59 截止）：摸底 = S0–S3 只读回读 + S5 方向（Phase 2 门禁拍板），重建 = Phase 3 两座样板城市 → Phase 4 批量复制，收口 = Phase 4 末的清零与对照导出 → Phase 5 提交。批量复制阶段每一城都要走一遍 S8 → S9 → S10 的小循环。

---

## 8. 待补

- [x] ~~等本地 MCP 连通后，把 S0 的健康检查与 S10 的核对写成一段脚本~~ → 本地 MCP 已连通（2026-12-14），S0/S10 的写法见正文
- [x] ~~把 S3 的「原稿实测表」做成模板文件，让每轮改造直接填~~ → 已补（2026-12-15，营销赛道版）：`docs/research/s3-content-audit-template.md`——内容模块实测表，按推导骨架 18 主线 + 6 边缘模块逐行对照，含客户端重开后的填充步骤
- [x] ~~赛道确定后，删掉 §2 里不适用的分支（UI 或营销），避免手册臃肿~~ → 赛道已定为**营销·年度旅行报告**（2026-12-15）；按协调者要求**不删除**，改为标注：头部「适用赛道」行 + 各步骤「赛道标注」+ §10 裁剪总表

## 9. 来源

- **实机结论（优先）**：`docs/local-mcp-test.md`（完整时间线 + 逐项回填 + 5 个坑）、`docs/ardot-mcp-guide.md` §0.5（12 工具与 operation 对照表）
- 官方工具清单（口径 18 个，实机 12 个）：https://docs.ardot.tencent.com/ardot-mcp/features.html ；https://docs.ardot.tencent.com/ardot-mcp/best-practices.html
- `batch_read` / `batch_edit` 脚本语法（服务端 MCP 资源 `text://ardot/tool-usage/batch-read`、`text://ardot/tool-usage/batch-edit`）
- `NO_ADAPTER` 与排障：https://docs.ardot.tencent.com/en/ardot-mcp/troubleshooting.html
- 权限与频率限制（600 / 天、20 / 分钟）：https://docs.ardot.tencent.com/ardot-mcp/permissions-billing.html
- 本地 / 云端 MCP 取舍：`docs/ardot-mcp-guide.md`；https://docs.ardot.tencent.com/ardot-mcp/desktop-mcp.html
- 官方改造最佳实践：https://docs.ardot.tencent.com/best-practices/ardot-codex-ui-refactor.html
- 规则口径：`docs/rules-library.md`
- **本项目（营销·年度旅行报告，v1.1 裁剪版追加）**：`docs/direction-decision.md`（赛道锁定与四条硬原则）；`PLAN.md` §0 / §4（门禁与防呆）；`docs/research/cities-landmarks.md` 与 `city-landmarks.json`（城市池、地标、配色规则、2025 官方数据）；`docs/research/visual-motion-references.md`（纸色、动效参数、三态分镜）；`docs/research/genre-benchmarks.md`（年度报告品类惯例与雷区）；`docs/research/sample-mkt2-content-brief-skeleton.md`（R1 推导骨架）；`docs/research/s3-content-audit-template.md`（S3 内容模块实测表模板）

---

## 10. 赛道裁剪总表（营销·年度旅行报告 · v1.1 裁剪版新增）

> 用法：开工前对照本表决定每一步做不做、怎么做；细节看对应 S 节的「赛道标注」。历史内容全部保留，UI 赛道专属内容以 `【本赛道不适用】` 标出，不删除。

| 步骤 | UI 赛道原意 | 本赛道标注 | 营销等效做法（海报 / 长卷 / 传播物料视角） |
| --- | --- | --- | --- |
| S0 环境自检 | 连接本地 MCP | 【通用】 | 原样适用；R1 回读与正式建稿都从这步开始 |
| S1 FetchEditorState | 确认文件 / 页面 / 选区 | 【通用】 | 原样适用；原稿页只允许 R1 只读回读 |
| S2 FetchFileInfo | 确认写权限 | 【通用 · 一处改写】 | 回读原稿只需 `readonly`；正式建稿在自己的参赛文件 `readwrite`；复制样本由 owner 做 |
| S3 图层盘点 | 对原稿做视觉盘点，出「原稿实测表」 | 【改写】 | 只读**内容模块**回读，出「内容模块实测表」（`docs/research/s3-content-audit-template.md`）；视觉盘点指标只用于自己的新稿 |
| S4 Before 存档 | 截原稿作对照 | 【本赛道不适用（对原稿）】 | Worker 不截原稿；Before 一侧由 owner 保留 |
| S5 方向与风格系统 | 搜风格、建设计系统 | 【改写】 | 题材词换成年报 / 剪纸地标 / 长卷；`fetch_guidelines` 只取 `landing-page` / `slides`；Phase 2 门禁前不 build |
| S6 落 Token | UI 角色位 ≥11 色 + 间距 + 字号 | 【改写】 | 纸底 1 + 文字 2–3 级 + 每城主色 / 辅色 / 点缀；字阶取营销档；语义色 / 浮层 / 描边 / 暗色模式不适用 |
| S7 字体校验 | 校验字体可用 | 【通用 + 补充】 | 中文 1 套 + 数字 / 拉丁 1 套；标题与正文分别校验；嵌入或转曲 |
| S8 组件化重建 | 复用组件库，按 IA 重建，状态变体 | 【改写】 | 城市段落模板 + 地标纸层组件；变体 = 每城换色与地标层；不用 AI 生图；信息模块只增不减 |
| S9 逐批自查 | 每批截图看 AI 回退 | 【通用 + 补充】 | 只截新稿；加查原稿式分页、AI 腔词、数据来源 |
| S10 交付前清零 | 布局问题清零 | 【改写】 | 溢出 / 裁剪清零，重叠逐条人工确认（有意叠放）；根节点传长卷 Frame |
| S11 迭代 | 回读 owner 手改 | 【通用】 | 只回读新长卷页 |
| S12 导出对照图 | 导出前后对照 | 【改写 + 补充】 | 只导出新稿；Before 由 owner 提供；动效录屏走 Web 原型 |

**UI 赛道专属内容清单（本赛道不适用，原文保留在各节）**

- 对原稿的视觉盘点指标：节点数 / 字号档 / 圆角档 / 强调色 / 阴影容器 / 命名不合规数（S3 验收标准）——对原稿禁止记录，只用于自己新稿的 S10；
- 对原稿的 Before 截图与「看着原稿改」（S4）；
- `fetch_guidelines` 的 `web-app` / `mobile-app` / `table` / `code` / `tailwind` 五个主题（S5）；
- 变量集里的 面 / 浮层 / 描边两级 / 语义色 3 个角色位、BOOLEAN / STRING 变量、暗色模式（S6）；
- 组件库里的按钮 / 输入框 / 卡片组件与「状态变体」（default / hover / disabled，R:K6）（S8）；
- 「原稿 IA 与功能数量不增不减」的保留信息架构要求（S8 验收标准）——改为「信息模块只增不减」；
- `CaptureLayout` 重叠必须清零（S10）——改为有意叠放人工确认；
- 字号 UI 档 12/14/16/20/28/40（S6）——改用营销档 14/18/24/36/56/88；
- `rules-library.md` §2 UI 赛道专属 U1 / U4–U7（§6 标注）。

**本赛道追加的红线（见 §4 第 11–14 条）**：不对原稿截图、不看原稿视觉；不沿用原稿版式 / 配色 / 分页；不在 Phase 2 门禁前上画布批量出图；文案不出现 AI 营销腔、地理事实不编。
