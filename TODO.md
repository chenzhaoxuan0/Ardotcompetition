# TODO

- [x] ① **owner** 确定赛道与参赛样本 → **已锁定：营销设计赛道 · MKT-2 年度旅行报告**（ID `748329585824890`），完整决策与核心设计方案见 [docs/direction-decision.md](docs/direction-decision.md)
- [x] ② **MCP 连通性** → 本地 Ardot 桌面客户端（v2.35.8）与本地 MCP（`http://127.0.0.1:50501/api/v1/mcp`）已安装并全链路验证通过（见 [docs/local-mcp-test.md](docs/local-mcp-test.md)）；后续画布批量编辑主力走本地 MCP，Orca 浏览器用于查看规则/报名表与复制样本到自己文件
- [x] ②.5 **总体计划落盘** → 五阶段路线图与 Phase 1 深度研究任务包（R1–R4）已写入 [PLAN.md](PLAN.md)
- [x] ③ **Phase 1 · 深度研究** → 城市地标档案（`city-landmarks.json` / `cities-landmarks.md`）、品类标杆（`genre-benchmarks.md`）、视觉动效参数（`visual-motion-references.md`）、陪伴纸偶系统（`mascot-avatar-research.md`）均已完成；仅 `R1` 原稿纯文字回读待客户端打开样本后补核
- [x] ④ **Phase 2 · 第一阶段设计定稿与可交互原型（Antigravity 已交付，待 owner 验收拍板）**：
  - 总体设计定稿：[docs/design-spec-v1.md](docs/design-spec-v1.md)（新品牌「折行 2026」+ 15 城自洽账本 + 五幕连续长卷 + Ardot 5 页架构）
  - 城市剪纸设计原则：[docs/city-design-principles.md](docs/city-design-principles.md)
  - 连续长卷与微观动效规范：[docs/motion-spec-v1.md](docs/motion-spec-v1.md)（已整合手绘 `移动轨迹1，线性向下的变速曲线.png`）
  - 纸雕素材生产 SOP 与自动抠图脚本：[docs/asset-production-guide.md](docs/asset-production-guide.md) + [scripts/cutout_pipeline.py](scripts/cutout_pipeline.py)（已完成杭州 5/5、北京 3/5、重庆 4/6 共 12 张透明 PNG 样板并接入原型，其余 Agent 可按台账直接接力生产）
  - 可交互原型验证页：[prototype/index.html](prototype/index.html)（含 2,304 组合纸偶工坊 + 北京/重庆/杭州 3 城真实纸雕动效 + Ardot 三态分镜一键定格）
- [ ] ⑤ **Phase 3 · Owner 原型拍板 & Ardot 标杆建稿（3 城样板 + 纸偶组件库 + 三态分镜板）**：在 Ardot 桌面客户端通过本地 MCP 落盘 Page 1–5 标杆框架，并补完 `R1` 原稿纯文字回读映射
- [ ] ⑥ **夜间/空闲算力批量内卷（Manager 统筹 ZCode / MCode）**：按定型原则批量复制全国主要城市地标与连续长卷内容，并完成 Ardot 完整图层化落地
- [ ] ⑦ **加分项冲刺**：产出 BONUS ①（`design.md` / 设计 Skill）与 BONUS ②（动效演示录屏 + 前后对比发小红书/视频号/抖音）
- [ ] ⑧ **报名表单提交**：https://doc.weixin.qq.com/forms/AJEAIQdfAAoAJsAbgY0AAgCNkcvrjSLSf （截止 **2026-12-20 23:59**，建议 20:00 前完成）
