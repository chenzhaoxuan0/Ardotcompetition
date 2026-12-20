#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""核对年度报告的账本。输入 JSON：

{
  "totals": {"days": 48, "nights": 36, "visits": 18, "km": 23860, "steps": 684200},
  "cities": [
    {"id": "beijing", "name": "北京", "visits": 2, "days": 5, "nights": 4},
    {"id": "wuhan", "name": "武汉", "visits": 1, "days": 2, "nights": 1}
  ],
  "shares": {"高铁": 46, "飞机": 31, "市内": 23}
}

规则：
  分城相加必须等于总账（天数 / 晚数 / 次数；里程、步数给了分城数才验，没给就明说「验不了」）
  每城晚数 <= 天数；总晚数 <= 总天数；次数 >= 1；每次 0.5–30 天
  shares 相加 = 100（给了才验）

另有一个换算器，写文案时别凭感觉写「相当于」：
  python scripts/check_ledger.py convert --steps 684200 --stride 0.7 --lap-km 35.3
  -> 按步幅 0.7m 折成公里，再除以一圈 35.3km（南京明城墙），得出 13.6 圈，文案写「13 圈」
只依赖 Python 标准库。
"""
import argparse
import json
import sys

KEYS = (("days", "天"), ("nights", "晚"), ("visits", "次"), ("km", "km"), ("steps", "步"))


def check(path):
    d = json.load(open(path, encoding="utf-8"))
    totals, cities = d.get("totals", {}), d.get("cities", [])
    fail = []
    print("%-8s %-6s %6s %6s %6s %10s %10s" % ("id", "城", "次", "天", "晚", "km", "步"))
    for c in cities:
        print("%-8s %-6s %6s %6s %6s %10s %10s" % (
            c.get("id", ""), c.get("name", ""), c.get("visits", "-"), c.get("days", "-"), c.get("nights", "-"),
            c.get("km", "-"), c.get("steps", "-")))
        if c.get("nights", 0) > c.get("days", 0):
            fail.append("%s：晚数 %s > 天数 %s" % (c["id"], c.get("nights"), c.get("days")))
        if c.get("visits", 1) < 1:
            fail.append("%s：到访次数 < 1" % c["id"])
        per = c.get("days", 0) / c["visits"] if c.get("visits") else 0
        if per and not (0.5 <= per <= 30):
            fail.append("%s：每次 %.1f 天，不像真的出行" % (c["id"], per))
    print()
    unverified = []
    for key, unit in KEYS:
        total = totals.get(key)
        if total is None:
            continue
        vals = [c.get(key) for c in cities]
        if any(v is None for v in vals):
            unverified.append("%s（总账 %s，%d/%d 城有分项，加不出来）" % (unit, total, sum(v is not None for v in vals), len(vals)))
            continue
        s = sum(vals)
        ok = abs(s - total) < 0.05
        print("%-4s 分城相加 %10.10g  总账 %10.10g  %s" % (unit, s, total, "对上" if ok else "对不上"))
        if not ok:
            fail.append("%s：分城相加 %.10g ≠ 总账 %.10g" % (unit, s, total))
    if unverified:
        print("验不了：" + "；".join(unverified))
    if totals.get("nights", 0) > totals.get("days", 0):
        fail.append("总晚数 %s > 总天数 %s" % (totals.get("nights"), totals.get("days")))
    shares = d.get("shares")
    if shares:
        s = sum(shares.values())
        print("出行方式占比相加 %.1f%%  %s" % (s, "对上" if abs(s - 100) < 0.01 else "对不上"))
        if abs(s - 100) >= 0.01:
            fail.append("占比相加 %.1f ≠ 100" % s)
    if unverified:
        print("\n提醒：上面「验不了」的数，文案里要么别写，要么标明是估算。")
    if fail:
        print("\n未通过：\n  - " + "\n  - ".join(fail))
        sys.exit(1)
    print("\n通过")


def convert(a):
    if a.steps:
        km = a.steps * a.stride / 1000.0
        print("%s 步 × 步幅 %.2fm = %.1f km" % (format(a.steps, ","), a.stride, km))
        if a.lap_km:
            print("÷ 一圈 %.1f km = %.1f 圈（文案向下取整写 %d 圈，别四舍五入往上抬）" % (a.lap_km, km / a.lap_km, int(km // a.lap_km)))
        if a.days:
            print("平摊到 %d 个在路上的日子：每天 %.0f 步" % (a.days, a.steps / float(a.days)))
    if a.km and a.equator:
        print("%s km ÷ 赤道 %.0f km = %.2f 圈" % (format(a.km, ","), a.equator, a.km / a.equator))


def main():
    ap = argparse.ArgumentParser(description="核对年度报告账本 / 换算身体感单位")
    sub = ap.add_subparsers(dest="cmd")
    c = sub.add_parser("check", help="核对账本")
    c.add_argument("ledger")
    v = sub.add_parser("convert", help="步数 / 里程换算")
    v.add_argument("--steps", type=int, default=0)
    v.add_argument("--stride", type=float, default=0.7, help="步幅（米）")
    v.add_argument("--lap-km", type=float, default=0, help="参照物一圈多少公里")
    v.add_argument("--days", type=int, default=0)
    v.add_argument("--km", type=float, default=0)
    v.add_argument("--equator", type=float, default=40075.0)
    a = ap.parse_args()
    if a.cmd == "convert":
        convert(a)
    elif a.cmd == "check":
        check(a.ledger)
    else:
        ap.print_help()


if __name__ == "__main__":
    main()
