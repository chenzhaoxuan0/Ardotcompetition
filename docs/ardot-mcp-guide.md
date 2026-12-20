# Ardot MCP 接入指南（参赛可用性调研）

> 调研时间：2026-12-14 ｜ 来源：腾讯设计 Ardot 官方文档 docs.ardot.tencent.com（ardot-mcp 全章）+ 实机端点探测
> 面向读者：owner（只需按第 4 节步骤填好配置即可用）、以及后续要驱动画布的 agent

---

## 0. 结论先行（三句话）

1. **Ardot MCP 是真实可用的，且比赛明确允许**。官方提供 **18 个工具**，能直接创建/编辑画布图层、读写 Design Token、截图自查、导出资源。活动页原文：*"设计手法不限，支持使用 Ardot AI、**通过其他 Agent 调用 Ardot MCP** 或人工手搓的方式进行设计"*——所以这条路合规，且产出天然是"图层拆分的完整设计稿"，符合硬约束。
2. **鉴权方式不是 Bearer token，而是 OAuth 授权**。本仓库 `.mcp.json` 里 `headers.Authorization: Bearer <token>` 的写法是错的（那是 401 的真正原因），不需要 owner 去"找 token"，而是**在 agent 里点一次浏览器授权**。
3. **首选本地 MCP**（`http://127.0.0.1:50501/api/v1/mcp`，免授权、无调用次数限制），因为改造赛需要**大量编辑操作**，而云端 MCP 有 **600 次/天、20 次/分钟** 的频率墙，一次改造很容易打满。

---

## 0.5 实机校正（2026-12-14 23:52 跑通后修订，优先看这一节）

装了 Windows 客户端 2.35.8、跑通全链路后，有 **3 处与本文原始调研不一致**，以本节为准：

**① 工具不是 18 个，是 12 个。** 服务端 `serverInfo` = `ardot 2.2.0-be219dbb`，`tools/list` 返回 12 个：

```text
search_style_guide   build_style_guide   register_assets    fetch_comments
batch_read           batch_edit          capture_screenshot download_source_media
export_nodes         upload_images       html_to_ardot      fetch_guidelines
```

旧的"18 个原子工具"（`fetch_editor_state` / `fetch_file_info` / `fetch_variables` / `apply_variables` / `get_available_fonts` / `capture_layout` / `locate_available_space` / `create_new_page` / `fetch_component_lib` / `scan_exportable_resources` / `fetch_styles` / `search_styles` 等）**并没有消失**，而是变成了 `batch_read` / `batch_edit` 里面的**脚本式 operation**：

| 你要做的事 | 现在怎么写（`operations` 参数里是一段脚本） |
| --- | --- |
| 读编辑器状态 | `output(FetchEditorState(), "state")` |
| 读文件/权限 | `output(FetchFileInfo(), "file")` ← `permission: readonly \| readwrite` |
| 读 Token | `output(FetchVariables(), "vars")` |
| 建/改变量集 | `ApplyVariables({ variables: { "Set": { modes: ["Light"], variables: {...} } } })` |
| 读节点 | `const n = Read(nodeId)` / `Search([{ type: "FRAME" }])` |
| 查字体 | `GetAvailableFonts({ keywords: ["Inter"] })` |
| 查布局问题 | `CaptureLayout(frameId, { problemsOnly: true })` |
| 找空白区 | `LocateAvailableSpace({ pageId, width, height, direction })` |
| 新建页面 | `CreateNewPage({ name, select })` |
| 建节点 | `const id = Insert(parentId, { type: "frame", name: "卡片", width: 320, ... })` |
| 改节点 | `Update(nodeId, { fills: [...] })` |
| 删/移/复制 | `Delete(id)` / `Move(id, parent, index)` / `Copy(src, parent, overrides)` |

**这反而是好事**：一次调用能跑一串 operation（上限 500 个操作、100 个 `output()`），比旧的"一工具一调用"省得多，正好绕开云端 20 次/分钟的墙。

