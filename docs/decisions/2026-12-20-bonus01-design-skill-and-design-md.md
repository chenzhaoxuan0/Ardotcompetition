# 决策与交付记录：BONUS ① 提交版 design.md 与设计 Skill（2026-12-20）

> **触发**：Owner 提出竞赛鼓励从设计稿沉淀设计 Skill / `design.md`，最终提交可选上传 MD 文件，要求「根据现在的原型总结出这 2 个文件」。
> **执行**：ZCode，2026-12-20 20:08–20:50。
> **边界**：只读审计 Ardot 画布，未改画布、未改原型代码、未覆盖任何素材。`*.zip` 是构建产物，按 `.gitignore` 不入库。

---

## 一、交付物

| 文件 | 用途 | 体量 |
| --- | --- | --- |
| [submission/design.md](../../submission/design.md) | **提交版 design.md**，报名表「可选上传的 MD」交这一份 | 汉字 3489（散文约 1200、表格约 1600），16 KB |
| [submission/paper-scroll-annual-report.zip](../../submission/paper-scroll-annual-report.zip) | **设计 Skill 安装包**，Ardot 客户端「AI 小助手 → 技能管理」上传 | 46 KB，12 个文件 |
| [submission/paper-scroll-annual-report/](../../submission/paper-scroll-annual-report/SKILL.md) | Skill 源码（入库，改完重新打包） | `SKILL.md` + 4 份 references + 2 份示例数据 + 5 个脚本 |

Skill 结构：

```
paper-scroll-annual-report/
  SKILL.md                      2099 token（上限 5000），name 与目录名一致
  references/01-diagnosis.md    年度报告的十类 AI 味、怎么量、回潮检查
  references/02-rules.md        35 条规则：取值、理由、检查方式、反面例子
  references/03-ardot-workflow.md  原型迁 Ardot 的步骤、沙箱限制、API 的坑、十类返工
  references/04-data-examples.md   主题 JSON、账本 JSON、变量集结构、滚动顺序
  references/data/themes.zhexing2026.json   22 屏逐屏主题（取自 theme-engine.js）
  references/data/ledger.zhexing2026.json   15 城账本
  scripts/ardot_audit.py        只读审计 Ardot 文件（默认名、字号、圆角、裸色、字体、emoji）
  scripts/check_copy.py         文案黑名单、裸排名、叠加标点、emoji、等宽眉标
  scripts/check_ledger.py       账本分项求和 + 步数 / 里程换算
  scripts/check_theme.py        逐屏主题的对比度、相邻色相、明暗标记、同色相渐变
  scripts/check_assets.py       透明 PNG 的透明通道、体积、色度键残色 + 120px 剪影表
```

## 二、与旧稿的关系

[docs/design.md](../design.md) 是 12-17 的完整内部稿（39,015 字符），原样保留，只在文件头加了一行指针。提交版不覆盖它，理由两条：

1. 旧稿的内容停在 v4 时代。之后的 v9（吉祥物默认退场）、v10（24px 网格与六套一城一格）、v11（逐屏主题引擎）、v12–v15.1（极简文案、竖排折痕页、贴底意象）和 Ardot 原生迁移都没有进去。
2. 骨架文档 `docs/design-md-skeleton.md` 要求正文 1500–3000 字加表格，评审反馈过旧稿偏长。

提交版以当前原型 `prototype/index.html`（v15.1）和 Ardot 文件 `cocraft://localhost/file/760081516096276` 的实测为准。旧稿里已经被取代的口径：

| 旧稿 | 当前 |
| --- | --- |
| 单城行程 1182px，步进 0.82S，重叠 0.12S | 行程 1308px（1.55 倍屏高），步进 0.84S，重叠 209px |
| 字号 16 档，城名 34，文化句 14 | 城名 42–46，文化句 21–22.5，主数字 32 |
| 印泥朱 S 形轨迹线 | v9 起默认关闭，只在 `?debug=1` 显示 |
| 2D 纸偶 2,304 组合与 3D 旅伴 11,520 组合双轨 | 旅伴默认退场（`?mascot=1` 才出现） |
| 前景渐隐用 4 段渐变框还原 | 第四轮改为烘焙进 PNG 透明通道 |

`docs/design-tokens.md` 的字号表同样停在 v10 之前，`docs/motion-spec-v1.md` 的 `0.12S` 口径也已过时。这两份还没有改，见第五节。

## 三、怎么做的

