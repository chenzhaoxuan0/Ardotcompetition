# MCode 任务：把 Ardot 本地 MCP 装好、跑通、接入执行器

背景先读：docs/ardot-mcp-guide.md（完整调研：18 工具清单、本地/云端对比、§7 验证清单）、docs/local-mcp-test.md（离线记录与补测步骤）。owner 指示：用 MCode 执行"装上项目级 MCP 并用起来"。

已知现状（2026-12-15 00:0x 实测）：127.0.0.1:50501 离线、无 ardot 进程、无 %LOCALAPPDATA%\ardot 日志目录、AppData/Local/Programs 无 Ardot → **客户端大概率未安装**。

## 任务目标（端到端）
让本地 MCP 在线并通过验证清单，且把 ardot-local 接进本项目设计 worker 会用的执行器配置。

## 步骤
1. **确认安装状态**：注册表/开始菜单/Program Files 与 AppData 再查一遍（安装了但没启动 ≠ 未安装）。
2. **未安装则安装**：从官方渠道下载 Windows 客户端（优先 ardot.tencent.com 官网下载按钮，找到直链；仅限官方源，禁止第三方下载站）。下载后静默安装或正常安装（遇到 UAC 弹窗等它，你有 Full access）。装完启动客户端。
3. **登录**：客户端如需登录 Ardot 账号而你无法完成（要验证码/扫码），**停下来**，把"需要 owner 做什么"写清楚放进汇报与本文件末尾的【owner 待办】，不要卡死等待。
4. **打开/新建文件**：登录后新建一个空白 .ardot 测试文件并打开（本地 MCP 需要"客户端打开一个文件"才工作）。若新建也需要 owner，同第 3 条处理。
5. **验证（按 docs/ardot-mcp-guide.md §7 清单逐项跑）**：
   - curl http://127.0.0.1:50501/api/v1/health
   - MCP 握手：POST /api/v1/mcp 发 JSON-RPC initialize + tools/list（streamable HTTP），确认 18 个工具在列
   - 只读实测：fetch_editor_state、fetch_file_info、batch_read
   - 最小写入探针：若编辑器里有打开的文件，用 apply_variables 建一个测试变量集合（名字带 test- 前缀），验证写入链路，结果截图 capture_screenshot 存 docs/assets/
6. **接入执行器**：
   - ~/.zcode/cli/config.json 的 mcp.servers 增加 "ardot-local"（url http://127.0.0.1:50501/api/v1/mcp，type 远程 HTTP；照现有 web-reader 条目的结构写），改前备份 config.json.bak-mcp
   - 项目 .mcp.json 已配好（ardot-local 主用 + ardot-remote 备份），不用动
7. **记录**：全过程更新 docs/local-mcp-test.md（每步时间戳、结果、失败原因），验证清单逐项打勾。

## 边界
- 只从官方源下载；不装测试版/beta 除非官网只有 beta
- 不动 ~/.zcode/v2（凭据），只动 cli/config.json 的 mcp 段
- 登录/扫码/验证码类操作一律转 owner，写清【owner 待办】
- 完成后汇报：安装结果、MCP 验证清单逐项状态、执行器接入状态、owner 还需要做什么