**② 官方文档没写、但必须做的一步：连适配器。** 文件打开了 ≠ 能读画布。要先在编辑器右侧栏「本地 MCP」点「立即连接」，状态显示"已连接"（`/api/v1/health` 的 `adapters` 从 0 变 1），否则所有画布操作返回 `NO_ADAPTER`。详见第 8 节"实机踩到的坑"。

**③ 还有两个工具我们的原始清单完全没提到**：`html_to_ardot`（远程 HTML 直接转成可编辑图层——对"从现有网页改设计"的场景比手搓 `batch_edit` 快一个量级）和 `register_assets` / `download_source_media`（素材上传/取原始像素）。

---

## 0.6 2026-12-20 复检：版本漂移与 ZCode 挂载坑

> 记录：[docs/decisions/2026-12-20-ardot-mcp-link-check-and-zcode-mount-fix.md](decisions/2026-12-20-ardot-mcp-link-check-and-zcode-mount-fix.md)

**① 版本已变。** 客户端 2.35.8 → **2.37.9**（2026-12-17 更新），MCP server `2.2.0-be219dbb` → **`3.0.0-4ce4c8ef`**，协议 `2025-06-18`。工具仍是 12 个，但 **`html_to_ardot` 已下线，换成 `import_to_ardot`**：必填 `format`（`html` 或 `pagx`）和 `pageId`，HTML 用 `htmlUrl`；长任务返回 `status: pending` 加 `taskId`，带原参数重调一次取结果。§0.5 的工具表以本节为准。

**② ZCode 不读项目根的 `.mcp.json`**，只读 `~/.zcode/cli/config.json` 的 `mcp.servers`（工作区级是 `<repo>/.zcode/config.json`）。这个文件是严格 schema：server 条目里出现任何非标准键（例如 `_note`），**整条被丢弃**，日志里只留一条 warning（`config.mcp_server.skipped` / `Unrecognized key`）。说明文字写进文档，不要写进配置。

**③ 怎么判断真的挂上了。** 新会话的工具表里有 `mcp__ardot-local__*`；~~或 health 的 `connections.mcpServers` ≥ 1~~（**实测无效**，见 ④）；或 `~/.zcode/cli/log/zcode-<日期>.jsonl` 里有 `"event":"mcp.server.connected"` 且 `mcpServerName` 为 `ardot-local`。2026-12-20 之前 ZCode 从未挂上过，此前的 Ardot 作业都是脚本直连 JSON-RPC 做的（`submission/paper-scroll-annual-report/scripts/ardot_audit.py` 的 `rpc()`）。

**④ 2026-12-20 22:03 新会话验证：ZCode 原生挂载通过。** 12 个 `mcp__ardot-local__*` 出现在工具表并完成原生调用（文件信息 / 5 页寻址 / 251 变量 / 截图回图全部与基线一致），日志首次出现 `mcp.server.connected`（`ardot-local`）。同时定下三条实测口径：health 的 `connections.mcpServers` 对 ZCode 恒为 0（无状态 HTTP，按请求建连、用完即断，**不能当挂载判据**）；server 3.0.0 的 `capture_screenshot` 必须给 `screenShotDir`（不传直接报错，尽管 schema 标成可选）；统计原生调用量看 `tool.call.started` / `tool.call.completed`（`mcp.tool.call` 只记失败）。详见同一记录第九节。

**⑤ 云端 `ardot-remote` 已在 ZCode 用户级配置补齐**（`type: http`，`https://ardot.tencent.com/mcp`），待 Owner 在 **Settings → MCP** 点「打开授权」完成浏览器 OAuth；步骤、失败处理与限流边界见同一记录第十节。ZCode 不在 Ardot 客户端「MCP 设置」的 agent 列表里，只能手写配置。

---

## 1. 两种接入方式对比（选哪个）