1. 两个只读子代理分别提炼 v9–v15.1 的 9 份决策记录，以及 `index.html`、`cities-data.js`、`design-tokens.md`、`rules-library.md` 的实值。
2. 对在线的 Ardot 参赛文件做只读审计（`batch_read`，只有 `Read` / `GetChildren` / `FetchVariables` / `GetAvailableFonts`）。审计脚本在真实文件上调通，MCode 第三到第六轮修复之后又重跑了一遍，提交稿里的数字是 20:40 的值。
3. 五个脚本全部在真实数据上跑过，报出来的问题原样写进 `design.md` 的「怎么知道去干净了」和「还欠着的」。
4. `design.md` 自己过了一遍 `check_copy.py`：0 处硬伤，「——」0 处，「应该」0 处。

## 四、实测结果（2026-12-20 20:40）

过了的：

- 5 页 1306 个节点，默认图层名 0 个。
- 字体 8 族，全部在 Ardot 字体库里，缺失 0。
- 叠加感叹号 0。
- 账本 48 天、36 晚、18 次出发，逐城相加对得上。
- 118 张城市素材全带透明通道。
- 全卷 24 处渐变没有一处跨色相。

没过的，按影响大小：

| 问题 | 实测 | 建议动作 |
| --- | --- | --- |
| 变量没绑 | 251 个 `ZHEXING2026` 变量建好了，1084 处纯色填充绑了 0 处 | 读出每个节点的填充色，找到同值的颜色变量，逐个 `U(id, { fill: "$:ZHEXING2026:<名>" })`。这是写操作，等 Owner 确认再动 |
| 主稿里的 emoji | 3 个 U+2744 雪花符号 | 换成文字或删掉 |
| 文案黑名单 | `cities-data.js` 3 处：Mode B 两处「极致」（L370、L418），Mode D 一处「解锁」（L568） | 改词 |
| 次级灰字对比度 | `#7D7466` 在 16 个亮面上只有 4.04–4.17:1 | 压到 `#6F6659`，实测全部过 4.5 |
| 强调色对比度 | 武汉 2.71、重庆 2.62，不到 3:1 | 这两城的强调色压深，或不拿它做小字 |
| 相邻城色相 | 长沙到成都 0°，广州到厦门 6° | 调其中一城的主色，或接受并在规范页说明 |
| 没有 `prefers-reduced-motion` | `index.html` 0 处 | 加一段静态降级 |
| 字号与圆角档位 | 原型 33 个字号值、25 个圆角值；Ardot 主稿 38 个字号值、22 个圆角值；四块规范板字号各 11–15 档 | 规范板收一次，竖排诗字的逐字缩放和海报导出可以单列说明 |
| 主地标边缘残色 | 成都 5.5%、哈尔滨 5.1%、南京 4.7%、昆明 4.5%、三亚 3.1%、杭州 2.5% 的边缘像素接近绿幕色 | 可能是真实的亮绿内容，放大看边缘有没有绿边 |
| 剪影可辨性 | 22 张主地标剪影，一眼能认 9 张；成都、杭州、南京、长沙、厦门 5 张更像通用建筑 | 非盲测，仅供参考；要补的是轮廓辨识度 |
| 账本验不了 | 23,860 km 和 684,200 步没有分城明细 | 补分城里程，或在文案里不当精确账写 |

## 五、没有做的

- 没有写批量绑定变量的脚本。`U(id, { fill: "$:集:名" })` 的写法来自官方文档，没有在画布上实跑过。
- 没有改 `docs/design-tokens.md` 和 `docs/motion-spec-v1.md` 的过时口径，只在第二节列出差异。
- 没有动原型和画布。第四节的问题全部只记录、只建议。
- Skill 只在 Ardot 3.0.0 的本地 MCP 上验证过。2.2 版本上的几条旧坑标了「升级后没复验」。
- 没有把 Skill 真正上传到 Ardot 客户端试装，只校验了 `name`、token 数和文件引用。

## 六、怎么用

- 上传 Skill：Ardot 客户端 → AI 小助手 → 技能管理 → 上传 `submission/paper-scroll-annual-report.zip`。同名再传会覆盖。
- 改了 Skill 源码之后重新打包（在 `submission/` 下执行）：

```python
import zipfile, os
with zipfile.ZipFile("paper-scroll-annual-report.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk("paper-scroll-annual-report"):
        dirs[:] = [d for d in dirs if d != "__pycache__"]
        for f in sorted(files):
            if not f.endswith(".pyc"):
                z.write(os.path.join(root, f))
```

- 包里不要带 `__pycache__`。zip 的根是 `paper-scroll-annual-report/` 这个目录，不是散文件。
