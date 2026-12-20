#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""检查长卷的逐屏主题色。输入是按滚动顺序排好的 JSON 数组：

[
  {"id": "beijing", "top": "#F3DDD3", "mid": "#FAF0E9", "bottom": "#F5E7DD",
   "accent": "#A8382B", "surface": "light"},
  {"id": "tr_warm-ember", "top": "#0D0A09", "mid": "#18110E", "bottom": "#090707",
   "accent": "#E5BF78", "surface": "dark", "break": true}
]

break: true 的屏不参与「相邻色相差」检查（转折页、章节页）。

查五件事：
  1 文字对比度   正文 ink / 次级 muted 压在 mid 上 >= 4.5:1，强调色 >= 3:1
  2 明暗标记     mid 的相对亮度 < 0.28 必须标 dark
  3 相邻色相差   同组相邻两屏强调色的色相角差 >= --min-hue-gap（默认 25°）
  4 纵向渐变     top / mid / bottom 必须同色相（差 <= 30°），且 mid 最亮
  5 强调色饱和度 (max-min)/255 > 0.75 的霓虹色、纯黑纯白底

用法：
  python scripts/check_theme.py references/data/themes.zhexing2026.json
  可选：--min-hue-gap 25  --body 4.5  --large 3.0  --ink-light "#1F1C18,#7D7466"
        --ink-dark "rgba(247,241,227,0.92),rgba(247,241,227,0.58)"
只依赖 Python 标准库。
"""
import argparse
import colorsys
import json
import re
import sys


def rgb(color):
    """'#F7F1E3' / 'rgb(1,2,3)' / 'rgba(1,2,3,0.5)' -> (r, g, b, a)，分量 0–1。"""
    s = str(color or "").strip()
    m = re.match(r"^#([0-9a-fA-F]{3,8})$", s)
    if m:
        h = m.group(1)
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        vals = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
        a = int(h[6:8], 16) / 255.0 if len(h) >= 8 else 1.0
        return vals[0], vals[1], vals[2], a
    m = re.match(r"^rgba?\(([^)]+)\)$", s)
    if m:
        parts = [float(p) for p in m.group(1).split(",")]
        return parts[0] / 255.0, parts[1] / 255.0, parts[2] / 255.0, (parts[3] if len(parts) > 3 else 1.0)
    raise ValueError("看不懂的颜色: %r" % color)


def over(fg, bg):
    """带透明度的前景压在底色上的实际颜色。"""
    return tuple(fg[i] * fg[3] + bg[i] * (1 - fg[3]) for i in range(3))


def lum(c):
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2])


def contrast(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def hsl(c):
    h, l, s = colorsys.rgb_to_hls(*c[:3])
    return h * 360.0, s, l, (max(c[:3]) - min(c[:3]))


def main():
    ap = argparse.ArgumentParser(description="检查逐屏主题色")
    ap.add_argument("themes", help="JSON：按滚动顺序的屏数组，或 {\"screens\": [...]}")
    ap.add_argument("--min-hue-gap", type=float, default=25.0)
    ap.add_argument("--body", type=float, default=4.5)
    ap.add_argument("--large", type=float, default=3.0)
    ap.add_argument("--dark-lum", type=float, default=0.28)
    ap.add_argument("--ink-light", default="#1F1C18,#7D7466", help="亮底上的正文色,次级色")
    ap.add_argument("--ink-dark", default="rgba(247,241,227,0.92),rgba(247,241,227,0.58)")
    a = ap.parse_args()

    data = json.load(open(a.themes, encoding="utf-8"))
    screens = data.get("screens") if isinstance(data, dict) else data
    # 逗号分隔，但 rgba(...) 里的逗号不算
    light = re.split(r",(?![^()]*\))", a.ink_light)
    dark = re.split(r",(?![^()]*\))", a.ink_dark)
    ink = {"light": [rgb(c) for c in light], "dark": [rgb(c) for c in dark]}
    fail, muted_low, prev = [], [], None
    print("%-16s %-5s %-6s %-11s %-11s %-7s %s" % ("id", "面", "L(mid)", "正文", "次级", "强调色", "强调色 H/S/L"))
    for s in screens:
        top, mid, bot = rgb(s["top"]), rgb(s["mid"]), rgb(s["bottom"])
        acc = rgb(s.get("accent", "#808080"))
        mid3 = mid[:3]
        dark = lum(mid3) < a.dark_lum
        flagged = s.get("surface") == "dark"
        c_body = contrast(over(ink[s.get("surface", "light")][0], mid3), mid3)
        c_muted = contrast(over(ink[s.get("surface", "light")][1], mid3), mid3)
        c_acc = contrast(acc[:3], mid3)
        h, sat, lig, chroma = hsl(acc)
        print("%-16s %-5s %.2f   %.2f%s      %.2f%s      %.2f%s   %3.0f° %.2f %.2f" % (
            s["id"], "暗" if dark else "亮", lum(mid3),
            c_body, "" if c_body >= a.body else "↓", c_muted, "" if c_muted >= a.body else "↓",
            c_acc, "" if c_acc >= a.large else "↓", h, sat, lig))
        if dark != flagged:
            fail.append("%s：mid 亮度 %.2f 应标 %s，现在标的是 %s" % (s["id"], lum(mid3), "dark" if dark else "light", s.get("surface")))
        if c_body < a.body:
            fail.append("%s：正文对比度 %.2f < %.1f" % (s["id"], c_body, a.body))
        if c_muted < a.body:
            muted_low.append("%s %.2f" % (s["id"], c_muted))
        if c_acc < a.large:
            fail.append("%s：强调色对比度 %.2f < %.1f" % (s["id"], c_acc, a.large))
        if chroma > 0.75:
            fail.append("%s：强调色饱和度过高（chroma %.2f）" % (s["id"], chroma))
        midhex = "#%02X%02X%02X" % tuple(int(round(v * 255)) for v in mid3)
        if midhex in ("#000000", "#FFFFFF"):
            fail.append("%s：底色是纯黑或纯白" % s["id"])
        hues = [hsl(c)[0] for c in (top, bot) if hsl(c)[3] >= 0.04]
        own = hsl(mid)[0] if hsl(mid)[3] >= 0.04 else None
        if own is not None and hues and max(min(abs(x - own), 360 - abs(x - own)) for x in hues) > 30:
            fail.append("%s：纵向渐变跨了色相" % s["id"])
        if lum(mid3) < lum(top[:3]) - 0.005 or lum(mid3) < lum(bot[:3]) - 0.005:
            fail.append("%s：mid 不是最亮的一档" % s["id"])
        # 相邻色相差
        if prev and not s.get("break") and prev[1] is not None and chroma >= 0.06:
            gap = abs(h - prev[1])
            gap = min(gap, 360 - gap)
            if gap < a.min_hue_gap:
                fail.append("%s → %s：强调色色相只差 %.0f°（要求 >= %.0f°）" % (prev[0], s["id"], gap, a.min_hue_gap))
        prev = (s["id"], h if chroma >= 0.06 else None)
        if s.get("break"):
            prev = None

    if muted_low:
        print("\n次级灰字没到 %.1f:1 的屏（%d 屏）：%s" % (a.body, len(muted_low), "  ".join(muted_low)))
    if fail:
        print("\n未通过：\n  - " + "\n  - ".join(fail))
        sys.exit(1)
    print("\n通过")


if __name__ == "__main__":
    main()