| 维度 | 云端 MCP（Remote） | 本地 MCP（Desktop） |
| --- | --- | --- |
| 服务名 | `ardot-remote` | `ardot-local` |
| 地址 | `https://ardot.tencent.com/mcp` | `http://127.0.0.1:50501/api/v1/mcp` |
| 鉴权 | **OAuth 授权**（首次浏览器点"同意授权"） | **无需授权** |
| 前置条件 | 无（不装客户端也能用） | 装 Ardot 客户端 + **打开一个设计文件** |
| 调用频率 | **600 次/天、20 次/分钟** | 无额外限制（等同手动编辑） |
| 文件大小 | 大文件响应慢 | 客户端能打开就能操作，无限制 |
| 计费 | 公测期限时免费，未来转付费 | 不计费 |
| 适用 | agent 跑在装不了客户端的服务器/沙箱 | 本机大量编辑、改造赛主战场 |

> **本机环境（Windows 10）判断**：Ardot 有 Windows 客户端（官方故障排查文档给出 Windows 日志路径 `%LOCALAPPDATA%\ardot\logs`），本地 MCP 可行。但历史资料里"优先支持 macOS 桌面端"是早期说法，Windows 端体验需实机验证一次（见第 7 节验证清单）。

**选型建议**：
- **主用本地 MCP**（Claude Code / CodeBuddy / Codex / Cursor 任一都行）做真正的改造编辑；
- **云端 MCP 作为备份/协作**：给另一个 agent 读稿、或者临时在没装客户端的机器上改。

---

## 2. MCP 工具清单（18 个，官方 features 页原样整理）

> ⚠️ **实机校正**：v2.2.0 客户端实际暴露 **12 个**顶层工具，下表的工具已并入 `batch_read` / `batch_edit` 的 operation。**以 §0.5 为准**，本节保留官方原始口径用于对照。

### 2.1 查询类（读）
| 工具名 | 用途 | 改造赛用法 |
| --- | --- | --- |
| `fetch_editor_state` | 当前编辑器状态：活跃画布、用户选区、打开的文件 | **每次任务开局第一个调**，确认"我现在在哪张画布上" |
| `fetch_file_info` | 文件名/链接/文件 ID/当前用户权限 | 开工前确认自己有没有写权限（只读权限改不动） |
| `batch_read` | 批量查节点：按 name/type 正则搜索、按 nodeId 精确查、控制深度与属性 | 读样本稿的图层结构，做改造前盘点 |
| `capture_screenshot` | 节点或区域截图（单次建议 ≤10 张） | **改造闭环的核心**：改完必截图自查 |
| `capture_layout` | 布局结构树，支持 `problemsOnly=true` 只返回重叠/裁剪问题节点 | 交付前跑一遍，抓对齐/溢出问题 |

### 2.2 设计系统（"去 AI 味"最值钱的一组）
| 工具名 | 用途 |
| --- | --- |
| `fetch_variables` | 读 Design Token（颜色、间距、字号），可直接生成 CSS |
| `apply_variables` | 创建/更新变量集合，支持多模式（Light/Dark），类型 COLOR/FLOAT/BOOLEAN/STRING，默认合并 |
| `fetch_component_lib` | 读本地组件库里的组件与组件集合，供 `batch_edit` 建实例前先发现可复用组件 |
| `fetch_guidelines` | 取设计规范指引，7 个主题：`table` / `landing-page` / `web-app` / `mobile-app` / `slides` / `code` / `tailwind` |
| `search_style_guide` | 跨风格/配色/字体/布局搜索风格指南候选，提供创意方向 |
| `build_style_guide` | 基于上面选中的候选，构建完整设计系统，输出含颜色/字体/间距/效果的 Markdown 规范 |

> **关键洞察**：改造赛要的不是"再生成一版 AI 稿"，而是**一套自洽的 Token + 组件**。`apply_variables` + `build_style_guide` 是让稿子"看起来像人做的"的底层手段——因为 AI 味的典型来源正是"每个区块各用一套随手写的颜色和间距"。

