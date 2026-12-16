# 连帽小旅伴 A · 重建首版

Owner 选定[连帽小旅伴 A](../../.work/figurine_concepts/foldtrip_mascot_v2_a.png)，取代此前水滴方向与旧 HTML 人偶。先确认独立搪胶手办的造型，不加入纸雕纹理。当前为可旋转模型初版，视觉待评审。

- [工坊](../../prototype/index.html) 改用 [独立模型](../../prototype/hooded-companion.js)，移除旧 SVG 绘制与旧 3D 脚本引用。兜帽由后脑到翻边再到内衬连续放样，脸胚单独塑造眼窝、鼻尖、腮红，默认款配渐染钟形雨衣、拉环与圆头鞋。
- 4 色 × 4 帽 × 3 表情 × 4 雨衣 × 3 鞋 × 4 随身物。长卷和尾页使用同一模型的透明立绘。Chrome 本地检查了各选项、随机按钮、视角、立绘同步，未穷举全部组合。
- 本地版本：[工坊预览](../../prototype/assets/companion/workshop_a_v1.png) · [模型实拍](../../prototype/assets/companion/hooded_a_preview_v1.png) · [GLB](../../prototype/assets/companion/hooded_a_v1.glb) · [Blender](../../prototype/assets/companion/hooded_a_v1.blend)。Blender 5.1 导入验证通过，25 个网格，高约 12.4 cm。二进制不入库。
- 导出下一版本：安装 NumPy、Playwright 与本机 Chrome 后，在仓库根目录执行 `python scripts/export_hooded_companion.py prototype/assets/companion/hooded_a_v2.glb`，必须指定新文件。导出仅含默认款的分组、顶点色与 PBR 清漆。网页用着色器模拟棚灯和透光，Blender 仍需独立布光。下一轮重点评审帽沿透亮度、眼睛折射与袖口接触阴影。
