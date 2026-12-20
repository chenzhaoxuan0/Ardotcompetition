#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""扫文案里的 AI 味。给文件路径（txt / md / html / js / json）或 --text。

硬伤（有就退出码 1）：
  营销黑名单词   赋能 闭环 抓手 打造 全方位 一站式 奔赴山海 不负韶华 …
  裸排名         全国第一 / 唯一 / 超越 99% 用户 / 打败了全国
  叠加标点       ！！ ？？ ！？
  emoji          彩色 emoji 码位（✅ ❄ 🎲 这类算，★ ✓ ✦ 这类印刷符号不算）
  等宽眉标       01 — 2025 ANNUAL REPORT / // 04 — DESTINATION OVERVIEW

提醒（只计数，不影响退出码）：
  技术词上屏     AI / 算法 / 大数据 / 生成（加 --screen 变硬伤）
  写作腔         值得注意的是 / 综上所述 / 不是…而是 / 首先-其次-最后 / 见证 / 开启…之旅
  破折号密度     「——」每千字超过 --dash-per-kilo（默认 4）
  判断密度       「应该」比「我把 / 我删 / 我没」多，说明通篇是常识不是判断

用法：
  python scripts/check_copy.py copy.md
  python scripts/check_copy.py index.html cities-data.js --screen --allow "AI 味,去 AI"
  python scripts/check_copy.py --text "超越了全国 99% 的用户！！" 
  --allow 给「引用作反面例子」的词放行（逗号分隔）；--quiet 只列出问题的行。