### 2.3 编辑操作（写）
| 工具名 | 用途 | 限制 |
| --- | --- | --- |
| `batch_edit` | 批量设计操作，6 种类型：**Insert / Copy / Update / Move / Delete / Image**（Image = 生成或获取图片） | **单次 ≤25 个操作**；Insert/Copy/Replace 每个操作必须有 **binding name** |
| `locate_available_space` | 按方向（上/右/下/左）+ 尺寸找画布空白区，可指定参考节点与最小间距 | 用于把新页面摆在旧稿旁边，不重叠 |
| `create_new_page` | 在当前 `.ardot` 文件新增空白页面（CANVAS），可命名/指定插入位置/是否跳转焦点 | 改造建议"另开一页"，保留原稿对照 |

### 2.4 资源与导出
| 工具名 | 用途 |
| --- | --- |
| `scan_exportable_resources` | 扫描节点树，按类型（image/svg）返回可导出资源，先定范围与格式 |
| `export_nodes` | 导出 PNG/JPEG/WEBP/SVG/PDF（PDF 模式可把多个 Frame 合并成一个文件） |
| `upload_images` | 批量上传本地图片作为图像填充打到指定节点，PNG/JPEG/WEBP，单次 ≤20 项 |

### 2.5 辅助
| 工具名 | 用途 |
| --- | --- |
| `get_available_fonts` | 取可用字体列表（family + style），**建文本节点后务必校验**，否则字体 fallback 立刻拉低质感 |

---

## 3. 能力边界：它能做什么 / 不能做什么

**能做（已确认）**
- 在画布上插入真实图层节点（Frame、文本、形状、组件实例），带 flex 布局与 fill/stroke/cornerRadius 等属性；
- 建/改 Design Token 与多主题模式；建组件与实例；
- 截图自查、布局问题自查、批量导出切图；
- 在同一个 `.ardot` 文件里开新页面做并排对照。

**不能做 / 有疑问（需实机验证）**
- **工具清单里没有"新建设计文件"这一类工具**（实机确认：12 个工具里只有 `CreateNewPage` 操作，是文件内的新页面）。新建 .ardot 文件必须走客户端 UI（首页「新建文件」，或 `Ctrl+N` 同级入口）。
  **但这个问题对比赛不构成阻碍**：活动页第 1 步明确要求"将画布内的设计稿**复制粘贴至你的 Ardot 文件**"——也就是参赛路径本身就是"先有自己的 Ardot 文件（网页端手建或复制样本得到）→ 再让 agent 改造"。所以正确起手是：
  1. 打开样本详情页（`docs/samples.md` 的链接）→ 全选画布内容 → 复制；
  2. 粘贴到**你自己的** Ardot 文件（这就是"认领样本"，符合规则）；
  3. 在自己文件里 `create_new_page("改造版")` → 让 agent 在改造版页面上做设计；
  4. 原样本页保留不动，形成"改造前/改造后"对照。
- 不能保证"审美"：工具只保证结构正确，去 AI 味靠提示词与规范约束（这正是 BONUS ① design.md 要沉淀的东西）。
- 云端 MCP 在对话里常常需要**文件或节点链接**才能定位目标；本地 MCP 靠"当前打开的文件"。

---

## 4. 鉴权配置步骤（owner 照做即可）

### 4.1 推荐路径：本地 MCP（免 token、无频率限制）

> 下面 5 步是 2026-12-14 实机跑通的顺序，**顺序不能换**（先起服务、再开文件）。

1. 安装 **Ardot Windows 客户端**（官方直链 `https://static.d.gtimg.com/windows/x86_64/Ardot_Setup_latest_x86_64.exe`，约 172 MB，Inno Setup 安装包，需 UAC 管理员授权；默认装到 `C:\Program Files\Tencent\Ardot`）。
   静默安装参数：`/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP- /NOCANCEL /CLOSEAPPLICATIONS`。
2. 启动客户端并**确认已登录**（我们的机器上账号已缓存，直接进首页；登录态见 `%LOCALAPPDATA%\Ardot\bridge_state.json`）。
3. **先确认 MCP 服务已起来**：`curl http://127.0.0.1:50501/api/v1/health` 返回 JSON 即可。
   若不通：在这个窗口里重启一次客户端，客户端会自己拉起 `resources/ArdotMCP/mcp-server.exe`（不要自己手动常驻启动，见第 8 节坑 2）。
