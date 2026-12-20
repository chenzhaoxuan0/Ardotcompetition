# 03 · 在 Ardot 里怎么做：从原型到分层稿

这一节记录折行 2026 把 HTML 原型迁进 Ardot 的做法，以及在迁移和审计里实测到的坑。标「3.0 实测」的是 2026-12-20 在本地 MCP `3.0.0` 上验证过的；标「2.2 实测」的是更早版本上验证、升级后没有复验的。

## 0 · 前置：把本地 MCP 连上

1. 启动 Ardot 桌面端，打开自己的文件，权限是 `readwrite`。
2. 右侧栏「本地 MCP」点「立即连接」，变成已连接。
3. 浏览器打开 `http://127.0.0.1:50501/api/v1/health`，确认 `"adapters": 1`。是 0 就是没连上。

两个老坑：客户端首次启动时自带的 MCP 服务可能起来又退出，把客户端整个关掉重开一次就好；不要手动去起服务进程，那样画布调用全报 `NO_ADAPTER`。文件开着不等于连上了，必须点那一下。

接口是 JSON-RPC：`POST http://127.0.0.1:50501/api/v1/mcp`，方法 `tools/call`，常用工具 `batch_read`、`batch_edit`、`upload_images`。参数里带 `fileUrl`（`cocraft://localhost/file/<id>`），不带就用当前激活的文件。`scripts/ardot_audit.py` 的 `rpc()` 函数是最小可用实现。

## 1 · 人机分工

| 人决定 | agent 做 |
| --- | --- |
| 载体和方向，一句话 | 把判断落成取值，写进规则表 |
| 用哪一版素材 | 生成、抠图、出剪影表供人挑 |
| 看实机，每轮给一两句反馈 | 改原型、迁画布、截图自查 |
| 拍板迁移方式和写操作 | 量 DOM、逐层写入、跑审计 |

人在画布上手改过之后，agent 先 `batch_read` 回读，列出变化清单再继续。不要把人的修改当成「不一致」改回去。

## 2 · 迁移步骤

1. 原型先定稿。折行的原型是 390×844 的单文件页面，纯本地能开。
2. 量几何。Playwright 打开原型，用原型的调试接口把每一屏定格（`__PREVIEW_DEBUG.jumpSlot(i, 0.64)`、`jumpCity(id, 0.64)`），读出每张图、每行字的坐标和计算样式，落成 JSON。
3. 逐层写入。`batch_edit` 里 `Insert`：文字用文本图层，色块用 Frame，渐变用原生渐变。折行主稿 22 屏，596 个节点，默认图层名 0 个。
4. 图片。先建占位 Frame，再 `upload_images` 分批挂载。折行每批不超过 6 张，官方上限是 20 张。
5. 变量。`ApplyVariables` 建集，然后把填充绑上（见第 6 节）。
6. 自查。每一屏 `capture_screenshot` 看一遍。
7. 人看，返工。折行首版之后按 Owner 的反馈返工了五轮，每一轮的根因和修法都在第 3 节的表里。

## 3 · 几何：原型和 Ardot 不一样的地方

