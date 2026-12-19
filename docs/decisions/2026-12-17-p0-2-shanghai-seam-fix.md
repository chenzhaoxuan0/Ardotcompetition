# 决策记录：上海长卷 P0-2 l4/l5 竖向割裂层位微调（2026-12-17）

> 来源：`docs/spec-fix-shanghai.md`（素材台账审计 P0-2 `docs/reviews/asset-ledger-audit.md`，该报告在 tripodfish worktree）
> 范围：仅修改 `prototype/longscroll.html` 与 `prototype/index.html` 上海段层位 CSS；**未写入、未覆盖任何 PNG 素材**；未改城市顺序与其他 14 城层位。
> 关联：v3 口径见 [2026-12-16-owner-seven-city-v3-composition.md](2026-12-16-owner-seven-city-v3-composition.md)；v4 §6 对「上移 80–100px」的复核见 [2026-12-17-owner-four-city-v4-revision.md](2026-12-17-owner-four-city-v4-revision.md)

## 1. 问题复测（主检出 3bde200，无头 Chrome 390×844）

| 状态 | l4 东方明珠可见底边 | l5 外滩石栏顶（不透明线） | 结果（改前） |
| --- | --- | --- | --- |
| 停留态 `longscroll.html?city=shanghai&p=0.48` | y≈474.6 | y≈451.5 | 仅压住 25.4px（7.6%），**低于 v3 口径 10%–18%**；index.html 同值 |
| 入场态 `longscroll.html?city=shanghai&p=0.15` | y≈590.7 | y≈615.9 | 基座底边与石栏顶之间露出 **~25px 纸色竖缝**，城市群似悬空 |

- 审计写的「约 80–100px 竖向割裂」量级偏大：当前素材在 `cover` 下石栏可见顶在盒顶下方仅 `104/322×盒高`≈45px（不是 100px），活动差距实为停留态 25px 重叠不足 + 入场态 ~25px 竖缝。
- **为何不按 80–100px 上移**：v4 §6 已核实会把石栏顶推到 y≈355 横切下球体（y≈365–420），压住主体 ~42%，违反 10%–18% 口径；本次实测 `chenzhaoxuan0/rudderfish` 的 `163287a` 也印证了这一点（见 §4）。
- **中景方向修正**：任务书写的「l2/l3 随之下移补空档」与 v4 画面不符。石栏上移后若再把中景下移，外滩横带与武康大楼会被石栏吞没（rudderfish 分支即如此）。本实现改为让 l2/l3 **随前景同步上移**，保持 v4 刚拍板的构图。

## 2. 改法（两页原型同段同步，追加在 v4 段之后，后写规则生效）

```css
.city-scene[data-city="shanghai"] .layer-l5 { top: 382px; height: 170px; }
.city-scene[data-city="shanghai"] .layer-l5 .pc-fg { object-position: left bottom; }
.city-scene[data-city="shanghai"] .layer-l2 { left: -70px; top: 345px; width: 300px; height: 143px; }
.city-scene[data-city="shanghai"] .layer-l3 { left: 170px; top: 312px; width: 225px; height: 150px; z-index: 21; }
```

| 层 | 改前（v4） | 改后 | 依据 |
| --- | --- | --- | --- |
| l5 前景 | `top 422 / height 140`，`object-position: 50% 100%` | `top 382 / height 170`，`object-position: left bottom` | 盒高 140→170 使 `cover` 等比放大 1.21×，**石栏顶**在停留态由 y≈451.5 升至 y≈421.2，压住主体底部 53.4px（**15.9%**，落在 10%–18%）；盒底 382+170=552（停留态 536.3），仍在文案区（y≥560）之上，底部渐隐仍 40px。`left bottom` 让三盏灯柱横移为 x≈30 与 x≈240，避开东方明珠下球体（x≈171–219），避免「灯柱穿球」 |
| l2 外滩横带 | `top 372` | `top 345`（上移 27px） | 随石栏同步上移；停留态 l2 顶边 y≈334.5（基线 361.5，上移 27px），露在栏顶之上的建筑高度与改前相当（约 45px）；可见底边 y≈449.2 仍藏在实墙线（442.3）之后 6.9px |
| l3 武康大楼 | `top 337` | `top 312`（上移 25px） | 同上；停留态屋顶 y≈301.2，底边 y≈449.3 藏在实墙线之后 7.0px（未从栏杆镂空处露出） |