4. 在客户端里**新建/打开一个 .ardot 设计文件**，然后看编辑器**右侧栏「本地 MCP」**：
   - 显示「未连接」→ 点「**立即连接**」；
   - 变成「已连接」（绿点）才算真正可用；等价判据是 health 里 `adapters: 1`。
5. 配置 agent 二选一：
   - 客户端首页 **「MCP 设置」** → 本地 MCP → 勾选已支持的 agent（实机列表：CodeBuddy Code、CodeBuddy IDE、WorkBuddy、Claude Code、Cursor、Codex CLI、OpenCode）；
   - **不在列表里的 agent（比如 MCode / zcode）**走「高级设置 → 自定义 MCP Server 配置 → 一键复制」，或按下面第 6 步手写 JSON。
6. 若要手动配置（任意支持 MCP HTTP 的 agent），写入：
   ```json
   {
     "mcpServers": {
       "ardot-local": {
         "type": "http",
         "url": "http://127.0.0.1:50501/api/v1/mcp"
       }
     }
   }
   ```
   （端口被占用时客户端会自动换端口，**以客户端首页 MCP 入口显示的地址为准**。）
7. **验证**：
   - 浏览器打开 `http://127.0.0.1:50501/api/v1/health`，返回 JSON（含 `version` / `connections`）；
   - 再开 `http://127.0.0.1:50501/api/v1/agents` 看 agent 状态；
   - 新开一个 agent 对话说："在 Ardot 中创建一个红色矩形"，画布上出现节点即成功。

### 4.2 备选路径：云端 MCP（OAuth，不是填 token）

1. 在 agent 里执行对应命令（择一）：
   ```bash
   # Claude Code
   claude mcp add ardot-remote --transport http https://ardot.tencent.com/mcp --scope user

   # CodeBuddy Code
   codebuddy mcp add ardot-remote --transport http https://ardot.tencent.com/mcp --scope user

   # Codex CLI
   codex mcp add ardot-remote --url https://ardot.tencent.com/mcp
   ```
   或者直接写配置（Cursor / WorkBuddy / 其他）：
   ```json
   { "mcpServers": { "ardot-remote": { "type": "http", "url": "https://ardot.tencent.com/mcp" } } }
   ```
2. 首次连接会要求**信任确认**，之后状态变「需要认证」→ 点连接 → 浏览器弹出 **Ardot 授权页** → 确认账号无误 → **同意授权**。
3. **验证**：`claude mcp list` / `codebuddy mcp list` / `codex mcp list` 显示 Connected；或新对话里"用 ardot-remote 建一个设计文件"。

> ⚠️ **对现有 `.mcp.json` 的修正意见（待 owner 拍板，本次未改文件）**
> 现在的配置带 `"headers": {"Authorization": "Bearer <...>"}`。Ardot 官方文档全篇没有 Bearer token 方案，云端一律走 OAuth。建议：
>
> **2026-12-20 22:16 复核（ZCode）**：`.mcp.json` 的 `ardot-remote` 现只剩 `_note` / `type` / `url` 三键，Bearer 头已不在；云端端点实测返回 `401` + OAuth `resource_metadata`（支持动态客户端注册与 PKCE），「一律走 OAuth」得到实证。**ZCode 专用写法**：ZCode 不读 `.mcp.json`，要在 `~/.zcode/cli/config.json` 的 `mcp.servers` 里加 `"ardot-remote": { "type": "http", "url": "https://ardot.tencent.com/mcp" }`（严格 schema，不带任何注释键）；新开会话后在 **Settings → MCP** 点「打开授权」完成浏览器授权，没有单独的信任步骤。已按此配置，见 §0.6 ⑤。
> - 改用本地端点 `http://127.0.0.1:50501/api/v1/mcp`（去掉 headers），或
> - 保留云端地址但**删掉 headers**，让 agent 走 OAuth 流程。
> 保留 Bearer 头很可能导致一直 401 / 或授权头与 OAuth 冲突。

