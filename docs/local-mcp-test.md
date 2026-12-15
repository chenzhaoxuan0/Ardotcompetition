# 本地 MCP 连通性记录与补测结果

> 首轮记录：2026-12-14 23:30（当时结论=离线，客户端未安装）
> **本轮更新：2026-12-14 23:41 → 23:52（GMT+8）——客户端已装、MCP 已跑通、执行器已接入**
> 记录者：MCode 设计 Worker（Orca 分派，task_6f0f3d5ad9cb）
> 关联：`docs/ardot-mcp-guide.md`（接入方案，§0.5 实机校正 + §8 验证结果）、`docs/design-worker-playbook.md`（S0 环境自检）

---

## 1. 结论（三句话）

1. **本地 MCP 已在线并全链路验证通过**：客户端 2.35.8 装好，`http://127.0.0.1:50501` 常驻，MCP 握手 OK，读写/截图/导出全部实测成功。
2. **工具是 12 个，不是文档说的 18 个**（服务端 `ardot 2.2.0-be219dbb`）；旧的独立工具合并进了 `batch_read`/`batch_edit` 的脚本式 operation，能力没少，调用次数更省。
3. **没有需要 owner 处理的账号类阻塞**：客户端里 OpenArdot 账号已登录，空白文件也已在客户端内新建成功；owner 待办只剩"别关客户端"这类运维提醒，见第 6 节。

---

## 2. 全过程时间线（每步带时间戳与实测结果）

