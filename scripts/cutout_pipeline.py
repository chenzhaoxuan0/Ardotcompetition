#!/usr/bin/env python3
"""
折行 2026 · 多层纸雕素材自动透明抠图与边缘去溢色管线 (Studio Chroma-Key + Despill)

依赖：Pillow, numpy, opencv-python（本机已全部安装）

用法示例：
  1. 单张建筑主体抠图（L2 / L3 / L4 / L6，自动裁边，绿幕）：
     python scripts/cutout_pipeline.py --in raw.jpg --out prototype/assets/cities/beijing/l2_mid_left.png --mode green

  2. 单张宽幅远景/前景抠图（L1 / L5，保留满幅宽度、仅裁顶边，品红幕）：
     python scripts/cutout_pipeline.py --in raw.jpg --out prototype/assets/cities/hangzhou/l1_far.png --mode magenta --bottom-anchor

  3. 水平对推前景自动左右羽化拆分（适用于杭州/厦门/三亚等水波前景）：
     python scripts/cutout_pipeline.py --in raw.jpg --out prototype/assets/cities/xiamen/l5_fg.png --mode green --bottom-anchor --split-lr

  4. 一键生成全部城市素材的 #F7F1E3 宣纸底 QA 质检拼图（检查绿边/品红边残留）：
     python scripts/cutout_pipeline.py --qa prototype/assets/cities --qa-out prototype/assets/qa_contact_sheet.png
"""

import argparse
import os
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw


