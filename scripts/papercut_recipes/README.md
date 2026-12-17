# 实拍 → 纸雕：配方目录（papercut_recipes）

配合 [`../photo_to_papercut.py`](../photo_to_papercut.py) 使用。Owner 于 2026-12-17 指示深圳**不再用 AI 生图**，改为「找可免费使用的实拍原图，在本机加工」。本目录每个 JSON 是一张素材的完整配方：来源照片、授权、裁切区、轮廓控制点、风格化参数。换图源时只改 `source` 与控制点重跑即可。

```bash
# 生成 + 输出叠加轮廓线的校验图
python scripts/photo_to_papercut.py scripts/papercut_recipes/<recipe>.json --out prototype/assets/cities/<city>/<file>.png --check .work/check.jpg
```

## 配方清单与图源授权

> ⚠️ **授权须知**：下表两张实拍图均为 **CC BY-SA 4.0**（署名—相同方式共享）。由此派生的 PNG 是「改编材料」，**必须署名、并以 CC BY-SA 4.0 分发**；把它们放进整幅长卷属于「汇编」，不要求整幅作品同授权，但 PNG 文件本身受此约束。参赛前请 Owner 确认赛事是否接受，或替换为 CC0 / 自拍图源后重跑同一配方。Commons 上春笋的 CC0 图仅有夜景糊图（Tellowo，1280px），不可用于主体。

| 配方 | 产物 | 来源（Wikimedia Commons） | 作者 | 授权 | 本地原图 |
| --- | --- | --- | --- | --- | --- |
| `shenzhen_hero_v4.json` | `shenzhen/l4_hero_v4.png`（春笋，主体） | [File:China Resources Headquarters 2019.jpg](https://commons.wikimedia.org/wiki/File:China_Resources_Headquarters_2019.jpg)（5010×3444，2019-07-04，隔深圳湾长焦） | Nord794ub | CC BY-SA 4.0 | `prototype/assets/_raw/photo/shenzhen_chunshun_commons_Nord794ub_CC-BY-SA-4.0.jpg` |
| `shenzhen_plaza_v5.json` | `shenzhen/l2_mid_left_v5.png`（深圳湾文化广场白色巨石） | [File:深圳湾文化广场.jpg](https://commons.wikimedia.org/wiki/File:%E6%B7%B1%E5%9C%B3%E6%B9%BE%E6%96%87%E5%8C%96%E5%B9%BF%E5%9C%BA.jpg)（4032×3024，夜景） | NAN LIU | CC BY-SA 4.0 | `prototype/assets/_raw/photo/shenzhen_bay_culture_plaza_commons_NAN_LIU_CC-BY-SA-4.0.jpg` |

## 配方字段

**通用**：`source` 原图路径；`crop` `[x0,y0,x1,y1]`（原图坐标）；`mode`：`outline`（白天、背景为天空的竖向建筑）或 `bright`（夜景、被灯打亮的浅色建筑）；`quantize.k` 色阶数；`paper_light` 左亮右暗幅度；`grain` 纸纹强度；`out_height` / `out_width` 目标边长；`pad` 留白。

**`mode: outline`**：`tip` 塔尖点；`rows` 参与吸附的行范围；`left` / `right` 先验控制点 `[[x,y],…]`；`snap_window` 吸附半窗；`edge_blur` 亮度图模糊；`max_dev` 命中与先验的最大偏差（超过视为邻楼/暗云剔除）；`smooth_window` / `smooth_window_top` 下段 / 塔尖段平滑窗；`extend_px` 底部直线延伸高度、`extend_band_px` 用于延伸的立面带高度。

**`mode: bright`**：`bright.threshold` 亮部阈值；`roi` 建筑所在多边形；`bottom` 建筑底边（二次贝塞尔 3 点）；`known_bottom` 「真实建筑面积」的下界（树线，二次贝塞尔）；`known_threshold`；`exclude` 不取色的矩形 / 圆（灯杆、眩光）；`fill_sigma`；`lift.{gain,lift,chroma}` 明度提升为纸白的参数。

## 改动记录须注明（CC BY-SA 4.0 要求「标明是否做过修改」）

两张成品均由原图**裁切、抠出建筑轮廓、色阶量化、提亮、加纸纹**而来，去除了天空、邻楼、树、灯杆与车辆；文化广场巨石被树遮挡的下半部按壳体自身颜色补全，并非建筑真实立面的逐像素还原。