| 时间 | 步骤 | 结果 |
| --- | --- | --- |
| 23:41:53 | 安装状态复查（注册表 HKLM/HKCU 32+64、开始菜单、Program Files、LocalAppData、Desktop、Appx、进程、端口 50501） | **未安装**：`NO_ARDOT_PROC` / `NOT_LISTENING` / `NO_REGISTRY_ENTRY` / 快捷方式为空 / `%LOCALAPPDATA%\ardot` 不存在 |
| 23:42:12 | 从官方源下载安装包：`https://static.d.gtimg.com/windows/x86_64/Ardot_Setup_latest_x86_64.exe`（该直链提取自官方文档 docs.ardot.tencent.com/ardot-client/installation.html 的按钮 href） | 172 MB，4 秒下完。Authenticode 签名 `Valid`，签署者 `CN=Tencent Technology (Shenzhen) Company Limited`；SHA256 `D7F6B1029C0B8740EDBCD99D85075820E6D7EB8392DF482DFC780A89FBB41AEF` |
| 23:42:30 | 静默安装（当前账号非管理员，触发 UAC；`/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /SP- /NOCANCEL /CLOSEAPPLICATIONS`） | 23:42:41 落地 `C:\Program Files\Tencent\Ardot`；注册表 `Ardot 版本 2.35.8`；开始菜单 + 公共桌面快捷方式已建；目录 562 MB |
| 23:42:50 | 首次启动客户端 | `ArdotBridge` 监听 `https://127.0.0.1:51551`；自带 `mcp-server` 曾在 50501 短暂监听后**退出**（首次启动竞态，见坑 2） |
| 23:43:17 | 检查登录态 | `%LOCALAPPDATA%\Ardot\bridge_state.json` 已有 `userID` + `tokenExp`；客户端 UI 显示已登录（陈兆轩）→ **无需 owner 扫码登录** |
| 23:43:5x | 客户端首页「新建文件」新建空白 .ardot | 成功，编辑器弹出空白画布（Page 1） |
| 23:44:3x | 编辑器右侧栏「本地 MCP」→ 齿轮打开 MCP 集成弹窗 | 弹窗报「加载 AI Agent 失败：连接不上本地 MCP 服务 `/api/v1/agents`」——与服务未监听一致 |
| 23:45:19 | 诊断：手动起 `resources\ArdotMCP\mcp-server.exe` | 50501 LISTENING；health → `{"version":"2.2.0-be219dbb",...,"connections":{"mcpServers":0,"adapters":0}}`（仅诊断手段，不是常规做法） |
| 23:45:47 | MCP 握手：`initialize` + `notifications/initialized` + `tools/list`（streamable HTTP，`Accept: application/json, text/event-stream`） | `serverInfo: {name:"ardot", version:"2.2.0-be219dbb"}`；**`TOOL_COUNT=12`**；服务端不要求 `Mcp-Session-Id` |
| 23:45:5x | MCP 集成弹窗点「重试」 | 成功拉出 agent 列表：CodeBuddy Code / CodeBuddy IDE / WorkBuddy / Claude Code / Cursor / Codex CLI / OpenCode（均未勾选） |
| 23:46:3x | 首轮 `batch_read`（FetchEditorState + FetchFileInfo） | **`NO_ADAPTER`**——手动起的服务与编辑器没有配对（坑 1 的第一次遭遇） |
| 23:47:13 | 杀掉手动实例 + 干净重启客户端 | 客户端**自己**拉起 `mcp-server`（新 pid），50501 常驻，此后不再掉 |
| 23:48:13 | 打开设计文件后复查 health | `adapters: 1`（这次是被点开的**共享样本**，`permission: readonly`） |
| 23:48:3x | 只读实测（样本文件）：FetchFileInfo / FetchEditorState | ✅ `fileName`/`fileUrl`/`fileId` 齐全；`permission: readonly`；返回当前页、顶层节点列表（18 个）、viewport。`permissionNotice` 明确警告"只读，禁止调用编辑工具" |
| 23:50:5x | 客户端首页「新建文件」新建自己的空白文件 → 右侧「本地 MCP: 未连接」→ 点「**立即连接**」 | 状态变「**已连接**」（绿点），health `adapters: 1` |
| 23:51:00 | 写探针①：`ApplyVariables` 建 `test-mcp-probe` 变量集（4 个变量）+ `Insert` 120×120 矩形 | 变量 `created: 5`；矩形 `2:7` 建成，但 fills 报 `Unrecognized key(s): 'a'`（坑 3） |
| 23:51:09 | 写探针②：`Update("2:7", { fills: [{ type:"SOLID", color:{r,g,b} }] })` | ✅ 成功；`Read("2:7")` 回读确认 FRAME 120×120 + SOLID 填充；`capture_screenshot` → `docs/assets/screenshot-2_7-20261214_235109476.png` |
| 23:51:18 | 写探针③：3 层嵌套 Frame + 文本（Inter SemiBold 16） | ✅ 4/4 成功：`2:8`(L1) → `2:9`(L2) → `2:10`(L3 蓝色块) + `2:11`(文本)。截图 `screenshot-2_8-20261214_235225105.png` 视觉核对：嵌套/填充/字体均正确 |
| 23:51:30 | 执行器接入：`~/.zcode/cli/config.json` → `mcp.servers.ardot-local` | 改前备份 `config.json.bak-mcp`；JSON 校验通过；server 数 5 → 10；其余 server 与 hooks(7 events) 未受影响 |
| 23:51:53 | 收尾验证：`CaptureLayout`(problemsOnly) + `export_nodes` | 布局问题 `[]`（无重叠/裁剪）；导出 `format:"png"`, `scale:2` → `docs/assets/2_7-20261214_235153660.png`（240×240，1071 B） |

---

## 3. 补测结果回填表