跨相位复核（`longscroll.html?city=shanghai&p=*`，p=0.30–0.65）：前景压住主体 52.5–56.4px（**15.6%–16.8%**），全程落在 10%–18% 内；p=0.18 为 11.1%。l2/l3 底边相对石栏实墙线（l5 图像第 144 行）的余量在 p=0.30–0.65 为 +1.6～+12.9px（藏在实墙之后）；p=0.25 为 −2.1/−0.9px，处于栏板下缘 80% 不透明带内，与基线同量级。

## 3. 验证（无头 Chrome 390×844，全部 console 报错 0）

| 项 | 结果 | 证据 |
| --- | --- | --- |
| 上海停留态 p=0.48（longscroll） | 重叠 53.4px = 15.9%（改前 25.4px = 7.6%）；石栏、灯柱与基座衔接无竖缝 | `prototype/assets/qa/p0-2_shanghai_longscroll_p048.png` |
| 上海停留态（index.html `?view=shanghai&guides=0`） | 重叠 53.4px = 15.9%，与长卷一致 | `prototype/assets/qa/p0-2_shanghai_index_p048.png` |
| 上海入场态 p=0.15（longscroll） | l4 底边 588.4 vs 石栏顶 585.6 → 压住 2.8px，纸色竖缝消除 | `prototype/assets/qa/p0-2_shanghai_longscroll_p015.png` |
| 改前 / 改后对照 | 四格对照拼图（p=0.48 / p=0.15 各一列） | `prototype/assets/qa/p0-2_shanghai_before_after.png` |
| 其余 14 城回归 | 15 城 l1–l6 计算样式逐城比对：仅上海 l2/l3/l5 与基线不同，其余 14 城逐字段完全一致；15 城停留态截图零报错 | `prototype/assets/qa/p0-2_regress_14cities_p048_sheet.png` |
| Mode B/C/D 回归 | 长卷与 index 各 3 态共 6 张零报错；Mode C 上海沿用同一层位且量测一致（l4 底 476.9 / l5 顶 366.3） | `prototype/assets/qa/p0-2_regress_mode_b_longscroll.png`、`p0-2_regress_mode_c_shanghai_longscroll.png`、`p0-2_regress_mode_d_longscroll.png`、`p0-2_regress_mode_b_index.png`、`p0-2_regress_mode_c_shanghai_index.png`、`p0-2_regress_mode_d_index.png` |

说明：入场态 p=0.15 时 l2/l3 按既有入场时序先于前景到位，其底边仍短暂高于石栏（其他城市同相位同样如此，v4 决策书 §5 已记录「入场/退场的层间分离表现与其他城市一致」），本次未改任何动效参数，不属于本次层位修改引入的回归。

## 4. 对 rudderfish 分支 `163287a` 的核对

- `chenzhaoxuan0/rudderfish` 的 `163287a` 含上海层位修复（`zx-tokens.css`：l5 `top 338 / height 224` 上移 84px、l2 `top 320` 下移、l3 `top 228` 下移、l5 遮罩覆盖），但该分支基于 v3 之前的旧素材与旧盒位（`l1_far_v2`、`l3_mid_right_v2`、l4 234×278），**未并入主检出**，与主检出 v4（武康大楼 l3、l4 300×336）不是同一套坐标。
- 用该分支文件临时副本实测（挂载主检出素材，390×844）：停留态 l4 底 446.0 / 石栏顶 394.6 → 压住 51.4px = **18.5%**（略超 18%），且放大的灯柱正好挡在东方明珠下球体正中；外滩横带几乎被石栏吞没。
- 结论：**未覆盖本任务目标**，不重复其数值；主检出按 §2 的 v4 坐标重新标定。

## 5. 回滚

删除 `prototype/longscroll.html` 与 `prototype/index.html` 中「上海 P0-2 层位修复」整段即可回到 v4 层位（无素材路径变动，无需回退 `cities-data.js`）。
