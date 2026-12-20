# 决策与交付记录：Ardot MCP 链路复检与 ZCode 原生挂载修复（2026-12-20）

> **触发**：Owner 要求「检查与 Ardot 的 MCP 链接情况」。
> **目标文件**：`cocraft://localhost/file/760081516096276`（本地 MCP `http://127.0.0.1:50501/api/v1/mcp`）。
> **执行**：ZCode，2026-12-20 21:54–22:02（GMT+8）。只读检查，未改画布、未动素材、未调用付费 API。
> **适用对象**：本工作区全部协作 Agent（Antigravity / ZCode / MCode / Manager Bot）。
>
> **2026-12-20 22:20 更新（ZCode）**：原生挂载已在新会话**验证通过**（第九节）；按 Owner 指令在 ZCode 用户级配置补配了云端 `ardot-remote`（第十节，OAuth 授权待 Owner 完成）。第五节判据 ③（health `mcpServers ≥ 1`）实测**无效**，勿再使用。

---

## 一、结论（三句话）

1. **Ardot 侧链路全绿**：本地 MCP 服务在线、编辑器适配器已连接（`adapters:1`）、握手成功、12 个工具可用，目标文件 `760081516096276` 可读、权限 `readwrite`，5 页结构与 251 个变量与迁移记录一致，截图回图正常。
2. **ZCode 侧从未挂载原生工具，根因是一个配置键**：`~/.zcode/cli/config.json` 的 `mcp.servers.ardot-local` 带了非标准键 `_note`，ZCode 的配置 schema 是严格模式，整条 server 被跳过。自 12-15 起日志共 815 次 `config.mcp_server.skipped`，**ardot 原生连接与工具调用事件为 0**。此前所有 Ardot 作业（迁移六轮修复、只读审计）都是脚本直连 JSON-RPC 完成的，所以一直没暴露。
3. **已修复 → 新会话已验证通过**：备份后只删除了 `_note` 这一个键。工具在会话创建时绑定，修复当次的旧会话不生效；新开会话后已出现 `mcp__ardot-local__*` 并完成原生调用（见第九节）。

---

## 二、逐环验证结果

| # | 检查环 | 结果 | 实测 |
| --- | --- | --- | --- |
| 1 | 服务进程 | ✅ | `mcp-server.exe` PID 44668（`C:\Program Files\Tencent\Ardot\resources\ArdotMCP\mcp-server.exe`），由客户端于 18:04:43 拉起；`Ardot.exe` ×10、`ArdotBridge.exe` 在运行 |
| 2 | 端口 | ✅ | `127.0.0.1:50501 LISTENING`；一条来自 `Ardot.exe`（PID 43692）的 ESTABLISHED 连接 = 编辑器适配器 |
| 3 | health | ✅ | `{"version":"3.0.0-4ce4c8ef","uptime":13759.2,"connections":{"mcpServers":0,"adapters":1}}` |
| 4 | MCP 握手 | ✅ | `serverInfo {"name":"ardot","version":"3.0.0-4ce4c8ef"}`，协议 `2025-06-18`，不要求 `Mcp-Session-Id` |
| 5 | 工具清单 | ✅ 12 个 | `search_style_guide` `build_style_guide` `register_assets` `fetch_comments` `batch_read` `batch_edit` `capture_screenshot` `download_source_media` `export_nodes` `upload_images` **`import_to_ardot`** `fetch_guidelines` |
| 6 | 文件与权限 | ✅ | `FetchFileInfo` → `fileId 760081516096276`、`permission: readwrite`、`fileUrl: cocraft://localhost/file/760081516096276?node_id=3%3A1` |
| 7 | 编辑器状态 | ✅ | 当前页 `3:1 02_连续长卷主稿_折行2026`；`pageList` 5 页与迁移记录一致 |
| 8 | 按链接寻址读 | ✅ | 带 `fileUrl` 的 `GetChildren` ×5 全部成功；每页 1 个顶层 Frame：`3:1633` / `3:255` / `3:1910` / `3:2127` / `3:2858` |
| 9 | 变量 | ✅ | `FetchVariables` → `Fetched 251 variable(s) in 1 set(s) (55KB)`，结果转存到 `Temp\.ardot\reads\fetch_variables-ZHEXING2026-*.jsonl` |
| 10 | 渲染回图 | ✅ | `capture_screenshot`（`3:304` 封面）落盘 PNG，目检画面完整（拱窗地标、标题、指标条、按钮） |
| 11 | ZCode 原生挂载 | ❌ → 已修 → ✅ 已验证 | 见第三节、第四节、第九节 |