| # | 检查项 | 通过标准 | 结果 | 备注 / 错误码 |
| --- | --- | --- | --- | --- |
| 1 | health 端点 | HTTP 200 | ✅ | `{"version":"2.2.0-be219dbb","uptime":..,"connections":{"mcpServers":0,"adapters":1}}` |
| 2 | 端口监听 | 有 LISTEN | ✅ | 实际端口 **50501**（未漂移），`127.0.0.1:50501 LISTENING` |
| 3 | 客户端进程 | 有 ardot 进程 | ✅ | `Ardot.exe`（多进程 Electron）+ `ArdotBridge.exe` + `mcp-server.exe`；版本 **2.35.8** |
| 4 | MCP 握手 / 工具可见 | 能 initialize + 列工具 | ✅ | 12 个工具（不是 18）；另有 9 个 `text://ardot/...` 资源文档 |
| 5 | `FetchEditorState`（读编辑器状态） | 返回文件/页面/选区 | ✅ | 返回 `currentPage`/`pageList`/`currentPageTopLevelNodes`/`selection`/`viewport` |
| 6 | `FetchFileInfo`（读文件与权限） | 有 fileId + permission | ✅ | 样本= `readonly`；自己的空白文件= `readwrite` |
| 7 | `batch_read` 读节点 | 返回节点数与属性 | ✅ | `Read("2:7")` 返回完整属性；`FetchVariables` 返回 1 个 set / 4 变量 |
| 8 | `batch_edit` 写入 | 画布出现节点 | ✅ | Insert ×5、Update ×1、ApplyVariables ×1 全部 succeeded |
| 9 | `capture_screenshot` | 非空图片 | ✅ | 650 B（单矩形）/ 4.5 KB（嵌套卡片），视觉核对通过 |
| 10 | `export_nodes` | 导出 PNG | ✅ | 240×240 PNG，1071 B |
| 11 | `CaptureLayout` | 能跑且无问题 | ✅ | `problemsOnly:true` → `[]` |
| 12 | 探针清理 | 不留垃圾图层 | ⏭️ 跳过 | 探针留在**专用空白测试文件**（fileId `758039407578236`）里当证据，不污染参赛稿 |
| 13 | 执行器接入 | config 里可见 ardot-local | ✅ | `~/.zcode/cli/config.json` → `mcp.servers.ardot-local`（`type: remote` + `url: http://127.0.0.1:50501/api/v1/mcp`） |

> 全过 = 本地 MCP 可以承担主战场（无频率限制、无授权）。

### 3.1 补充验证（2026-12-14 23:56，为对齐 `docs/design-worker-playbook.md` v1.1 追加）

配置写进 `~/.zcode/cli/config.json` 后，`ardot-local` 已出现在 MCode 的工具表里（12 个 `mcp__ardot-local__*`），以下 operation 用**真实 MCP 工具**再验了一轮：

| operation | 结果 |
| --- | --- |
| `Search([{ type: "FRAME" }])` | ✅ 返回 `{ nodes: [...] }`，数到 4 个 Frame |
| `GetChildren(nodeId)` | ✅ 返回直接子级 |
| `Read(nodeId, { depth: 2 })` | ✅ 返回 `{ nodes, issues }` |
| `LocateAvailableSpace({ pageId, width, height, direction })` | ✅ `"Find empty space at x: 620, y: 0 on Page (0:1)"` |
| `FetchComponentLib()` | ✅ `{ libraryKey, isLocal, components, componentSets }` |
| `ScanExportableResources()` | ✅ `{ image: [], svg: [] }` |
| `CreateNewPage({ name, select })` | ✅ 返回新 pageId（`2:12`），已删除清理 |
| `Copy(srcId, parentId, overrides)` | ✅ 返回新节点 ID（`2:13`） |
| `Delete(nodeId)` | ✅ 对**节点与 page 都生效**（删除 `2:13`、探针 page `2:12`、无名字探针 `2:14` 均成功） |

**两条对旧文档的纠正**（已同步进 playbook）：