---

## 5. Agent 驱动画布的示例调用流程

### 5.1 官方推荐的标准闭环（创作）
```
1. fetch_editor_state        → 我现在在哪张画布、选区是什么
2. fetch_file_info           → 我有写权限吗
3. locate_available_space    → 在右侧找一块空白区放新页面
4. fetch_guidelines          → 取 web-app / mobile-app 规范
5. batch_edit                → 建页面结构与组件（每批 ≤25 个操作）
6. capture_screenshot        → 截图确认视觉对不对
7. capture_layout(problemsOnly=true) → 抓对齐/溢出问题
```

### 5.2 改造赛专用闭环（读旧稿 → 另开页重做 → 对照自查）
```
1. batch_read(nodeId=参考样本, depth=3~4)   → 盘点原稿 IA：有哪些区块、层级怎么分
2. capture_screenshot(整个 frame)          → 存下"AI 味原样"作对照
3. fetch_variables                          → 看原稿 Token 是不是散装硬编码
4. create_new_page("改造版")                → 另开页，原稿不破坏（关键：评审要看"保留原 IA"）
5. apply_variables                          → 先定一套 8~16 个 Token（颜色/间距/字号），统一约束
6. batch_edit（分多批，每批 ≤25 操作）      → 按 IA 逐区块重建：先骨架后细节
7. get_available_fonts → 校字体            → 防 fallback
8. capture_screenshot → 比对原稿           → 自查"AI 味是否消失"
9. capture_layout(problemsOnly=true)        → 交付前最后一遍
10. export_nodes                            → 导出预览图，供社媒内容（BONUS ②）用
```

### 5.3 `batch_edit` 写法要点（官方明确的三条坑）
- **Insert / Copy / Replace 每个操作必须带 binding name**（否则报错）；
- **单次 ≤25 个操作**——把一个大页面拆成 3~5 批；
- **不要对刚 Copy 出来的节点的子节点做 Update**——子节点 ID 会重新生成，会打空。

### 5.4 可直接粘给 agent 的提示词模板（改造场景）
```
用 Ardot MCP 改造当前文件里的「<样本名>」页面。
硬约束：
1) 保留原信息架构与功能数量，不增不减区块；
2) 另开新页面做改造版，命名「改造版_v1」，原页面不动；
3) 先 apply_variables 建一套 Token（主色 1 + 中性 4 + 强调 1，间距 4/8/12/16/24/32/48，字号 6 档），
   之后所有 fill/间距/字号必须引用变量，禁止硬编码色值；
4) 字体先用 get_available_fonts 校验再建文本，禁止 fallback；
5) 每批 batch_edit 不超过 25 个操作，每批做完 capture_screenshot 自查一次；
6) 结束时跑 capture_layout(problemsOnly=true)，把问题清零再交付。
改造方向：去掉渐变滥用/纯装饰性光晕/满屏卡片同构，建立真实的层级对比与留白节奏。
```

---

## 6. 风险与限制（按严重度）