def chroma_cutout(
    in_path: str,
    out_path: str,
    mode: str = "green",
    auto_trim: bool = True,
    bottom_anchor: bool = False,
    split_lr: bool = False,
    max_dim: int | None = None,
) -> tuple[int, int]:
    """对纯色色度键原图执行透明抠图、边缘去溢色（Despill）、智能裁边与 Retina 尺寸规范化。"""
    bgr = cv2.imread(in_path, cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(f"无法读取输入图像: {in_path}")

    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    h, w, _ = rgb.shape
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]

    if mode == "green":
        dom = g - np.maximum(r, b)
        bg_hard = (dom > 45) & (g > 110)
        bg_soft_lo, bg_soft_hi = 18.0, 62.0
    elif mode == "magenta":
        dom = np.minimum(r, b) - g
        bg_hard = (dom > 45) & (r > 110) & (b > 110)
        bg_soft_lo, bg_soft_hi = 18.0, 62.0
    else:
        raise ValueError(f"不支持的 mode: {mode}（仅支持 green / magenta）")

    # 软透明过渡（保留建筑拱门、窗格、栏杆等内部真镂空透明）
    alpha = 1.0 - np.clip((dom - bg_soft_lo) / (bg_soft_hi - bg_soft_lo), 0.0, 1.0)

    # 清理实体内部极小的误检孤立噪点（<25px 且不与四边连通）
    num_labels, labels = cv2.connectedComponents(bg_hard.astype(np.uint8), connectivity=4)
    border_labels = set(
        np.unique(np.concatenate([labels[0, :], labels[-1, :], labels[:, 0], labels[:, -1]]))
    )
    border_labels.discard(0)
    for lbl in range(1, num_labels):
        if lbl not in border_labels and int(np.sum(labels == lbl)) < 25:
            alpha[labels == lbl] = 1.0

    # 轻微收紧半透明边缘，消除 1px 色度外环
    alpha = np.where(alpha < 0.99, np.power(alpha, 1.35), 1.0)

    # 边缘溢色消除（RGB Despill）
    out_rgb = rgb.copy()
    edge_ring = cv2.dilate((alpha < 0.5).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    if mode == "green":
        spill_mask = (g > np.maximum(r, b)) & (alpha < 0.999)
        limit = np.maximum(r, b)
        out_rgb[:, :, 1] = np.where(spill_mask, np.minimum(g, limit), g)
        out_rgb[:, :, 1] = np.where(edge_ring, np.minimum(out_rgb[:, :, 1], limit + 4.0), out_rgb[:, :, 1])
    else:
        spill_mask = (np.minimum(r, b) > g) & (alpha < 0.999)
        target_mask = spill_mask | edge_ring
        excess = np.maximum(0.0, np.minimum(r, b) - g)
        out_rgb[:, :, 0] = np.where(target_mask & (excess > 12.0), r - excess * 0.65, r)
        out_rgb[:, :, 2] = np.where(target_mask & (excess > 12.0), b - excess * 0.65, b)

    # 轻度边缘抗锯齿平滑
    alpha_u8 = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    alpha_u8 = cv2.GaussianBlur(alpha_u8, (3, 3), 0.6)
    alpha_u8[alpha_u8 < 14] = 0

    rgba = np.dstack([np.clip(out_rgb, 0, 255).astype(np.uint8), alpha_u8])
    img = Image.fromarray(rgba, mode="RGBA")

    if auto_trim:
        bbox = img.getbbox()
        if bbox:
            if bottom_anchor:
                # 宽幅 L1/L5：保持 100% 左右满幅与底边齐平，仅裁去顶部多余空白
                img = img.crop((0, max(0, bbox[1] - 4), w, h))
            else:
                pad = 8
                img = img.crop(
                    (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(w, bbox[2] + pad), min(h, bbox[3] + pad))
                )

    limit_px = max_dim if max_dim else (900 if bottom_anchor else 720)
    if max(img.size) > limit_px:
        img.thumbnail((limit_px, limit_px), Image.Resampling.LANCZOS)

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    img.save(out_path, "PNG", optimize=True)
    kb = os.path.getsize(out_path) // 1024
    print(f"[OK] {out_path} -> {img.size} ({kb} KB)")

    if split_lr:
        split_foreground_lr(out_path)

    return img.size


def split_foreground_lr(png_path: str, overlap: int = 24) -> None:
    """将横向满幅前景 PNG 沿中线平滑羽化拆分为互补的 _left.png 和 _right.png，用于水平对推入场动效。"""
    im = Image.open(png_path).convert("RGBA")
    arr = np.array(im, dtype=np.float32)
    _, w, _ = arr.shape
    mid = w // 2
    xs = np.arange(w, dtype=np.float32)
    mask_l = np.clip((mid + overlap - xs) / (2.0 * overlap), 0.0, 1.0)[None, :]
    mask_r = 1.0 - mask_l

    left_path = png_path.replace(".png", "_left.png")
    right_path = png_path.replace(".png", "_right.png")

    left = arr.copy()
    left[:, :, 3] *= mask_l
    Image.fromarray(left.astype(np.uint8), "RGBA").save(left_path, "PNG", optimize=True)

    right = arr.copy()
    right[:, :, 3] *= mask_r
    Image.fromarray(right.astype(np.uint8), "RGBA").save(right_path, "PNG", optimize=True)
    print(f"[SPLIT] {left_path} & {right_path}")


def build_qa_sheet(root_dir: str, out_path: str, cols: int = 4, cell: int = 280) -> None:
    """将所有透明 PNG 贴在 #F7F1E3 暖宣纸底上生成 QA 拼图，直观核查是否有色度绿边/品红边或裁切穿帮。"""
    files = []
    for dirpath, _, filenames in os.walk(root_dir):
        for fn in sorted(filenames):
            if fn.endswith(".png") and not fn.endswith(("_fg_left.png", "_fg_right.png")):
                full = os.path.join(dirpath, fn)
                rel = os.path.relpath(full, root_dir).replace("\\", "/")
                files.append((rel, full))
    files.sort(key=lambda x: x[0])
    if not files:
        print(f"[WARN] 未在 {root_dir} 找到任何 PNG 素材")
        return

    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * cell), (247, 241, 227))
    draw = ImageDraw.Draw(sheet)

    for idx, (label, path) in enumerate(files):
        im = Image.open(path).convert("RGBA")
        im.thumbnail((cell - 28, cell - 44), Image.Resampling.LANCZOS)
        cx, cy = (idx % cols) * cell, (idx // cols) * cell
        ox = cx + (cell - im.width) // 2
        oy = cy + 28 + (cell - 36 - im.height) // 2
        sheet.paste(im, (ox, oy), im)
        draw.rectangle([cx + 4, cy + 4, cx + cell - 4, cy + cell - 4], outline=(210, 200, 185))
        draw.text((cx + 10, cy + 8), label, fill=(60, 50, 45))

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    sheet.save(out_path, "PNG", optimize=True)
    print(f"[QA] 已生成 {len(files)} 张素材的宣纸底质检图: {out_path}")


def main() -> None:
    ap = argparse.ArgumentParser(description="折行 2026 · 纸雕素材色度键自动透明抠图工具")
    ap.add_argument("--in", dest="in_path", help="输入原图路径（jpg/png）")
    ap.add_argument("--out", dest="out_path", help="输出透明 PNG 路径")
    ap.add_argument("--mode", choices=["green", "magenta"], default="green", help="背景色度键（默认 green）")
    ap.add_argument("--bottom-anchor", action="store_true", help="宽幅远景/前景模式（L1/L5）：保满幅宽度与底边")
    ap.add_argument("--split-lr", action="store_true", help="额外拆分左右羽化半幅（用于水平对推前景）")
    ap.add_argument("--no-trim", action="store_true", help="禁用自动裁边")
    ap.add_argument("--max-dim", type=int, default=None, help="自定义最大边像素（默认 L1/L5=900，主体=720）")
    ap.add_argument("--qa", dest="qa_dir", help="对指定目录生成 #F7F1E3 宣纸底 QA 质检拼图")
    ap.add_argument("--qa-out", default="prototype/assets/qa_contact_sheet.png", help="QA 拼图输出路径")
    args = ap.parse_args()

    if args.qa_dir:
        build_qa_sheet(args.qa_dir, args.qa_out)
        return

    if not args.in_path or not args.out_path:
        ap.error("抠图模式必须同时提供 --in 与 --out（或使用 --qa 目录生成质检图）")

    chroma_cutout(
        in_path=args.in_path,
        out_path=args.out_path,
        mode=args.mode,
        auto_trim=not args.no_trim,
        bottom_anchor=args.bottom_anchor,
        split_lr=args.split_lr,
        max_dim=args.max_dim,
    )


if __name__ == "__main__":
    main()
