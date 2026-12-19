# 连帽小旅伴 A · 发型组件 v2

在 A 款上增加独立的搪胶头发组件，头发从兜帽前缘下露出。保留原兜帽网格与脸胚，只在切换发型或配色时重建发束。

- 发型选项：软糯短刘海、侧分长鬓发、卷翘刘海、双丸子。
- 组合从 2,304 增至 9,216 种。发型和表情互相独立，四种帽型均可搭配。工坊、长卷立绘和分享卡共用当前配置。
- Chrome 本地检查了 4 种发型、随机组合、视角切换和长卷立绘同步，页面无浏览器错误。工坊首屏预览：[workshop_a_hair_v4.png](../../prototype/assets/companion/workshop_a_hair_v4.png)。
- Blender / GLB v2 为新增版本，26 个网格包含刘海。已用 Blender 5.1 验证导入并另存。WebGL 用自定义棚拍着色器；GLB 保存顶点色及清漆 PBR 材质，Blender 中需自行布置棚灯以得到相近反射。
- 可替换组件代码：[hooded-companion.js](../../prototype/hooded-companion.js)。本地模型：[GLB v2](../../prototype/assets/companion/hooded_a_v2.glb) · [Blender v2](../../prototype/assets/companion/hooded_a_v2.blend)。

## v3 · 戴帽 / 脱帽双形态

- 造型参考读取 `ref/3D角色质感参考.jpg` 与 `ref/3D角色质感参考2.jpg`：保留连贯的搪胶发冠，以少量大块圆润发束和浅凹槽读出分束；避免细碎发丝和尖锐发梢。只借鉴立体发件的体量关系，不沿用参考图的荧光绿配色与饰品。
- 工坊增加「戴帽 / 脱帽」切换。脱帽时兜帽以折叠状态垂在颈后与肩背，发型组件重新按完整头发轮廓展示；戴帽时恢复上次选中的兜帽款式。
- 四款发型可在两种形态间切换，发型状态同步到长卷旅人。组合数为 **11,520**（4 配色 × 5 兜帽状态 × 4 发型 × 3 表情 × 4 雨衣 × 3 鞋履 × 4 随身物）。
- 新增独立模型：[戴帽 GLB v4](../../prototype/assets/companion/hooded_a_v4.glb) · [戴帽 Blender v4](../../prototype/assets/companion/hooded_a_v4.blend) · [脱帽 GLB v2](../../prototype/assets/companion/hooded_a_barehair_v2.glb) · [脱帽 Blender v2](../../prototype/assets/companion/hooded_a_barehair_v2.blend)。导出工具增加 `--hood 0|4` 参数，可继续输出独立版本。
- 预览：[三视角戴帽 / 脱帽对照](../../prototype/assets/companion/hooded_a_dual_v1.png) · [四款发型多视角细节](../../prototype/assets/companion/hooded_a_hair_sheet_v1.png)。
- 本地 Chrome 检查了四款发型及两种帽型切换、发型保持和页面报错；Blender 5.1 导入并另存两个版本成功，戴帽 26 个网格、脱帽 28 个网格，均通过约 12.4 cm 高度检查。