> `connections.mcpServers: 0` 的含义：此刻没有任何 agent 以 MCP 客户端身份连着服务。它和 `adapters` 是两回事——`adapters` 是「编辑器 ↔ 服务」，`mcpServers` 是「agent ↔ 服务」。

---

## 三、ZCode 侧根因（证据）

**日志原文**（`~/.zcode/cli/log/zcode-2026-12-20.jsonl`，每次会话启动重复记 1–16 条不等）：

```text
"event":"config.mcp_server.skipped"
"level":"warn"
"diagnosticCode":"config_mcp_server_invalid"
"diagnosticMessage":"<server>: Unrecognized key: \"_note\""
"diagnosticPath":"mcp.servers.ardot-local"
"configPath":"C:\\Users\\chenziyu\\.zcode\\cli\\config.json"
```

**统计**（12-14 → 12-20 全部日志）：

| 项 | 数值 |
| --- | --- |
| `config.mcp_server.skipped`（ardot-local） | **815 次**，全部是同一条报错，期间没有任何其它 server 被跳过；首条 2026-12-14T16:14:33Z，末条 2026-12-20T13:53:05Z（本次会话创建那一刻） |
| 按日 | 12-15：197 ／ 12-16：286 ／ 12-17：102 ／ 12-18：112 ／ 12-19：48 ／ 12-20：70 |
| `mcp.server.connected` 且 `mcpServerName` 含 ardot | **0 次** |
| `mcp.tool.call` 且 server 含 ardot | **0 次** |
| 其余 9 个 server（MiniMax / web-reader / web-search-prime / zai / zread / blender / image-gen / yuque / obscura） | 全部正常 `connected` |

**机制**：ZCode 配置文件里的 MCP server 条目是严格 schema，**未知键 = 整条丢弃**，只在日志留一条 warning，界面上表现为「这个 server 不存在」。这是 ZCode 官方诊断文档（`zcode-guide:diagnosing-mcp`）的 pitfall 5。

**连带发现**：

- **ZCode 不读项目根的 `.mcp.json`**（全部日志对该文件零引用）。ZCode 只读 `~/.zcode/cli/config.json` 的 `mcp.servers`（工作区级是 `<repo>/.zcode/config.json`，本仓库没有）。所以 `.mcp.json` 里的 `ardot-local` 与 `ardot-remote` 对 ZCode 都不生效，云端备份在 ZCode 侧并未配置。
- **`docs/local-mcp-test.md` §3.1 的「12 个 `mcp__ardot-local__*` 已出现在工具表」在本机 ZCode 日志里找不到对应事件**，应理解为当时执行器（MCode）的行为，不代表 ZCode。
- 被删掉的 `_note` 原文（现已由本记录与 `docs/local-mcp-test.md` §5 承载）：
  > Ardot Windows 客户端本机 MCP（免授权、无频控）。前置：客户端已装并打开一个 .ardot 设计文件，且右侧「本地 MCP」显示已连接

---

## 四、修复（已执行）与回滚

| 步骤 | 内容 |
| --- | --- |
| 备份 | `~/.zcode/cli/config.json` → `~/.zcode/cli/config.json.bak-ardot-note-20261220`（5059 字节，新增文件） |
| 修改 | 仅删除 `mcp.servers.ardot-local._note`；该条目现为 `{"type":"remote","url":"http://127.0.0.1:50501/api/v1/mcp"}` |
| 校验 | 改后 JSON 可解析；除 `ardot-local._note` 外，新旧配置结构完全相等（深比较）；其余 9 个 server 未动；纯 CRLF 换行保持；文件 183 → 182 行、5059 → 4872 字节 |
| 未改 | `type` 仍为 `remote`（与同文件 3 个已验证可连的 `remote` 条目一致，最小改动）；`hooks` 与其余 server 未触碰；项目根 `.mcp.json` 未触碰 |
| 回滚 | 把备份覆盖回 `config.json` 即可 |

> 同一目录下另有旧备份 `config.json.bak`、`config.json.bak-mcp`，均未覆盖。