| 现象 | 根因 | 修法 |
| --- | --- | --- |
| 地标在 Ardot 里大了 1.2 到 1.9 倍，还被裁了 | 原型用 `object-fit: contain`（等比放进盒子，底部对齐），Ardot 的图片填充默认是填满裁切、居中 | 按宽高比算出等比内容盒再放图。折行重算了 48 个节点 |
| 个别图的位置偏了 | `object-fit: cover` 但 `object-position` 不在中心（如 `0% 100%`、`30% 100%`） | 外面套一个裁切容器（`clipsContent`），里面放按比例缩放的整图，用负偏移定位。折行改了 6 个节点 |
| 图层底部露出一道硬边 | 原型有 mask 渐隐（前景底部 40px，远层底部 20%），Ardot 没有 mask | 把渐隐算进 PNG 的透明通道，生成新图再上传。折行新增 30 张羽化图，原图不动。首版用纸色渐变框去近似，压不住不是纯色的底，后来删掉了 15 个近似层 |
| 胶囊、按钮里的字顶在容器左上角 | 量的是元素盒（`getBoundingClientRect`），不是文字的行框。Ardot 的文本节点左上角对齐 | 用 Playwright 的 `Range` 逐段量文字实际的行框，按行框中心定位。折行改了 224 个文本节点 |
| 装饰框没有底色 | 转换脚本只认 `linear-gradient`，`radial-gradient` 被丢掉了 | 补上径向渐变。折行的尾页拱窗、封面拱窗和月亮都补过 |
| 地标图伸出圆角容器外 | 原型容器是 `overflow: hidden`，首版把图放在了屏幕根层 | 给容器设 `clipsContent`，把子元素移进容器并换成相对坐标。封面的拱窗、序章的三张卡都修过 |
| 带旋转的卡片轮廓变大，压到别的卡上 | 按旋转后的包围盒画成了直立矩形 | 见下面的「旋转」 |
| SVG 直接 Insert 报 `degenerate geometry` | 复杂多层 SVG 几何不合法 | 渲染成透明 PNG 当单个图片图层，文字仍然用原生文本。星标这类小 SVG 也改成了图像填充 |
| 转场插画上叠着诗字，画布里字重了两遍 | 对满屏元素截图，把叠在上面的兄弟元素一起截了进去 | 截图前把其它元素 `visibility: hidden`，用 `omit_background` 取透明底；诗字逐字重建成文本图层（折行 4 屏共 68 个） |
| 竖排诗字颜色和透明度全一样 | 首版把一列诗字合并成一个文本节点 | 逐字重建，每个字带自己的字号缩放、颜色、透明度 |

旋转（迁移第六轮实测）：`rotation` 正值是顺时针，和 CSS 一致；旋转的支点是节点 `(x, y)` 的左上角；一改 `rotation`，工具会重算 x 和 y。要还原 CSS 的「绕中心旋转」，先在原型里临时把 `transform` 设成 `none`，量出未旋转时的局部布局，再算支点：`支点 = 中心 − R(θ) · (宽/2, 高/2)`。设完 `rotation` 之后要显式把 x、y 覆盖回去。

字重：CSS 的 `font-weight: 600` 在浏览器里可能被解析成 Bold（本机的思源黑体就是 600 对应 700）。映射到 Ardot 的 `style` 时按实际渲染的结果写，不要按数字写。

## 4 · 沙箱里能写什么（3.0 实测）

`batch_read` / `batch_edit` 的 `operations` 是一段脚本，运行在一个限制很多的沙箱里。写错一个语法，整段脚本零执行。规则如下：

- 变量用 `const` / `let`。要返回结果，必须显式 `output(value, "标签")`。
- 循环只有 `for (const x of 数组)`。没有 `while`，没有三段式 `for`，不能递归，不能调用自己写的函数。遍历树要按层展开，外面套一个固定次数的 `for`。
- `for...of` 只接受数组。要遍历字符串的字符，先 `split("")`。
- 不能给对象成员赋值：`o.a = 1`、`o[k] = 1` 都会报 `Unexpected token '='`。要计数，就往数组里 `push`，输出时 `join` 成字符串，回到 Python 里再数。
- 数组方法里 `push`、`pop`、`indexOf`、`filter`、`map`、`reduce`、`join` 可用，`splice` 不可用。字符串的 `slice`、`split`、`indexOf` 可用，`charCodeAt` 不可用。
- 不认十六进制字面量，`0x1F000` 要写成十进制。
- 单次调用上限：500 个操作、100 个 `output`、数组 5000 项、字符串 50 万字符、循环 5 万步。

数节点、数字号这类统计，在沙箱里只收集，不聚合。

## 5 · 返回结果怎么看（3.0 实测）

- 外层可能是 SSE 形式（`data: {...}` 一行），也可能是普通 JSON。真正的结果在 `result.content[0].text` 里，是一段 JSON 字符串。
- 脚本出错时外层仍然是 `success: true`。要看 `data.summary.ok` 和 `data.errors`。只看 `success` 会把失败当成功。
- 某一步失败不会回滚，其它步骤照常执行，而且已经生效。
- 结果过大时不会直接返回。`outputs[i].data.offloaded` 为 `true`，`summary` 里写着「full JSON written to:」和一个临时文件路径，可能是 `.json`（整份 JSON）也可能是 `.jsonl`（一行一个对象，首行是元信息）。要自己去读这个文件。`GetAvailableFonts()` 的结果就经常是这样。