1. **`Insert` 不给 `name` 不会报错。** 实测 `Insert("0:1", { type: "frame", width: 10, height: 10 })` 成功返回 `2:14`，只额外给了一条 `issues: ["node(2:14) at (0, 0) will overlap existing nodes"]`。所以"必须带 binding name 否则报错"是旧抖音（18 工具时代）的说法，v2.2.0 里命名是**质量要求（R:K7）**而非校验。
2. **脚本解析错误会让整段调用失败、一个操作都不执行。** 实测在 `operations` 里写了不存在的标识符 `GenerateImage` → `Parse error ... Undeclared identifier 'GenerateImage'`，同段里其余操作也没跑。这与"失败操作隔离、其余继续"（运行期错误）不是一回事——**语法错是整段拒绝**。

> 清理状态：本轮探针页 `test-probe-page`、复制件、无名字探针均已 `Delete`；测试文件 `新文件`（fileId `758039407578236`）仍保留 2 个原始探针节点（`2:7` 矩形、`2:8` 嵌套卡片）作为证据。云端 MCP 继续留作备份（600 次/天、20 次/分钟，见 playbook §5 的 429 处理）。

---

## 4. 实机踩到的坑（已定位，写进 SOP）

### 坑 1 ⭐ `NO_ADAPTER` 不等于"没开文件"

**现象**：文件明明开着，`batch_read` 却返回 `NO_ADAPTER: No design file is open or connected.`

**真因**：编辑器标签页没有和 MCP 服务建立**适配器连接**。判据看 health 里的 `adapters` 字段：0 = 没连上。

**修法**：编辑器右侧栏「本地 MCP」→ 点「**立即连接**」→ 变「已连接」，`adapters` 变 1。

**顺序副作用**：先开文件、后起服务时，那个标签页**不会自动重连**，必须点一次「立即连接」。所以 SOP 顺序是**先起服务 → 再开文件 → 确认已连接**。

### 坑 2 ⭐ 客户端首次启动时自带的 MCP 服务可能起不来

**现象**：`mcp-server` 在 50501 短暂监听后退出，MCP 集成弹窗报"连接不上本地 MCP 服务"；`%LOCALAPPDATA%\ardot\logs\mcp-server.*.log` 里只见 `Same or newer instance is running on 127.0.0.1:50501. Exiting...`，没有报错，进程就这么没了。

**修法**：**干净重启一次客户端**（关掉所有 `Ardot.exe` 再启动），它自己拉起的 `mcp-server` 能常驻。

**别做**：不要手动 `Start-Process resources\ArdotMCP\mcp-server.exe` 当常规方案——手动实例虽然 health 正常，但**和编辑器没有配对**，所有画布操作都会 `NO_ADAPTER`（本轮就是这样撞上坑 1 的）。手动启动只当诊断手段。

### 坑 3 ⭐ 节点填充色不接受 alpha

```text
fills: [{ type:"SOLID", color:{ r:0.15, g:0.39, b:0.92, a:1 } }]
  → Unrecognized key(s): 'a' at [0].color
fills: [{ type:"SOLID", color:"#2664EB" }]
  → Expected object at [0].color, but received 'string'
fills: [{ type:"SOLID", color:{ r:0.15, g:0.39, b:0.92 } }]   ← 正确
```

注意与 `ApplyVariables` 的 **COLOR 变量不同**：变量那边 `{r,g,b,a}` 是允许的。

### 坑 4 `CaptureLayout` 根节点必须是容器

传 pageId（如 `"0:1"`）报 `Root node must be a container, not a page`；传 Frame 节点 ID 正常，无问题返回 `[]`。

### 坑 5 `export_nodes` 的 `format` 是大小写敏感的小写枚举

`png`/`jpeg`/`webp`/`svg`/`pdf`/`pptx`/`pagx`/`html`；传 `"PNG"` 报 `format: Invalid input`。

### 补充：Electron 自定义标题栏会吞点击

用自动化工具操作客户端时，**标签栏 / 顶部图标区的点击经常不生效**（`app-region: drag` 区域），但画布区和弹窗内的点击正常。
绕法：用应用内**左上角 logo 菜单 → 「返回文件列表」**；或直接点首页上的「新建文件」按钮。

---

