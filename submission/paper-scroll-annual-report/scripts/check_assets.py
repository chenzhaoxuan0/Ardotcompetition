#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""检查分层透明 PNG（纸雕图层）。给目录或文件，可加 --pattern 过滤文件名。

查四件事：
  1 必须带透明通道，不能整张透明
  2 单张体积 <= --max-kb（默认 650，手机端与 Ardot 上传都吃力）
  3 色度键残色：贴着透明边缘、颜色接近纯绿幕 / 品红幕的像素（抠图没抠干净），
    占边缘像素的比例 > --max-residue（默认 2%）算不过。画面里真实的绿树绿瓦不算
  4 盒底到可见内容底边的透明行数：定位时按可见底边量，不按图片盒底边

另附剪影表：--silhouette out.png 会把匹配 --pattern 的图排成一张 120px 宽的纯黑剪影表，
拿去做「1 秒能不能认出是哪座城」的盲测。先别看旁边生成的 .txt 文件名清单。

用法：
  python scripts/check_assets.py prototype/assets/cities
  python scripts/check_assets.py prototype/assets/cities -v                  # 逐张列出
  python scripts/check_assets.py prototype/assets/cities --pattern l4_hero --silhouette silhouette.png
依赖：pip install pillow numpy
"""
import argparse
import os
import sys

try:
    import numpy as np
    from PIL import Image, ImageDraw
except ImportError:
    sys.exit("需要 pillow 和 numpy：pip install pillow numpy")


def label(path):
    return os.path.join(os.path.basename(os.path.dirname(path)), os.path.basename(path)).replace("\\", "/")


def analyze(path):
    im = Image.open(path)
    arr = np.asarray(im.convert("RGBA"))
    alpha = arr[..., 3]
    kept = alpha > 0
    out = {"file": label(path), "mode": im.mode,
           "has_alpha": im.mode in ("RGBA", "LA") or "transparency" in im.info,
           "w": im.width, "h": im.height, "kb": os.path.getsize(path) / 1024.0,
           "empty": not bool(kept.any())}
    if out["empty"]:
        return out
    visible = alpha > 8
    ys, xs = np.where(visible)
    out["bottom_gap"] = int(arr.shape[0] - ys.max() - 1)
    out["visible"] = (int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1))
    rgb = arr[..., :3].astype(int)
    a8 = alpha.astype(int)
    edge = kept & ((a8 < 250) | (np.roll(a8, 1, 0) < 8) | (np.roll(a8, -1, 0) < 8)
                   | (np.roll(a8, 1, 1) < 8) | (np.roll(a8, -1, 1) < 8))
    # 纯色度键 #00FF00 / #FF00FF 附近的颜色才算残色；真实绿植的 g 多在 100–160，不会进来
    key_green = (rgb[..., 1] > 180) & (rgb[..., 0] < 130) & (rgb[..., 2] < 130)
    key_magenta = (rgb[..., 0] > 170) & (rgb[..., 2] > 170) & (rgb[..., 1] < 130)
    out["edge"] = int(edge.sum())
    out["residue"] = int((edge & (key_green | key_magenta)).sum())
    return out


def silhouette(paths, out_path, cell_w=120, cols=5):
    tiles = []
    for p in paths:
        im = Image.open(p).convert("RGBA")
        alpha = np.asarray(im)[..., 3]
        mask = Image.fromarray(np.where(alpha > 40, 0, 255).astype("uint8"), "L")
        mask = mask.resize((cell_w, max(1, round(im.height * cell_w / im.width))), Image.LANCZOS)
        tiles.append((label(p), mask))
    rows = (len(tiles) + cols - 1) // cols
    cell_h = max(t[1].height for t in tiles) + 34
    sheet = Image.new("L", (cols * (cell_w + 24) + 24, rows * cell_h + 24), 255)
    draw = ImageDraw.Draw(sheet)
    for i, (_name, mask) in enumerate(tiles):
        x = 24 + (i % cols) * (cell_w + 24)
        y = 24 + (i // cols) * cell_h
        sheet.paste(mask, (x, y))
        draw.text((x, y + mask.height + 8), "%02d" % (i + 1), fill=0)
    sheet.save(out_path)
    with open(os.path.splitext(out_path)[0] + ".txt", "w", encoding="utf-8") as fh:
        fh.write("\n".join("%02d  %s" % (i + 1, n) for i, (n, _m) in enumerate(tiles)) + "\n")


def main():
    ap = argparse.ArgumentParser(description="检查分层透明 PNG")
    ap.add_argument("paths", nargs="+")
    ap.add_argument("--pattern", default="", help="只看文件名含这段的图")
    ap.add_argument("--max-kb", type=float, default=650.0)
    ap.add_argument("--max-residue", type=float, default=2.0, help="单张残色占边缘像素的百分比上限")
    ap.add_argument("--silhouette", default=None, help="输出剪影表 PNG（按 --pattern 选图）")
    ap.add_argument("-v", "--verbose", action="store_true", help="逐张列出")
    a = ap.parse_args()

    files = []
    for p in a.paths:
        if os.path.isdir(p):
            for root, _dirs, names in os.walk(p):
                files += [os.path.join(root, n) for n in sorted(names) if n.lower().endswith(".png")]
        else:
            files.append(p)
    if a.pattern:
        files = [f for f in files if a.pattern in os.path.basename(f)]
    if not files:
        sys.exit("没有匹配的 PNG")

    fail, rows = [], []
    for f in files:
        r = analyze(f)
        rows.append(r)
        if not r["has_alpha"]:
            fail.append("%s 没有透明通道" % r["file"])
        if r["empty"]:
            fail.append("%s 整张透明" % r["file"])
            continue
        if r["kb"] > a.max_kb:
            fail.append("%s %.0fKB 超过 %.0fKB" % (r["file"], r["kb"], a.max_kb))
        ratio = 100.0 * r["residue"] / r["edge"] if r["edge"] else 0.0
        if ratio > a.max_residue:
            fail.append("%s 残色 %d / 边缘 %d 像素（%.1f%% > %.0f%%）" % (r["file"], r["residue"], r["edge"], ratio, a.max_residue))

    gaps = [r["bottom_gap"] for r in rows if "bottom_gap" in r]
    print("检查 %d 张，全部带透明通道" % len(rows))
    if gaps:
        print("底边透明行：最多 %d 行，%d/%d 张带透明底行（定位请按可见底边量）" % (
            max(gaps), sum(1 for g in gaps if g > 0), len(gaps)))
    total = sum(r.get("residue", 0) for r in rows)
    worst = sorted((r for r in rows if r.get("edge")), key=lambda r: -r["residue"] / r["edge"])[:8]
    print("残色像素合计 %d。占比最高的 8 张：" % total)
    print("  %-40s %8s %10s %7s" % ("文件", "残色", "边缘像素", "占比"))
    for r in worst:
        print("  %-40s %8d %10d %6.2f%%" % (r["file"][:40], r["residue"], r["edge"], 100.0 * r["residue"] / r["edge"]))
    if a.verbose:
        print("\n" + "-" * 90)
        for r in rows:
            print("  %-40s %-5s %7.0fKB %11s 底边透明 %4s 行  残色 %5s" % (
                r["file"][:40], r["mode"], r["kb"], "%dx%d" % (r["w"], r["h"]),
                r.get("bottom_gap", "-"), r.get("residue", "-")))

    if a.silhouette:
        silhouette(files, a.silhouette)
        print("\n剪影表已输出：%s（120px 宽纯黑剪影）。先别看 %s.txt，数一数几秒能认出几个" % (
            a.silhouette, os.path.splitext(a.silhouette)[0]))

    if fail:
        print("\n未通过：\n  - " + "\n  - ".join(fail[:40]))
        if len(fail) > 40:
            print("  …还有 %d 条" % (len(fail) - 40))
        sys.exit(1)
    print("\n通过")


if __name__ == "__main__":
    main()