---

## 五、生效与验证（需新会话，本次未验证）

> **2026-12-20 22:10 更新**：已在新会话逐条实测，结果见第九节。判据 ① ④ 成立，② 由 Owner 在界面目检；**判据 ③ 不成立**——ZCode 原生挂载是「按请求建连、用完即断」的无状态 HTTP，`health.connections.mcpServers` 在调用进行期间恒为 0（30 秒 249 次采样），不能作为挂载判据。

工具表在会话创建时绑定，本会话不会出现新工具。**下次新开会话后**任选其一确认：

1. 工具表里出现 `mcp__ardot-local__batch_read` 等 12 个工具；
2. 客户端 **Settings → MCP** 里 `ardot-local` 显示已连接；
3. 会话运行期间 `curl http://127.0.0.1:50501/api/v1/health` 的 `connections.mcpServers ≥ 1`；
4. `~/.zcode/cli/log/zcode-<日期>.jsonl` 出现 `"event":"mcp.server.connected"` 且 `mcpServerName` 为 `ardot-local`，同时不再出现 `diagnosticPath: mcp.servers.ardot-local` 的 skipped 记录。

若仍然没有：先看当天日志里 `diagnosticPath` 含 `ardot-local` 的新记录原文（可能是 `type: "remote"` 的兼容问题，届时改成规范写法 `"type": "http"`），再查客户端 **Settings → MCP** 是否由桌面端托管了 server 列表。

---

## 六、版本漂移（旧文档口径需按此更正）

| 项 | 旧文档口径 | 2026-12-20 实测 | 涉及文档 |
| --- | --- | --- | --- |
| Ardot 客户端 | 2.35.8 | **2.37.9**（程序文件 2026-12-17 18:33 更新） | `docs/local-mcp-test.md`、`docs/ardot-mcp-guide.md` §4.1/§8、`TODO.md` ② |
| MCP server | `2.2.0-be219dbb` | **`3.0.0-4ce4c8ef`** | 同上 |
| HTML 导入工具 | `html_to_ardot` | **`import_to_ardot`**（`html_to_ardot` 已下线） | `docs/ardot-mcp-guide.md` §0.5 |
| 工具数 | 12 | 12（不变） | — |

`import_to_ardot` 入参：必填 `format`（`html` 或 `pagx`）+ `pageId`；HTML 用 `htmlUrl`，PAGX 用 `pagxSource`；可选 `htmlOptional`、`taskId`。长任务返回 `status: pending` + `taskId`，带原参数重调取结果。

已在 `docs/ardot-mcp-guide.md` 新增 §0.6 记录以上两点。历史文档（`local-mcp-test.md`、`TODO.md` ②）保留当时的版本号不改写。

---

## 七、SOP 更新（给后续所有 Agent 的起手动作）

1. `curl http://127.0.0.1:50501/api/v1/health` → 确认 `adapters: 1`。为 0 → 请 Owner 在编辑器右侧栏点「立即连接」。
2. 看自己的工具表有没有 `mcp__ardot-local__*`：
   - **有** → 直接用原生工具；
   - **没有**（ZCode 新会话仍缺 / 其它未接入的 agent）→ 退回脚本直连，不要卡住：`submission/paper-scroll-annual-report/scripts/ardot_audit.py` 的 `rpc()` 是最小可用实现（`POST` JSON-RPC 到 `/api/v1/mcp`，`Accept: application/json, text/event-stream`，结果在 `result.content[0].text` 里再解一层 JSON）。
3. 开工先 `FetchFileInfo()` 核对 `fileId == 760081516096276` 且 `permission == readwrite`；调用显式带 `fileUrl`，避免多文件开着时打错文件。
4. **配置文件里不要写注释**：`~/.zcode/cli/config.json` 与 `<repo>/.zcode/config.json` 的 server 条目出现 `_note` 之类非标准键会被 ZCode 整条丢弃；说明文字写进 `docs/`。

---

## 八、待 Owner 决定 / 未验证项

