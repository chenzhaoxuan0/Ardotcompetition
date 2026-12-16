# 连帽小旅伴 A · 发型组件 v2

在 A 款上增加独立的搪胶头发组件，头发从兜帽前缘下露出。保留原兜帽网格与脸胚，只在切换发型或配色时重建发束。

- 发型选项：软糯短刘海、侧分长鬓发、卷翘刘海、双丸子。
- 组合从 2,304 增至 9,216 种。发型和表情互相独立，四种帽型均可搭配。工坊、长卷立绘和分享卡共用当前配置。
- Chrome 本地检查了 4 种发型、随机组合、视角切换和长卷立绘同步，页面无浏览器错误。工坊首屏预览：[workshop_a_hair_v4.png](../../prototype/assets/companion/workshop_a_hair_v4.png)。
- Blender / GLB v2 为新增版本，26 个网格包含刘海。已用 Blender 5.1 验证导入并另存。WebGL 用自定义棚拍着色器；GLB 保存顶点色及清漆 PBR 材质，Blender 中需自行布置棚灯以得到相近反射。
- 可替换组件代码：[hooded-companion.js](../../prototype/hooded-companion.js)。本地模型：[GLB v2](../../prototype/assets/companion/hooded_a_v2.glb) · [Blender v2](../../prototype/assets/companion/hooded_a_v2.blend)。
