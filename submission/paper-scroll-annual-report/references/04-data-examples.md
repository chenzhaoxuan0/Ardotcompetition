# 04 · 数据格式与示例

两个 JSON 是脚本的输入。示例数据取自折行 2026，字段名照用，值换成你自己的。

## 1 · 逐屏主题 `themes.json`

按滚动顺序排的数组，一屏一项。`check_theme.py` 读它。

```json
[
  { "id": "beijing", "top": "#F3DDD3", "mid": "#FAF0E9", "bottom": "#F5E7DD",
    "accent": "#A8382B", "surface": "light" },
  { "id": "tr_warm-ember", "top": "#0D0A09", "mid": "#18110E", "bottom": "#090707",
    "accent": "#E5BF78", "surface": "dark", "break": true }
]
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | 屏的标识 |
| `top` `mid` `bottom` | 是 | 纵向三段背景色。同色相，mid 最亮 |
| `accent` | 是 | 这一屏的强调色 |
| `surface` | 是 | `light` 或 `dark`。mid 亮度低于 0.28 必须是 `dark` |
| `break` | 否 | `true` 表示折痕页或章节页，两侧不做相邻色相比较 |
| `glow` | 否 | 背景光晕的 `rgba()`，脚本不查 |

亮面的墨色默认 `#1F1C18` 和 `#7D7466`，暗面默认 `rgba(247,241,227,0.92)` 和 `rgba(247,241,227,0.58)`，用 `--ink-light` / `--ink-dark` 换。

完整示例：`data/themes.zhexing2026.json`，22 屏，从封面到尾页。跑一遍会看到它的真实问题：次级灰字对比度 4.04–4.17，武汉和重庆的强调色不到 3:1，长沙到成都、广州到厦门两对相邻屏色相太近。

```
python scripts/check_theme.py references/data/themes.zhexing2026.json
```

## 2 · 账本 `ledger.json`

`check_ledger.py check` 读它。

```json
{
  "totals": { "days": 48, "nights": 36, "visits": 18, "km": 23860, "steps": 684200 },
  "cities": [
    { "id": "beijing", "name": "北京", "visits": 2, "days": 5, "nights": 4 }
  ],
  "shares": { "高铁": 46, "飞机": 31, "市内": 23 }
}
```

- `cities` 里每一项的 `days` / `nights` / `visits` 之和要等于 `totals` 里的对应值。
- `km`、`steps` 可选。只要有一屏没给，脚本就报「验不了」，不会假装通过。
- `shares` 可选，各项相加要等于 100。

完整示例：`data/ledger.zhexing2026.json`。48 天、36 晚、18 次对得上；23,860 km 和 684,200 步没有分城明细，脚本明说验不了。

## 3 · 变量集的结构

折行的变量集叫 `ZHEXING2026`，251 个变量：COLOR 115、FLOAT 69、BOOLEAN 33、STRING 34。其中全局 71 个，15 个城市屏各 12 个。

命名是 `zx/<范围>/<组>/<名>`。范围是 `global` 或某一屏的 id。改名会断链，只许追加。

| 类型 | 例子 | 用途 |
| --- | --- | --- |
| COLOR | `zx/global/paper/base`、`zx/global/accent/stamp`、`zx/beijing/paper/hero` | 纸底、强调色、每屏主色 |
| FLOAT | `zx/global/fs/city-name`、`zx/global/dur/enter`、`zx/global/space/gold-y` | 字号、时长、黄金线的 y |
| BOOLEAN | `zx/global/flags/grain-enabled`、`zx/hangzhou/flags/fg-split` | 开关 |
| STRING | `zx/global/font/serif`、`zx/beijing/texture/id` | 字体族、纹理标识 |

只有一套明暗模式时 `modes` 写 `["Light"]`。折行没有建暗色模式：明暗是逐屏主题色在管，不是变量模式在管。`ApplyVariables` 的完整载荷写法见 `03-ardot-workflow.md` 第 6 节。

## 4 · 滚动顺序

折行 Mode A 是 5 组、每组 3 座城，组与组之间一屏折痕。右列是这一组之后那句：

| 序 | 屏 | 组后折痕页的一句话 |
| --- | --- | --- |
| 1–3 | 北京、杭州、武汉 | 把微凉的春风收好，一头扎进滚烫的夏夜 |
| 4–6 | 重庆、长沙、成都 | 把夏夜的沸腾调小一格，去梧桐下走慢一点 |
| 7–9 | 上海、南京、西安 | 告别北方转凉的城墙，向南钻进暖海的风 |
| 10–12 | 深圳、广州、厦门 | 在最后的日子里，把真雪与暖海一起走完 |
| 13–15 | 昆明、哈尔滨、三亚 | |

前头是封面和序章，后头是尾页，合计 22 屏。另外四套叙事给去得少的人：6 城按纬度、8 城按动机、2 城、1 城。

## 5 · 一屏的字段

每一屏的数据是一条记录，原型和画布都从它取值：

| 字段 | 例子 | 用途 |
| --- | --- | --- |
| `nameZh` `iata` `coords` | 北京、PEK、39.90°N 116.41°E | 城名、三字码邮戳、坐标条 |
| `color` | `#A8382B` | 这一屏的主色，主题和纸色从它派生 |
| `typo` | `heritage` | 六套一城一格的代号 |
| `assets` | `l1` … `l6` | 各层透明 PNG 的路径，可带 `_v2` |
| `motion` | `l2Delay` `l3Delay` `l2Rot` `l3Rot` `l4Rot` `arcX` `overshoot` `fgSplit` `flyDir` | 每屏只准动的那些旋钮 |
| 文案 | `18,420 步/日`、`2 次 · 5 天 4 晚` | 一个数、到访徽标 |
| 文化句 | `六百年中轴线上\n红墙黄瓦接住京华的每一道斜阳` | 两行，零标点，`\n` 换行 |

`typo` 的六个代号：`heritage`、`jiangnan`、`kinetic`、`deco`、`swiss`、`horizon`，取值见 `02-rules.md` 第 2 节。