1. ~~下次新会话验证原生挂载~~ → **已完成，验证通过**（第九节）。ZCode 后续直接用原生 `mcp__ardot-local__*`，脚本直连保留作兜底。
2. **项目根 `.mcp.json` 同样带非标准键**（`_note`、`_guide`，顶层 `mcpServers` 写法，供 Claude Code 系 agent 使用）。ZCode 不读它，所以对 ZCode 无影响；**其它 agent 是否会因同样的严格校验把它跳过，本次未验证**。如需保险，把两处注释挪到 `docs/ardot-mcp-guide.md`，配置里只留标准键。
3. ~~是否在 ZCode 侧补配云端 `ardot-remote` 作为备份~~ → **Owner 已指示配置，文件层已完成（第十节），OAuth 授权待 Owner 完成**（限 600 次/天、20 次/分钟，需 OAuth）。本地 MCP 仍是主战场，云端只作只读兜底。
4. **`.mcp.json` 的 `_guide` 文案**仍写「12 个工具清单」属实，但示例工具名已随 3.0 变化（见第六节），是否顺手更正由 Owner 定。

---

## 九、新会话验证：ZCode 原生挂载通过（2026-12-20 22:03–22:13，ZCode，全程只读）

> 修复后的新会话。未改画布、未动素材、未调用付费 API。写路径（`batch_edit` / `upload_images` / `import_to_ardot` 等）按设计**没有触发**，只确认了 `permission: readwrite`；12 个顶层工具里实测了 `batch_read` 与 `capture_screenshot` 两个，覆盖 JSON、脚本引擎、落盘回图三条通路。

### 9.1 第五节四条判据的实测

| # | 判据 | 结果 | 实测 |
| --- | --- | --- | --- |
| ① | 工具表出现 `mcp__ardot-local__*` | ✅ | 12 个工具全部在会话工具表里；`WaitForMcpServers` → `ready: true` |
| ② | Settings → MCP 显示已连接 | ⚪ 未查 | Agent 看不到界面，留给 Owner 目检 |
| ③ | health `connections.mcpServers ≥ 1` | ❌ **判据无效** | 调用进行期间 30 秒 249 次采样恒为 `mcpServers: 0, adapters: 1`。`netstat` 显示 ZCode 进程与 `50501` 之间没有常驻连接，唯一的 ESTABLISHED 来自 `Ardot.exe`（PID 43692，编辑器适配器）。ZCode 走无状态 HTTP（日志 `transport: http`、`mcpIsolation: session`），按请求建连、用完即断，`mcpServers` 不计入 |
| ④ | 日志出现 `mcp.server.connected` 且不再 `skipped` | ✅ | 本会话 `2026-12-20T14:03:14.240Z`：`mcpServerName: ardot-local`、`toolCount: 12`、`connectDurationMs: 91`、`listToolsDurationMs: 31`、`mcpClientVersion: 0.18.4`。更早在 `13:59:32Z`（修复落盘后约半分钟）已有 3 条连接事件，但当时没有发生工具调用。`config.mcp_server.skipped`（ardot-local）仍是 70 条，末条停在 `13:53:05Z`（修复前），之后零新增 |

> `mcpServers` 究竟统计什么**没有验证**。推断（仅推断）：只统计持有长连接的 MCP 客户端（例如一直开着的 streamable HTTP 事件流）；脚本直连同样不计入。

### 9.2 原生工具逐环调用

| 环 | 调用 | 结果 | 实测 |
| --- | --- | --- | --- |
| 文件与权限 | `batch_read` · `FetchFileInfo` | ✅ | `fileId 760081516096276`、`permission: readwrite` |
| 编辑器状态 | `batch_read` · `FetchEditorState` | ✅ | 当前页 `3:1 02_连续长卷主稿_折行2026`，`pageList` 5 页与第二节一致 |
| 按链接寻址 | `batch_read` · `GetChildren` ×5 | ✅ | 5 页各 1 个顶层 Frame：`3:1633` / `3:255` / `3:1910` / `3:2127` / `3:2858` |
| 变量 | `batch_read` · `FetchVariables` | ✅ | 1 个集合 `ZHEXING2026`，251 个变量 |
| 渲染回图 | `capture_screenshot`（封面 `3:304`，成功 1 次） | ✅ | 落盘 PNG（390×844），目检完整：拱窗地标、`折行 · 2026` 标题、三项指标条、CTA 按钮、内层细框与四角括角 |
| 文本回读 | `batch_read` · `GetChildren` / `Read` | ✅ | 封面子级 26 个、文本 12 个，与截图一致 |

