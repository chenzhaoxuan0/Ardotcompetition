# 决策与交付记录：Ardot MCP 链路复检与 ZCode 原生挂载修复（2026-12-20）

> **触发**：Owner 要求「检查与 Ardot 的 MCP 链接情况」。
> **目标文件**：`cocraft://localhost/file/760081516096276`（本地 MCP `http://127.0.0.1:50501/api/v1/mcp`）。
> **执行**：ZCode，2026-12-20 21:54–22:02（GMT+8）。只读检查，未改画布、未动素材、未调用付费 API。
> **适用对象**：本工作区全部协作 Agent（Antigravity / ZCode / MCode / Manager Bot）。

---

## 一、结论（三句话）

1. **Ardot 侧链路全绿**：本地 MCP 服务在线、编辑器适配器已连接（`adapters:1`）、握手成功、12 个工具可用，目标文件 `760081516096276` 可读、权限 `readwrite`，5 页结构与 251 个变量与迁移记录一致，截图回图正常。
2. **ZCode 侧从未挂载原生工具，根因是一个配置键**：`~/.zcode/cli/config.json` 的 `mcp.servers.ardot-local` 带了非标准键 `_note`，ZCode 的配置 schema 是严格模式，整条 server 被跳过。自 12-15 起日志共 815 次 `config.mcp_server.skipped`，**ardot 原生连接与工具调用事件为 0**。此前所有 Ardot 作业（迁移六轮修复、只读审计）都是脚本直连 JSON-RPC 完成的，所以一直没暴露。
3. **已修复，待新会话验证**：备份后只删除了 `_note` 这一个键。工具在会话创建时绑定，**本会话不会生效**，下次新开会话才会出现 `mcp__ardot-local__*`。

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
| 11 | ZCode 原生挂载 | ❌ → 已修 | 见第三节、第四节 |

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

1. **下次新会话验证原生挂载**（第五节）。在验证通过前，ZCode 继续走脚本直连即可，不影响作业。
2. **项目根 `.mcp.json` 同样带非标准键**（`_note`、`_guide`，顶层 `mcpServers` 写法，供 Claude Code 系 agent 使用）。ZCode 不读它，所以对 ZCode 无影响；**其它 agent 是否会因同样的严格校验把它跳过，本次未验证**。如需保险，把两处注释挪到 `docs/ardot-mcp-guide.md`，配置里只留标准键。
3. **是否在 ZCode 侧补配云端 `ardot-remote` 作为备份**（限 600 次/天、20 次/分钟，需 OAuth）。当前 ZCode 只有本地一条，本地不可用时没有兜底。本地 MCP 是主战场，此项优先级低。
4. **`.mcp.json` 的 `_guide` 文案**仍写「12 个工具清单」属实，但示例工具名已随 3.0 变化（见第六节），是否顺手更正由 Owner 定。