| # | 风险 | 影响 | 应对 |
| --- | --- | --- | --- |
| 1 | 云端 MCP **600 次/天、20 次/分钟** | 一次完整改造的 batch_edit 分批 + 截图自查，很容易吃掉几十上百次调用；多人共用账号会更快打满 | **主用本地 MCP**；云端只做轻量读写 |
| 2 | **权限要求「可编辑及以上」** | 只读权限的账号能连上但改不动；"可查看"权限在草稿箱外仅只读 | 开工前 `fetch_file_info` 确认权限 |
| 3 | agent 无"新建文件"工具（未在 18 个工具中） | 无法从零起一个比赛稿 | **先在网页端建空白 .ardot，再让 agent 写** |
| 4 | 单次 batch_edit >25 操作 / 缺 binding name / 改刚复制节点的子节点 | 调用报错或静默失败，重试浪费额度 | 严格遵守 5.3；失败先读错误码 |
| 5 | `NO_ADAPTER`（本地 MCP） | 没打开设计文件或未连接 MCP | 打开文件 → 开 MCP → 重启 agent |
| 6 | 字体 fallback | 质感断崖式下降，直接显"AI 味" | 建文本前 `get_available_fonts`，缺失就换等价字体 |
| 7 | 云端 MCP 公测免费/未来转付费 | 比赛期间大概率安全，但属策略风险 | 不依赖云端做量产 |
| 8 | Windows 端本地 MCP 体验未经我们实机验证 | 万一不可用会阻塞 | 第 7 节验证清单，一次 10 分钟内跑完 |
| 9 | 代理/VPN/证书拦截导致 OAuth 握手失败 | 云端连不上 | 浏览器能打开 ardot.tencent.com 即可；不行就切本地 |
| 10 | 团队/企业席位限制 | 账号类型可能限制 MCP | 用个人账号先验证 |

---

## 7. 首次接入验证清单（建议 owner 10 分钟跑完，用于我们的选型）

- [ ] Ardot 网页端能注册登录，并新建一个空白 `.ardot` 文件
- [ ] 下载安装 Windows 客户端，登录，打开那个空白文件
- [ ] 浏览器访问 `http://127.0.0.1:50501/api/v1/health` 返回 OK
- [ ] 客户端首页右上角 MCP 入口能看到并启用 agent
- [ ] agent 里成功调用一次 `fetch_editor_state`（能返回画布信息）
- [x] "创建一个红色矩形" → 画布出现节点（实机用蓝色 120×120，节点 2:7）
- [x] `batch_edit` 建 3 个层级的嵌套 Frame + 1 个文本 → 成功（2:8 / 2:9 / 2:10 + 文本 2:11）
- [x] `capture_screenshot` 回传非空图片
- [x] `export_nodes` 导出一张 PNG
- [x] 记录：客户端版本、端口、报错（如有）

**逐项结果见第 8 节。全过程时间线见 `docs/local-mcp-test.md`。**

## 8. 实机验证结果

> 实机跑完时间：2026-12-14 23:41 → 23:52（GMT+8）。执行环境：Windows 10 19045 x64，MCode 设计 Worker。

| 项 | 结果 | 备注 |
| --- | --- | --- |
| 本地 MCP 连通 | ✅ 通过 | `GET /api/v1/health` → `{"version":"2.2.0-be219dbb","connections":{"mcpServers":0,"adapters":1}}` |
| 客户端版本 | ✅ 2.35.8 | 安装到 `C:\Program Files\Tencent\Ardot`（562 MB） |
| 实际端口 | ✅ 50501 | 与文档默认一致，未发生端口漂移 |
| 工具数量 | ⚠️ **12 个，不是 18 个** | 见 §2 更正：v2.2.0 把旧的独立工具全部合并进 `batch_read` / `batch_edit` 的脚本式 operation |
| batch_edit 成功率 | ✅ 100%（7/7 操作） | ApplyVariables ×1、Insert ×5、Update ×1，无失败 |
| batch_read 成功率 | ✅ 100%（8/8 操作） | FetchFileInfo / FetchEditorState / FetchVariables / Read / GetAvailableFonts / CaptureLayout / Search 类 |
| capture_screenshot | ✅ 通过 | 落地 PNG（650 B / 4.5 KB），非空 |
| export_nodes | ✅ 通过 | `format:"png"`, `scale:2` → 240×240 PNG（1071 B） |
| 失败样例与错误码 | 已复现 3 类 | 见下方"实机踩到的坑" |

### 实机踩到的坑（重要，写进 SOP）

1. **`NO_ADAPTER`：服务在、文件开，仍然读不了画布。** 报错原文 `NO_ADAPTER: No design file is open or connected.`
   真因不是"没开文件"，而是**编辑器标签页没和 MCP 服务建立适配器连接**。判断口径：`/api/v1/health` 里 `adapters` 为 0 就是没连上。
   修法：编辑器右侧栏「本地 MCP」→ 点「**立即连接**」，状态从"未连接"变"**已连接**"（`adapters` 变 1）即可。
   **顺序很重要**：先让服务起来，再打开/新建文件；反过来（先开文件、后起服务）该标签页不会自动重连。
