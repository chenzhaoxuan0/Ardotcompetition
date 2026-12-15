# 任务：按《素材生产指南》批量生产城市纸雕素材（MCode 新窗口 00:00–05:00）

先读：docs/asset-production-guide.md（SOP 权威，逐字遵守：Prompt DNA 两段锁死模板、选色表、限流规则）、docs/city-design-principles.md、docs/research/city-landmarks.json（数据唯一源）。参考图库 docs/assets/references/ 可作造型准确性交叉核对（有 ⚠ 的以 atlas 描述为准）。

## 生产范围（按优先级，量力而行随时落盘）
1. **P0 四张（提示词已备好，§4 直接复制）**：beijing/l2_mid_left（故宫角楼）、beijing/l3_mid_right（天安门纯建筑）、chongqing/l2_mid_left（李子坝轻轨穿楼）、chongqing/l3_mid_right（朝天门来福士）
2. **P1 七城逐城推进**（shanghai → chengdu → xian → guangzhou → nanjing → changsha → shenzhen，每城 5 层）：按 §3 台账的选色表（Chroma 列）与各层构图铁律，套 Prompt DNA 模板自拟提示词生图
3. 时间/额度不足时优先保证 P0 + 已开工城市的完整度（半城素材不如一城满配）

## 生产流程（每张）
查 §3 台账取色 → 拼 Prompt DNA 生图（生图工具用你环境可用的图像生成能力，若 mcode 环境无图像生成工具，用 mmx CLI（MiniMax 同账号）的 image generate，--prompt 传入拼装提示词；都不行立即停下汇报）→ python scripts/cutout_pipeline.py 抠图 → --qa 或宣纸底目检零毛边 → 落盘 prototype/assets/cities/<city>/<layer>.png → 更新本指南 §3.1 台账状态

## 限流铁律（指南 §6）
- 每批最多并行 2–3 张，禁止 8+ 并发（503/429 风险）
- 轻微 3/4 角度务实验收：底边完整+材质一致+轮廓冲击力即可通过，别为 0° 反复重试烧额度
- 遇 HTTP 429/503：暂停该批次，等 3–5 分钟再试，连续 3 次失败就落盘已完成部分并汇报

## 边界
- 哈尔滨特别提醒（§3）：圣·索菲亚 l4_hero 用 magenta（绿铜顶），其余层用 green
- 严禁看原稿（docs/assets/samples/）；不动 Ardot 画布（素材先落 prototype/assets/，画布置入等 owner/后续 SOP）；不动 PLAN.md
- 每完成 1 城在汇报里更新一次进度
完成后汇报：完成城市/图层清单、失败与重试记录、剩余额度估计。
