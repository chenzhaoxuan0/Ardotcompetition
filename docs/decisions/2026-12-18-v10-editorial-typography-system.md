# 2026-12-18 · v10 平面排版系统重构：黄金字阶、阅读顺序、24px 网格与 6 套一城一格字体性格

> **背景**：v9 确定了无吉祥物、无前景辅助线与 5×3 分组过渡页架构（`803c1be`）。本轮（v10）从平面设计底层原理（字阶模数、眼动浏览序列、24px 网格、表格等宽数字、悬挂缩进与城市气质适配）出发，全面重构全卷排版与文字信息架构。
> **状态**：✅ 已实装至 [prototype/cities-data.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/cities-data.js)、[prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 与 [prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html)，经 Playwright `390×844 @2x` 全 15 城四模式回归通过。

---

## 1. 平面设计底层原理与字体体系

### 1.1 实机字体栈落地（告别系统默认回退）
经排查本机已安装字体真实家族名，将 CSS 全局变量从早期无效名称全面替换为可生效的出版级字体家族：
- `--font-serif`：`Source Han Serif SC` / `思源宋体`（中文衬线定调）
- `--font-sans`：`Source Han Sans SC` / `思源黑体`（高密度中文小字正文）
- `--font-num` / `--font-mono`：`DINPro` / `DIN` + `font-variant-numeric: tabular-nums`（工业级表格等宽数字，用于所有步数、公里数、时间、经纬度、页码与序号）
- 城市性格专用字体：`Huiwen-mincho`（汇文明朝体）、`LXGW WenKai`（霞鹜文楷）、`Smiley Sans`（得意黑）、`方正小标宋简体`、`Alimama ShuHeiTi`（阿里妈妈数黑体）

### 1.2 模数字阶与空间信息层级（390 × 844 基准，`24px` 网格）
1. **顶部页眉与角标去重**：
   - 顶栏 `.top-chrome`（`padding: 16px 24px 0`）左放品牌印点，右放所在分组章名（如 `第一组 · 早春启程`），不再重复显示城市名/三字码；
   - 次行 `.city-meta-bar`（`top: 48px; 10px`）左侧为页码刻度（`02 / 15`），右侧为真实地理坐标（`30.27°N 120.15°E`），降噪退居外围。
2. **L7 主信息区「两栏报头 Masthead + 全宽金句 + 01/02/03 悬挂缩进回忆清单」（`top: 560px; width: 342px`）**：
   - **第一眼 · 眉标（`9.5–10.5px`）**：左 `PEK · BEIJING`（大写追踪 `0.14em`），右 `5天4晚 · 到访2次`（去除了原先笨重的灰底框，改以克制灰文字右对齐，释放视觉呼吸空间）。
   - **第二眼 · 双栏刊头（`36–40px` vs `26px`）**：**城市中文大名与右对齐核心数据（步数 / 公里 / 时长 / 温差）共处一条基线**。原因：步数与时间是年终总结的高光统计事实，上移至与城名并列后，标题与大数字同时锁定扫视第一落点；`formatMetricHTML` 自动拆分数与单位（如 `18,420` 补足 `步/日`，`31,420` 补足 `步`，`14.8` 配小号 `km`）。
   - **第三眼 · 城格分割线 + 全宽金句（`14.5–15.5px`）**：占据整行 `342px` 宽度逐字浮现，保持句子气息完整不断裂。
   - **第四眼 · 有序悬挂缩进回忆清单（`01 / 02 / 03`，`20px` 序码栏 + `6px` 槽宽 + `11.75px / 1.56` 正文）**：把原孤立的 `metricNote` 升格为第 `01` 条客观背景注记，与后续两条具体回忆合并构成严谨的三条有序清单；并由 `formatMemoryItemHTML` 对前导短语（如 `环西湖骑行`、`03.24 清晨`、`05.02 单日暴走`）施以 `500` 中重墨色加粗，强化快速扫读结构。

### 1.3 阅读节拍时间轴校准
跟随上述空间优先级，L7 入场微动效严格对齐人类视觉阅读序：`图 (0.00–0.24) → 眉标 (0.22–0.29) → 城名与分隔线 (0.24–0.33) → 右栏主数据 (0.28–0.35) → 逐字金句 (0.33–0.45) → 有序回忆 01 / 02 / 03 依次落位 (0.46–0.62)`。

---

## 2. 六套一城一格字体性格（`data-typo`）

| 性格代码 | 适用城市 | 城市大名字体与字距 | 分割线样式 | 金句与编号风格 |
| --- | --- | --- | --- | --- |
| `heritage` · 古都碑刻 | 北京、西安、南京 | `Source Han Serif SC` Bold，`38px`，字距 `0.12em` + 方形阳刻印章 | 典籍「文武双线」（上粗 `1.5px` 下细 `0.6px`） | 思源宋体 Medium；序号右侧附垂直细书档线 |
| `jiangnan` · 书卷烟雨 | 杭州、武汉、成都、昆明 | `Huiwen-mincho` 汇文明朝体，`38px`，字距 `0.10em` + 圆形小印 | 左侧实墨向右渐隐细线 | `LXGW WenKai` 霞鹜文楷 `15.5px` 手写日记感 |
| `kinetic` · 热辣山城 | 重庆、长沙 | `Smiley Sans` 得意黑，`40px`，字距 `0.04em` | 城市色短杠+留空断节线 | 思源黑体 SemiBold；`01` 实色反白微方标 |
| `deco` · 都会画报 | 上海、广州 | `方正小标宋简体`，`38px`，字距 `0.07em` | 居中 `45°` 菱形装饰细线 | 思源黑体 Medium；序号后带古典句点 `01.` |
| `swiss` · 现代极简 | 深圳 | `Alimama ShuHeiTi` 阿里妈妈数黑体，`36px`，字距 `0.02em` | 瑞士网格左端 `24px` 实线锚头 | 思源黑体 Medium；加粗左界刻度 `|` |
| `horizon` · 海风极境 | 厦门、三亚、哈尔滨 | `Source Han Serif SC` SemiBold，`37px`，疏朗字距 `0.14em` | 虚线地平线 | 思源黑体 Regular `0.02em` 空气感，轻淡序号 |

---

## 3. 序章、组间过渡页与尾页同步精修
- **序章封面**：主数字改用 `DINPro 44px`，底部原纯文字横条重构为三栏细分割线「年度旅行账本」（`.intro-ledger`），对齐 `24px` 网格。
- **组间过渡页**：去掉粉色标签气泡底，改为出版物刊头细折线（`—— 转折 · 01 / 春风入夏`）；次级城市列表卡改用 `4px` 微圆角「折纸索引签」；主标题精准收束至 `24.5px` 消除单字寡行。
- **尾页分享卡**：清理 Mode A / D 数据中的草稿批注括号（`（柔软遗憾页）`、`（0 灰色空格）`），对齐 `24px` 页边距与 `DINPro` 等宽总账字阶。

---

## 4. 全量 QA 校验记录（Playwright · `390×844 @2x`）
- **15 城实渲染校验**：Mode A 全部 15 城 `l7` 区域均控制在 `560px .. 758.8px`（底端留白 `≥ 85.2px`）；Mode B max `755.3px`、Mode C max `740.5px`、Mode D max `777.1px`。
- **双页面健康度**：[index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html) 与 [longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html) 均实现 `0` 报错、`0` 坏图，所有 6 类本地字体在 Chrome 渲染中精确命中。
- **成片检视拼图**：
  - 全 15 城 6 种字体性格总览：[qa_v10_15cities_typography.png](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/assets/qa_v10_15cities_typography.png)
  - 序章、4 过渡页、尾页与 B/C/D 模式总览：[qa_v10_editorial_overview.png](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/assets/qa_v10_editorial_overview.png)
