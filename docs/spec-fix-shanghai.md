# 任务：修 P0-2 上海长卷 l4/l5 竖向割裂（代码侧微调，不动素材）

来源：docs/reviews/asset-ledger-audit.md 的 P0-2（该报告在 tripodfish worktree；本项目主检出可能没有该文件，描述见下方）。

## 问题
上海段（prototype/longscroll.html + prototype/index.html）l4 东方明珠基座与 l5 前景之间约 80–100px 竖向割裂，城市群似悬空。v3 构图返工只调整了 l4/l1/l2，l5 未动，问题仍在。

## 现状（已核实）
prototype/longscroll.html 第 166–168 行（v3 返工段）：
  .city-scene[data-city="shanghai"] .layer-l4 { left: 45px; top: 154px; width: 300px; height: 336px; }  → 底边 490
  .city-scene[data-city="shanghai"] .layer-l1 { left: 0; top: 206px; width: 390px; height: 330px; }
  .city-scene[data-city="shanghai"] .layer-l2 { left: -70px; top: 372px; width: 300px; height: 143px; }
l5 前景用默认层位（查文件里 l5 的默认规则确认当前 top/height）。

## 任务
1. 确认 shanghai 段 l5 当前的 top/height（默认规则或专属规则）
2. **把 l5 上移约 80–100px**，使其上沿压住 l4 基座衔接江波、消除竖向割裂；中景组（l2/l3）随之下移补空档（保持「前景压主体底部 10%–18%」的 v3 口径不破）
3. **两处原型同步修改**：prototype/longscroll.html 与 prototype/index.html 的 shanghai 段层位 CSS（v3 返工段之后的规则，需确保后写规则生效）
4. 用无头 Chrome 390×844 截 `?city=shanghai&p=0.48`（停留态）与 `p=0.15`（入场态）验证：割裂消除、主体底边被前景压住 10%–18%、其余 14 城与 Mode B/C/D 无回归
5. 截图存 prototype/assets/qa/ 并在 docs/decisions/ 新增一条简短决策记录（问题→改法→验证图路径）

## 硬红线
- **只改代码层位 CSS，绝不改动或覆盖任何 PNG 素材**
- 不改城市顺序、不改其他城的层位
- 改完回归验证必须做（14 城 + Mode B/C/D 逐态检查）
- 完成后汇报：改了什么数值、验证截图路径、是否有回归


---

## ZCode 核实反馈（2026-12-17，仅追加，未改动上文）

在执行本任务书前做了停留态实测（无头 Chrome 390×844，`index.html?view=shanghai&guides=0`，p=0.48），**P0-2 的「l4 基座与 l5 之间约 80–100px 竖向割裂」在当前主检出（已含 v3 + v4）上不复现**：

- 东方明珠（l4）内容底边 y≈475，三根斜撑连续延伸到此；外滩石栏（l5）栏顶 y≈451、实墙 y≈468。斜撑没入石栏，二者之间没有空隙。斜撑之间看到的浅蓝色是三脚支撑本身的镂空，不是「基座悬空」。放大图（带屏幕 y 网格）：`.work/v4/z_sh_base.png`。
- 若按「上移 80–100px」执行，石栏顶会到 y≈355，横切下球体（y≈365–420），压住主体约 140px（≈42%），与任务书自身要求的「前景压主体底部 10%–18%」冲突。
- 另：上海右侧已按 Owner 2026-12-17 指示加入武康大楼（`shanghai/l3_mid_right_v3.png`，`.layer-l3 { left: 170px; top: 337px; … }`，底边 y≈474 藏在石栏之后）；如再移动 l5，需一并复核它的底边是否仍被遮住。

**建议**：先与 Owner 确认其看到的具体画面（哪台设备 / 哪个滚动位置 / 是否长卷原型），再决定是否关闭本任务书。完整记录见 `docs/decisions/2026-12-17-owner-four-city-v4-revision.md` §6。
