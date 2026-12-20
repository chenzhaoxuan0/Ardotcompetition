# 2026-12-20 · v12 极简高奢视觉重构：城市文化金句 × 转折页 60% 巨字竖滑与黑金意象升起 × 清理三城前景杂物 SVG

> **背景**：v11.1 完成黑金 Landing、定制金箔字标与尾页邮票选城升级后，Owner 提出三项核心减法与戏剧化升级需求：
> 1. 全面精简城市多余文字，**彻底移除 `01/02/03` 条目**，仅突出「城市名 / 特殊事件大数字 / 到访次数与天数 / 与历史文化息息相关的核心展示句」；
> 2. **转折页极致去噪**：删除所有标签、温度对比条、描述段落、双城图片与下组城市预告；改为黑金画布上 **单字约占屏宽 60% 的巨字从上到下竖滑阅读**，结尾以 **黑金主题意象升起（夏日烟火 / 秋叶流光 / 海潮金月 / 飞雪暖阳）** 衔接下一组城市；
> 3. **清理三城前景多余 SVG 道具**：移除成都盖碗茶、上海咖啡杯、广州早茶蒸笼。
>
> **状态**：✅ 已实装至 `prototype/city-toys.js`、`prototype/cities-data.js`、`prototype/theme-engine.js`、`prototype/index.html` 与 `prototype/longscroll.html`，经 Playwright `390×844 @2x` 全项验证通过（**`ERRORS: []`、`BROKEN_IMGS: []`、未覆盖任何已有 PNG**）。

---

## 1. 核心改动清单

1. **清理三城前景指定 SVG**（[prototype/city-toys.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/city-toys.js)）
   - 成都：移除青瓷盖碗茶 SVG（保留绿竹叶）；
   - 上海：移除手冲咖啡杯 SVG（保留外滩复古钟表）；
   - 广州：移除广式早茶蒸笼 SVG（保留塔尖星芒）。
2. **城市极简重点排版与全 15 城历史文化展示句**（[prototype/cities-data.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/cities-data.js)、[prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html)、[prototype/longscroll.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/longscroll.html)）
   - 全部 15 城 `persona` 彻底告别职场日常口吻，重写为与城市历史、地理、文脉紧密关联的展示句；
   - 彻底删除 `.city-story-list`（`01/02/03` 条目）与跨城冗余独白胶囊；
   - 强化四大核心信息层级：城市名放大至 `44px` + 特殊事件主数字放大至 `32px`（下方极简 `metricTag`）+ 右上 `.city-stay-pill` 高亮「到访次数 · 天数晚数」+ `18px` 衬线历史文化句。
3. **转折页重构：黑金画布 × 60% 屏宽单字竖滑 × 主题意象升起**（[prototype/theme-engine.js](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/theme-engine.js)、[prototype/index.html](file:///c:/Users/chenziyu/project/Ardotcompetition/prototype/index.html)）
   - 4 套转折页底色升级为深邃黑金暗调（`#18110E` / `#19140E` / `#101B26` / `#111E22`）；
   - 改为动态可变槽位时长（城市保持 `S=1308 / STEP=1099`，转折页独立为 `TR_S=2800 / TR_STEP=2520`），支撑舒展从容的单字竖滑阅读；
   - 单字字号 `224px`（占 `390px` 视口宽度约 **57–60%**），衬线香槟金垂直渐变 + 滚动中心焦距聚焦（中心 `opacity:1`，上下渐隐至 `0.08`），句间仅以一枚鎏金菱形节拍点分隔；
   - `p: 0.64–0.96` 衔接黑金意象升起收尾：
     - TR01（入夏）：**黑金夏日烟火** 三束金光升空并层层绽放；
     - TR02（入秋）：**黑金秋叶流光** 旋升；
     - TR03（入海）：**黑金海潮金月** 涌起；
     - TR04（终章）：**黑金飞雪化暖阳** 升起。

---

## 2. Playwright 校验结果（`390×844 @2x`）

- `ERRORS: []`、`BROKEN_IMGS: []`
- 抽检北京 / 杭州 / 重庆 / 成都 / 上海 / 广州 6 城：`storyListCount === 0`，全部准确呈现 `到访次数·天数` 徽章、核心事件大数字与历史文化展示句；
- 抽检全部 4 张转折页：`hasTag: false`、`hasArch: false`、`hasNext: false`、`fontSize: 224px`（`ratioPct: 57%`），`p=0.22` 巨字竖滑聚焦清晰、`p=0.81` 黑金烟火 / 秋叶 / 海潮 / 暖阳意象质感出众；
- 检视拼图（本地 `.work/v12/`，不入 Git）：`sheet_v12_cities_minimal.png`、`sheet_v12_transitions.png`、`ls_chengdu.png`。