只依赖 Python 标准库。
"""
import argparse
import html
import json
import os
import re
import sys

BANNED = [
    "赋能", "闭环", "抓手", "打造", "全方位", "一站式", "无缝", "焕新", "未来已来", "重新定义",
    "解锁", "颠覆", "极致", "助力", "降维打击", "行业领先", "质感拉满", "治愈系", "小确幸",
    "高端大气", "科技感", "元气满满", "未来可期", "一路生花", "沉浸式",
    "奔赴山海", "不负韶华", "不负遇见", "不负时光", "遇见更好的自己", "未来可期",
    "每一次出发都是", "每一段旅程都是", "每一段路都是", "每一程都是", "对生活的热爱",
]
RANKING = [
    r"全国(第一|唯一|首位|冠军)", r"(?<![A-Za-z])No\.?\s*1(?!\d)", r"(?<![A-Za-z])Top\s*1(?!\d)",
    r"(超越|超过|打败)了?(全国)?\s*\d+(\.\d+)?\s*%\s*(的)?\s*(用户|人|网友)", r"打败了全国", r"全国排名", r"超过了?全国",
]
PUNCT = [r"！！", r"!!", r"？？", r"！？", r"？！"]
EYEBROW = [r"^\s*\d{1,2}\s*[—–\-]\s*[A-Z][A-Z0-9 &/\-]{3,}\s*$", r"//\s*\d{1,2}\s*[—–\-]\s*[A-Z]"]
SCREEN = [r"(?<![A-Za-z])AI(?![A-Za-z])", r"AIGC", r"人工智能", r"算法", r"大数据", r"大模型", r"生成式", r"智能生成"]
TONE = [
    ("值得注意的是", r"值得注意的是"), ("综上所述", r"综上所述|总而言之"), ("不是…而是", r"不是[^。\n]{1,14}而是"),
    ("首先/其次/最后", r"首先|其次"), ("让我们", r"让我们|让我们一起"), ("开启…之旅/新篇章", r"开启[^。\n]{0,8}(之旅|新篇章|新纪元)"),
    ("见证/承载/诠释", r"见证|承载着|诠释着|致敬"), ("引领/树立/标杆", r"引领|树立了?|标杆"), ("画卷/篇章/谱写", r"画卷|谱写|奏响|唱响"),
    ("不仅是…更是", r"不仅(是)?[^。\n]{1,14}(更是|而且是)"), ("打造/掀起", r"掀起"),
]
EMOJI_BMP = {0x2705, 0x2708, 0x2709, 0x2744, 0x274C, 0x2753, 0x2754, 0x2755, 0x2757, 0x2764,
             0x2795, 0x2796, 0x2797, 0x27A1, 0x27B0, 0x2763, 0x2764, 0x2B50, 0x2B55, 0x231A, 0x231B, 0x23F0}


def is_emoji(ch):
    """彩色 emoji 码位；★ ✓ ✦ → 这类印刷符号不算。"""
    o = ord(ch)
    return o >= 0x1F000 or o == 0xFE0F or o in EMOJI_BMP


def load_lines(path):
    if path == "-":
        raw = sys.stdin.read()
    else:
        raw = open(path, encoding="utf-8", errors="replace").read()
    low = path.lower()
    if low.endswith((".html", ".htm")):
        raw = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", raw)
        raw = re.sub(r"(?s)<!--.*?-->", " ", raw)
        raw = html.unescape(re.sub(r"(?s)<[^>]+>", "\n", raw))
    elif low.endswith((".js", ".ts", ".css")):
        raw = re.sub(r"(?s)/\*.*?\*/", " ", raw)
        raw = re.sub(r"(?m)^\s*//.*$", " ", raw)
    return raw.splitlines()


def scan(lines, allow, screen):
    errors, warns, glyph = [], {}, []
    chars = 0
    dashes = 0
    should = 0
    judged = 0
    for no, line in enumerate(lines, 1):
        if any(a and a in line for a in allow):
            continue
        chars += len(line)
        dashes += line.count("——")
        should += line.count("应该")
        judged += len(re.findall(r"我(把|删|改|换|没|不|选|放|砍|留|做|量|试|看|停|退|收|压|钉|锁|砍|留)", line))
        ctx = line.strip()[:60]
        for w in BANNED:
            if w in line:
                errors.append((no, "营销黑名单", w, ctx))
        for pat in RANKING:
            m = re.search(pat, line)
            if m:
                errors.append((no, "裸排名", m.group(0), ctx))
        for pat in PUNCT:
            if re.search(pat, line):
                errors.append((no, "叠加标点", pat.strip("\\!？!"), ctx))
        for pat in EYEBROW:
            if re.search(pat, line, re.M):
                errors.append((no, "等宽眉标", line.strip()[:30], ctx))
        bad = sorted(set(ch for ch in line if is_emoji(ch)))
        if bad:
            errors.append((no, "emoji", " ".join(bad), ctx))
        for pat in SCREEN:
            m = re.search(pat, line)
            if m:
                if screen:
                    errors.append((no, "技术词上屏", m.group(0), ctx))
                else:
                    warns["技术词上屏"] = warns.get("技术词上屏", 0) + 1
        for name, pat in TONE:
            if re.search(pat, line):
                warns[name] = warns.get(name, 0) + 1
    return errors, warns, chars, dashes, should, judged


def main():
    ap = argparse.ArgumentParser(description="扫文案里的 AI 味")
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--text", help="直接扫一段文字")
    ap.add_argument("--allow", default="", help="逗号分隔，放行被当作反面例子引用的词")
    ap.add_argument("--screen", action="store_true", help="把技术词上屏当作硬伤（扫界面文案时用）")
    ap.add_argument("--dash-per-kilo", type=float, default=4.0, help="「——」每千字上限，超过提醒")
    ap.add_argument("--quiet", action="store_true", help="只列有问题的行")
    a = ap.parse_args()
    allow = [w.strip() for w in a.allow.split(",") if w.strip()]
    sources = [("--text--", a.text.splitlines())] if a.text else [(p, load_lines(p)) for p in a.paths]
    if not sources:
        sys.exit("给文件路径，或用 --text")
    total_err = 0
    for name, lines in sources:
        errors, warns, chars, dashes, should, judged = scan(lines, allow, a.screen)
        total_err += len(errors)
        print("\n== %s ==  %d 字" % (name, chars))
        for no, kind, hit, ctx in errors:
            print("  ✗ L%-4d %-8s %-14s | %s" % (no, kind, hit, ctx))
        if not a.quiet:
            print("  硬伤 %d 处" % len(errors))
            if warns:
                print("  提醒：" + "  ".join("%s×%d" % kv for kv in sorted(warns.items())))
            dash_density = 1000.0 * dashes / chars if chars else 0
            flag = "  ← 偏高" if dash_density > a.dash_per_kilo else ""
            print("  「——」%d 处（每千字 %.1f%s）  「应该」%d  第一人称判断 %d" % (dashes, dash_density, flag, should, judged))
            if should > judged and should > 0:
                print("  「应该」多于「我把/我删」：通篇在讲常识，少了自己的判断")
    if total_err:
        print("\n未通过：硬伤 %d 处" % total_err)
        sys.exit(1)
    print("\n通过：没有硬伤")


if __name__ == "__main__":
    main()
