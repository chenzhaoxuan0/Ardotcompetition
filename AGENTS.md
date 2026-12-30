# AGENTS.md — Ardot「折行 2026」多 Agent 协作铁律与工作区索引

> 本工作区由 Owner 与多个 AI Agent（Antigravity / ZCode / MCode / Manager Bot）协同作业。**任何 Agent 在本目录执行读写、出图、建稿或改代码前，必须先读本文件。**

---

## 一、五条不可违背的工程与协作铁律

### 1. 素材绝对禁止覆盖原则（Append-Only / Versioned Assets）⚠️ 最高红线
- **本项目下的任何素材（PNG/JPG/贴图/3D 模型/音视频等）如需重新生成、拆分要素或二次迭代，必须以「新增文件」的方式添加，绝对禁止覆盖、删除或原地替换任何已有素材文件！**
- 每个已生成的素材都有其现存与回退对比价值。
- **标准版本命名规范**：
  - 原版保持不动：`prototype/assets/cities/{city}/l4_hero.png`
  - 重绘或迭代版按版本递增新增：`l4_hero_v2.png`、`l4_hero_v3.png`
  - 拆分要素新增命名：`l2_bund_v2.png`、`l3_lujiazui_v2.png`、`l4_civic_wing_v2.png` 等
- 切换原型使用的素材版本时，**只修改代码配置（如 `prototype/cities-data.js` 中的路径指向）**，严禁覆盖旧文件。

### 2. 代码专用 Git 存档机制
- 本仓库已启用本地 Git（分支 `main`），**仅追踪代码、脚本、配置、JSON 与 Markdown 文档**。
- 所有图片/素材目录（`docs/assets/`、`*.png` 等）与临时文件（`.work/`、`*.log`）已通过 `.gitignore` 严格排除，**严禁强行 `git add -f` 提交二进制素材**。唯一例外：`.gitignore` 第 4 节白名单放行的 83 个 prototype 运行必需素材（`prototype/assets/cities/` 82 张 + `prototype/assets/branding/` 1 张），用于保证 clone 后 `prototype/index.html` 可直接打开。
- 任何较大功能升级或重构前后，必须先 `git status` 检查工作区，完成可验证的里程碑后及时执行语义化本地 `git commit` 存档，确保随时可无损回滚。

### 3. 决策与进度必须文件化同步
- 因为当前文件夹内同时有多位 Agent 与 Owner 协作，**所有方向拍板、视觉评审意见、素材返工清单、技术架构变动与进度更新，必须落盘写入工作区文件**（优先写入 `docs/decisions/` 并同步 `TODO.md` / `docs/asset-production-guide.md`），禁止仅留在个人会话记忆中。
- 编辑共享文档前务必先 `read_file` 读取最新版本，避免覆盖其他 Agent 的新增记录。

### 4. 原稿视觉隔离原则
- 参赛方向锁定为 **营销设计赛道 · MKT-2 年度旅行报告**（品牌重构为 **「折行 2026 · 年度旅行纸卷」**）。
- **严禁照搬或模仿原稿样本的视觉风格、版式与配色**，仅保留重构后的叙事维度与信息完整度。

### 5. 算力与费用红线
- 严禁调用任何按量付费的第三方商业 API；仅使用已有订阅额度与本机免费工具（Python / PIL / OpenCV / Three.js / 无头 Chrome / Ardot 本地 MCP）。

---

## 二、当前核心权威文档地图（按优先级必读）