调用统计（`zcode-2026-12-20.jsonl`）：`mcp__ardot-local__batch_read` ×7、`mcp__ardot-local__capture_screenshot` ×2，均记为 `tool.call.started` / `tool.call.completed`。这是 ZCode 日志里**第一次出现 ardot 的原生工具调用**。其中两次不成功都是调用方的问题，不是链路问题：`capture_screenshot` 第 1 次缺 `screenShotDir` 被服务端拒绝（9.3 ②），`batch_read` 第 2 次脚本写了对象成员赋值被沙箱拒绝（9.3 ③）。

### 9.3 附带发现与口径更正

1. **`mcp.tool.call` 是「失败专用」事件。** 只在 MCP 工具返回错误时以 warn 级记录（`"MCP tool returned an error"`，带 `mcpServerName` / `mcpToolName` / `isError`）；成功的调用只记在 `tool.call.started` / `tool.call.completed`（`toolName: mcp__<server>__<tool>`）。第三节统计的「`mcp.tool.call` 且 ardot = 0 次」对修复前依然成立，但它数的是失败次数。**统计原生调用量用 `tool.call.*`。**
2. **`capture_screenshot` 的 `screenShotDir` 在 server 3.0.0 是事实必填。** 不传时服务端返回 `isError: true` + `capture_screenshot: screenShotDir is required`，而 `tools/list` 给出的 schema 里 `required` 只有 `nodeIds`（schema 说可选、实现却强制，是服务端自身的不一致）。已绕开 ZCode 直连 JSON-RPC 复现同一报错，确认与 ZCode 无关。`docs/design-worker-playbook.md` S4「不传走默认目录 / 回 base64」是 2.2.0 时代的口径，已更正。
3. **operation 沙箱不能给对象成员赋值。** `out[key] = {...}` 报 `Parse error … Unexpected token '='`（列号精确指向 `=`），改用数组 `push` 即可。这条限制早已写在 `submission/paper-scroll-annual-report/scripts/ardot_audit.py` 文件头，但 playbook 没收录，已在 `docs/design-worker-playbook.md` 的「脚本语法硬规矩」补为第 4 条。
4. **`Read` 返回树形结构**（`nodes[0]` 是根，子级挂在 `children` 下），`GetChildren` 返回扁平列表。`nodes.length === 1` 不等于只读到根节点。
5. 诊断截图落在系统临时目录 `C:\Users\chenziyu\AppData\Local\Temp\ardot-linkcheck-20261220\`，不在仓库内。

### 9.4 对第七节 SOP 的修订

- 第 1 步的 health 只看 `adapters: 1`，**不要看 `mcpServers`**。
- 判断是否挂上：工具表有 `mcp__ardot-local__*`，且日志有 `mcp.server.connected`（`mcpServerName: ardot-local`）、没有新的 `config.mcp_server.skipped`。
- 原生 `capture_screenshot` 必须给 `screenShotDir`（已存在的绝对目录，建议放系统临时目录）。

---

## 十、ZCode 侧补配云端 `ardot-remote`（2026-12-20 22:16–22:18，ZCode）

> **触发**：Owner 指令——「配置 Ardot 云端 MCP：服务名称 ardot-remote，类型 http，地址 https://ardot.tencent.com/mcp；如需信任或 OAuth 授权，提示我按所用 Agent 的流程完成」。对应第八节第 3 项。

### 10.1 改动（已执行）与回滚

| 步骤 | 内容 |
| --- | --- |
| 位置 | 用户级 `~/.zcode/cli/config.json` → `mcp.servers.ardot-remote`（与 `ardot-local` 同级同作用域）。ZCode 不读项目根 `.mcp.json`，也不认 Ardot 客户端「MCP 设置」里的 agent 勾选（其 `/api/v1/agents` 列表只有 7 个 agent，没有 ZCode） |
| 备份 | `config.json` → `config.json.bak-ardot-remote-20261220`（4872 字节，新增文件，逐字节一致；同目录三份旧备份未动） |
| 新增 | `"ardot-remote": { "type": "http", "url": "https://ardot.tencent.com/mcp" }`。`type: "http"` 是 ZCode 的规范字段（官方诊断文档 `diagnosing-mcp` §2：http/sse 必填 `url`，可选 `headers` / `enabled` / `timeoutMs`） |
| 未改 | `ardot-local` 仍是 `type: "remote"`（会被自动迁移成 `http` 的旧写法，实测可连，按最小改动不动）；其余 9 个 server、`hooks`、`plugins` 未触碰；仓库 `.mcp.json` 未动 |
| 校验 | JSON 可解析；server 10 → 11；除新增 `ardot-remote` 外与备份深比较完全相等；纯 CRLF 保持（186/186）；4872 → 4980 字节（+108 = 4 行） |
| 回滚 | 把备份覆盖回 `config.json` 即可 |

### 10.2 云端端点鉴权实况（不带凭据探测 1 次 `initialize` + 2 次元数据 GET）

- `POST https://ardot.tencent.com/mcp` → `401`，`Www-Authenticate: Bearer realm="mcpgateway", error_description="missing bearer token", resource_metadata="https://ardot.tencent.com/.well-known/oauth-protected-resource/mcp", scope="mcp:use"`
- 受保护资源元数据：`resource = https://ardot.tencent.com/mcp`，`authorization_servers = ["https://ardot.tencent.com"]`，scope `mcp:use`
- 授权服务器元数据：`authorization_endpoint = https://ardot.tencent.com/oauth/authorize`、`token_endpoint = …/oauth/token`、**`registration_endpoint = …/oauth/register`（支持动态客户端注册）**、授权码 + refresh_token、PKCE S256、token 端点认证方式 `none`
- 结论：走标准 MCP OAuth（自动注册 + PKCE + 本地回调），**不需要也不应该手填 Bearer token**