## 6 · 变量：建、绑、查

建：`batch_edit` 里调 `ApplyVariables({ variables, replace? })`。`replace` 为 `true` 会删掉没提到的变量，不要随手加。

```json
{
  "ZHEXING2026": {
    "modes": ["Light"],
    "variables": {
      "zx/global/accent/stamp": { "type": "COLOR", "value": { "r": 0.784, "g": 0.243, "b": 0.169, "a": 1 }, "scopes": ["ALL_FILLS"] },
      "zx/global/fs/city-name": { "type": "FLOAT", "value": 44, "scopes": ["FONT_SIZE"] },
      "zx/global/font/serif": { "type": "STRING", "value": "Source Han Serif SC" },
      "zx/global/flags/grain-enabled": { "type": "BOOLEAN", "value": true }
    }
  }
}
```

- 颜色是 0 到 1 的浮点，不能写十六进制字符串。
- 变量集名和变量名里不能有 `$` 和 `:`。
- 多套主题用 `modes` 加 `valuesByMode`，不要为每套主题建一个集。

绑：在 `batch_edit` 里把属性值写成引用字符串。

```javascript
// 单色填充的简写
U("nodeId", { fill: "$:ZHEXING2026:zx/global/accent/stamp" })
// 多个填充或渐变里的某一个色标
U("nodeId", { fills: [{ type: "SOLID", color: "$:ZHEXING2026:zx/global/paper/base" }] })
// 解绑：把属性设为 null
```

字号、字距、行高、圆角、宽高、间距、透明度、可见性、文本内容、字体族都能绑。`x`、`y`、旋转不能绑。

查：`python scripts/ardot_audit.py --root <根节点>`，看「纯色填充 N 处：绑变量几处，裸色几处」。折行 2026 建了 251 个变量，1084 处纯色填充一处没绑。要补的话，思路是读出每个节点的填充颜色，找到同值的颜色变量，逐个 `U(id, { fill: "$:集:名" })`。这是写操作，先备份、先让用户确认。

2.2 实测的两条，升级后没复验：直接改节点 `fills` 时，颜色对象不能带 `a`，也不认十六进制字符串；`Copy` 出来的容器，子节点 ID 会重新生成，要中间插一次 `batch_read` 拿到新 ID 再改。

## 7 · 字体（3.0 实测）

- `GetAvailableFonts()` 不带关键词，只返回 200 个常用字体，而库里有 247 个，`truncated` 是 `true`。拿这份清单去对，会把自己的字体全判成缺失。
- 按单词拆关键词也会错：`SC` 能匹配一大堆，把想查的那一族挤出结果。
- 可靠的做法是逐个字体族用全名查：`GetAvailableFonts({ keywords: ["Source Han Serif SC"] })`，再对 `family` 和 `styles`。
- 设置 `fontName` 时，`style` 要照抄返回的名字。得意黑只有 `Oblique`，方正小标宋只有 `Regular`，阿里妈妈数黑体只有 `Bold`，写成 `Bold` 或 `Regular` 之外的名字会降级。

## 8 · 审计怎么跑

```
python scripts/ardot_audit.py --root 3:255 --each-child
python scripts/ardot_audit.py --root 3:1633 --root 3:1910 --max-sizes 12 --max-radii 4
```

- 根节点太大时加 `--each-child`，按直接子节点分段读再汇总。
- `CaptureLayout(id, { problemsOnly: true })` 要传容器的 Frame ID，传页面 ID 会报错。2.2 实测。
- 对自由摆放的版式，重叠告警没有意义，只拿它查纯文字容器。
- 字号和圆角会出现 `10.199999809265137` 这种值，是 CSS 像素转浮点的噪声，脚本已还原成 `10.2`。

## 9 · 交付前

- 图层面板：默认名 0 个，每层都有语义名。折行实际用的名字形如 `global/stamp-dot`、`city/stay-pill`、`间奏/竖排诗字 · 第 2 列·07 字`、`总览/眉标`。
- 没有把一整座城拼成一张图。整图提交不受理。
- 导出前后对照图，数字写进说明。
- 审计报告原样给用户，没过的条目写明原因。