| 优先级 | 文档路径 | 作用说明 |
| --- | --- | --- |
| **★ 最新决策** | [docs/decisions/2026-12-16-owner-three-decisions-doc-alignment.md](docs/decisions/2026-12-16-owner-three-decisions-doc-alignment.md) | **2026-12-16 14:3x Owner 三项拍板**：① 视觉方向以 `design-spec-v1.md` 定稿正文为准；② 城市池统一 **15 城主线**口径（Top20 仅保留为规范页附注）；③ R1 原稿**纯文字要点已授权**读取使用（回读后生效，原稿视觉仍隔离）——含全项目文档对齐修改点清单 |
| **v2 重构决策** | [docs/decisions/2026-12-16-v2-upgrade-spec.md](docs/decisions/2026-12-16-v2-upgrade-spec.md) | **2026-12-16 Owner 拍板**：上海/深圳/广州三城重构指令、3D 手办工坊 v1、15 城专属小玩意儿动画、Git 存档与素材不覆盖铁律 |
| 战略总纲 | [docs/direction-decision.md](docs/direction-decision.md) | 赛道锁定、核心打法与多 Agent 分工 |
| 总体设计 | [docs/design-spec-v1.md](docs/design-spec-v1.md) | 品牌「折行 2026」、15 城自洽账本、五幕结构与 Ardot 5 页架构 |
| 城市视觉原则 | [docs/city-design-principles.md](docs/city-design-principles.md) | 390×844 黄金线 `y=322px`、9 层渲染栈、纸色规范、格式塔叠放原则 |
| 动效规范 | [docs/motion-spec-v1.md](docs/motion-spec-v1.md) | 连续长卷、四面聚拢、`0.12S` 跨城重叠、Ardot 三态分镜 |
| 叙事故事板 | [docs/narrative-storyboard-v1.md](docs/narrative-storyboard-v1.md) | 四套自适应叙事（Mode A 15城 / B 6城纬度 / C 8城动机 / D 2城深耕） |
| 素材生产 SOP | [docs/asset-production-guide.md](docs/asset-production-guide.md) | 锁死画风 Prompt DNA、色度键选色、自动抠图脚本与全 15 城台账 |
| 交互原型 | [prototype/index.html](prototype/index.html) + [prototype/cities-data.js](prototype/cities-data.js) | 全 15 城四版本可交互移动端原型（纯本地离线 `file:///` 可运行） |
| 自动播放 / 录屏 | [prototype/index.html](prototype/index.html) `?autoplay=1&speed=1` + [scripts/record_mode_a_autoplay.py](scripts/record_mode_a_autoplay.py) | URL 自动播放（手机可用，轻点播放暂停、滑动接管）与确定性 60fps 录屏（`__PREVIEW_DEBUG.clock`）；成片与章节表在 `prototype/social/mode-a-autoplay-1x-*`；见 [决策记录](docs/decisions/2026-12-20-autoplay-url-and-mode-a-1x-recording.md) |
| Ardot B–E 长卷 | [docs/decisions/2026-12-21-ardot-modes-bcde-scrolls.md](docs/decisions/2026-12-21-ardot-modes-bcde-scrolls.md) | **2026-12-21** `02_连续长卷主稿_折行2026` 页补拼 **Mode B / C / D / E 四条长卷**（33 屏，容器 `17:169` / `17:478` / `17:858` / `17:1`，与 Mode A `3:255` 并排，全部复制自 Mode A 后拆改）；含节点索引、五类模板屏拆改点、尾页按城数分档规则、校验结果与待 Owner 决定项；**改这四条长卷前必读** |
| **BONUS ① 提交物** | [submission/design.md](submission/design.md) + [submission/paper-scroll-annual-report/](submission/paper-scroll-annual-report/SKILL.md) | **2026-12-20 提交版 design.md**（基于原型 v15.1 与 Ardot 文件实测，精简稿）与**可安装设计 Skill**（4 份 references + 5 个检查脚本，`scripts/ardot_audit.py` 可只读审计画布）；zip 成品在 `submission/`；`docs/design.md` 保留为完整内部稿。实测问题与待决项见 [交付记录](docs/decisions/2026-12-20-bonus01-design-skill-and-design-md.md) |
| 任务清单 | [TODO.md](TODO.md) & [PLAN.md](PLAN.md) | 当前阶段里程碑与交接进度 |