## 5. 端口与配置备忘（当前生效配置）

- 端点：health `http://127.0.0.1:50501/api/v1/health`；MCP `http://127.0.0.1:50501/api/v1/mcp`；agents `/api/v1/agents`；适配器 WS `ws://127.0.0.1:50501/ws/adapters`
- 端口被占用时客户端会换端口，**以客户端首页 MCP 设置里显示的地址为准**（本轮没漂移，稳定 50501）
- 服务端版本 `2.2.0-be219dbb`（MCP 协议 `2024-11-05`）；客户端 `2.35.8`
- **执行器（MCode / zcode）已接入**：`~/.zcode/cli/config.json`

```json
"ardot-local": {
  "type": "remote",
  "url": "http://127.0.0.1:50501/api/v1/mcp"
}
```

  改前备份：`~/.zcode/cli/config.json.bak-mcp`（回滚：覆盖回去即可）
- 仓库根 `.mcp.json` 保持不动（`ardot-local` 主用 + `ardot-remote` 备份）。注：其 `_guide` 文案还写着"18 个工具清单"，与实际 12 个不符，**留给 owner 决定是否改**（本轮按要求未改该文件）。
- 手动配置通用写法：

```json
{ "mcpServers": { "ardot-local": { "type": "http", "url": "http://127.0.0.1:50501/api/v1/mcp" } } }
```

---

## 6. 【owner 待办】

**无账号类阻塞**（已登录、已能新建文件）。只剩运维层面的 3 件事：

1. **别关 Ardot 客户端**。本地 MCP 是客户端内的进程，客户端一关服务就没了；编辑器标签页关掉也会让 `adapters` 归 0。跑改造任务期间保持客户端开着、目标文件开着、右侧显示「已连接」。
2. **（可选）占位文件常驻**：客户端里那个空白测试文件 `新文件`（fileId `758039407578236`）里留着本轮探针图层（蓝色 120×120 矩形 + 一张嵌套卡片）。如果嫌乱，可以删掉；**别把探针留在参赛稿里**。
3. **（可选）`.mcp.json` 的 `_guide` 文案**：还写着"18 个工具清单"，要不要改成 12 由你定（本轮按任务边界没动这个文件）。

> 顺带确认：`.zcode/cli/config.json` 里新增的 `ardot-local` 是**唯一**的配置改动，`hooks`（Orca 钩子）与其余 9 个 MCP server 原样未动。凭据目录 `~/.zcode/v2` 未触碰。

---

## 7. 下一轮起手动作（给设计 Worker）

1. `curl http://127.0.0.1:50501/api/v1/health` → 看 `adapters`。
2. `adapters: 1` → 直接按 `docs/design-worker-playbook.md` 从 S1 开始。
3. `adapters: 0` → 让 owner 在编辑器右侧栏点「立即连接」；服务根本没监听 → 让 owner 重启客户端一次（见坑 2）。
4. **永远不要**用 `docs/ardot-mcp-guide.md` §2 的旧工具名（`fetch_editor_state` 之类）直接调——按 §0.5 的 operation 写法走 `batch_read`/`batch_edit`。

---

## 8. 来源

- 安装包官方直链（提取自官方安装文档按钮）：https://docs.ardot.tencent.com/ardot-client/installation.html
- 本地 MCP 端点与启动前提：https://docs.ardot.tencent.com/ardot-mcp/desktop-mcp.html
- 故障排查（`NO_ADAPTER`、health 端点、端口变化）：https://docs.ardot.tencent.com/en/ardot-mcp/troubleshooting.html
- 权限与频率（云端 600/天、20/分钟）：https://docs.ardot.tencent.com/ardot-mcp/permissions-billing.html
- 工具清单（官方口径 18 个，实机 12 个）：https://docs.ardot.tencent.com/ardot-mcp/features.html
- 本仓库既有调研：`docs/ardot-mcp-guide.md`（§0.5 已按实机校正）