### 10.3 ZCode 的授权流程（待 Owner 完成，Agent 无法代做）

ZCode 原生支持 MCP OAuth：`resources/glm/zcode.cjs` 里有完整生命周期 `mcp.oauth.authorization.required` → `mcp.oauth.callback_listener` → `mcp.oauth.credentials.published` → 自动 `mcp.oauth.refresh.*`。下面是按界面文案整理的步骤。

1. **新开一个会话**（或重启 ZCode）。工具表在会话创建时绑定，改动之前创建的会话看不到 `ardot-remote`。各作用域的 server 默认受信任并自动连接，**没有单独的「信任」步骤**。
2. 打开 **Settings → MCP**，找到 `ardot-remote`，状态应为「需要授权」。
3. 点「**打开授权**」→ 浏览器打开 `https://ardot.tencent.com/oauth/authorize` → 用**与 Ardot 桌面客户端相同的账号**登录 → 点「同意授权」。
4. 回到 ZCode，在 Settings → MCP 刷新状态，应显示「已连接并可用。」和工具数。
5. 若显示「MCP 授权未完成或已超时，请重新授权。」→ 重新点一次「打开授权」，并在超时前完成。

可能出现的失败与处理（提示文案取自 ZCode 界面资源）：

| 界面提示 | 含义 | 处理 |
| --- | --- | --- |
| 「MCP 授权未完成或已超时，请重新授权。」 | 浏览器授权没在限时内完成 | 重新「打开授权」 |
| 「MCP 服务器地址未通过安全校验，连接已阻止。」 | ZCode 对 server 地址的安全校验未通过（触发条件未知，本次未遇到） | 把原文报给 Agent 排查；不要关闭安全校验，也不要把凭据填进未知地址 |
| 「当前 ZCode Agent 不支持 OAuth 状态刷新…」 | 桌面端与 CLI 版本不匹配 | 按提示升级或重启 ZCode |

### 10.4 使用边界

- 云端 MCP 限流 **600 次/天、20 次/分钟**，定位是本地不可用时的**只读兜底**；批量编辑仍走本地 MCP。
- 云端 MCP 目前公测免费、未来可能转付费（`docs/ardot-mcp-guide.md` §1）。按 AGENTS.md 铁律五，只做轻量只读调用，不做量产。

### 10.5 未验证项

1. **`ardot-remote` 在 ZCode 里的实际连接与 OAuth 结果**：需新会话 + Owner 浏览器授权后才能看到，本次未验证。验证口径：日志出现 `mcp.server.connected` 且 `mcpServerName: ardot-remote`、`toolCount ≥ 1`；没有 `diagnosticPath: mcp.servers.ardot-remote` 的 `skipped` 记录；工具表出现 `mcp__ardot-remote__*`。
2. **云端工具清单是否与本地一致**（本地 server 3.0.0 为 12 个）：未查。