2. **客户端首次启动时自带 MCP 服务可能起不来。** 首次启动 `mcp-server.exe` 在 50501 上短暂监听后退出（日志只有 `Same or newer instance is running` 之类，随后进程消失），MCP 集成弹窗报"连接不上本地 MCP 服务"。**干净重启一次客户端**后它自己拉起的 `mcp-server` 能常驻。Windows 上不要手动起 `resources/ArdotMCP/mcp-server.exe` 当常规做法——那只是诊断手段，手动起的实例跟编辑器没有配对关系。
3. **节点填充色不接受 alpha。** `fills: [{ type: "SOLID", color: { r,g,b,a } }]` 报 `Unrecognized key(s): 'a'`；改成 `color: "#2664EB"` 又报 `Expected object at [0].color`。
   正确写法：`color: { r: 0.15, g: 0.39, b: 0.92 }`（只用 r/g/b，0–1 浮点）。注意这与 `ApplyVariables` 的 COLOR 变量不同——变量那边是允许 `a` 的。
4. **`CaptureLayout` 的根节点必须是容器，不能是 page。** 传 `"0:1"`（页）报 `Root node must be a container, not a page`；传 Frame 节点 ID 正常，无问题时返回空数组。
5. **`export_nodes` 的 `format` 是大小写敏感的小写枚举**（`png`/`jpeg`/`webp`/`svg`/`pdf`/`pptx`/`pagx`/`html`），传 `"PNG"` 报 `format: Invalid input`。

---

## 9. 可复用的小坑与技巧（来自社区实战）

- **Token 是贯穿设计→代码的桥梁**：一个 `$bg-card` 在设计里是变量、在 CSS 里是 `var(--color-bg-card)`、在 Tailwind 里是 `bg-bg-card`。我们能反用这个思路：**先定 Token 再画界面**，天然就比"边画边挑色"的 AI 稿整齐。
- **截图自查是质量分水岭**：社区案例强调"每批改完截图验证"是产出高质的关键，别攒到最后一次看。
- **双主题是加分展示面**：`apply_variables` 支持多模式，一次能出 Light/Dark 两套，对"专业感"帮助大。
- **画布留白要主动找**：用 `locate_available_space` 而不是手算坐标，避免新页面压在旧稿上。

---

## 10. 来源

- Ardot MCP 简介：https://docs.ardot.tencent.com/ardot-mcp/introduction.html
- 安装配置（两种方式对比）：https://docs.ardot.tencent.com/ardot-mcp/installation.html
- 云端 MCP（OAuth 授权）：https://docs.ardot.tencent.com/ardot-mcp/remote-mcp.html
- 本地 MCP（127.0.0.1:50501，免授权）：https://docs.ardot.tencent.com/ardot-mcp/desktop-mcp.html
- 快速上手：https://docs.ardot.tencent.com/ardot-mcp/quick-start.html
- 接入 AI Agent（各 agent 命令）：https://docs.ardot.tencent.com/ardot-mcp/ide-integration.html
- **核心功能 / 18 个工具清单**：https://docs.ardot.tencent.com/ardot-mcp/features.html
- 最佳实践（调用序列）：https://docs.ardot.tencent.com/ardot-mcp/best-practices.html
- **权限与计费（600/天、20/分钟）**：https://docs.ardot.tencent.com/ardot-mcp/permissions-billing.html
- 故障排查（NO_ADAPTER、batch_edit 坑、health 端点）：https://docs.ardot.tencent.com/en/ardot-mcp/troubleshooting.html
- 实战案例（CodeBuddy + Ardot MCP 全链路）：https://juejin.cn/post/7631448037476188200
- 社区案例（一句话生成可编辑设计稿）：https://ardot.tencent.com/community/mcp/prompt-to-design
