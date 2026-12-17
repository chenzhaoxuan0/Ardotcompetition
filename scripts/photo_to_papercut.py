# -*- coding: utf-8 -*-
"""
photo_to_papercut.py —— 实拍照片 → 纸雕风透明 PNG（纯本地 Python / OpenCV / PIL，不调用任何生图 API）

用途：Owner 指定「用无版权原图加工、不要 AI 生图」时，把可免费使用的实拍照片加工成城市纸雕素材。
两步：
  1) 轮廓提取：按配方里的先验控制点，在每一行 ±win 像素窗口内做边缘吸附（由外向内扫到首个「暗于天空阈值」的像素），
     再用 Savitzky–Golay 平滑成干净的左右轮廓线，2× 超采样生成抗锯齿 alpha；
  2) 纸雕化：双边滤波压平照片噪声 → k-means 色阶量化（Lab）→ 左亮右暗的纸面受光 → 细纸纹颗粒 → 缩放到目标高度。

用法：
  python scripts/photo_to_papercut.py <recipe.json>
配方 JSON 字段见 scripts/papercut_recipes/*.json。
"""
import argparse
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image
from scipy.signal import savgol_filter


def load_crop(src, box):
    im = Image.open(src).convert("RGB")
    if box:
        im = im.crop(tuple(box))
    return np.asarray(im).copy()


def _interp_prior(points, ys):
    """points: [(x, y), ...] 先验控制点；返回每个 y 的先验 x。"""
    px = np.array([p[0] for p in points], dtype=float)
    py = np.array([p[1] for p in points], dtype=float)
    order = np.argsort(py)
    return np.interp(ys, py[order], px[order])


def extract_outline(rgb, recipe):
    """逐行吸附左右轮廓。返回 (edgeL, edgeR, ys, diagnostics)。

    每一行：用该行较亮一侧的天空中位数自适应阈值，在先验 ±snap_window 内由外向内扫到首个「连续 2px 暗于阈值」处；
    与先验偏差超过 max_dev 的命中视为邻楼 / 暗云，剔除后按行插值；再平滑并保证宽度自上而下单调不减。"""
    h, w = rgb.shape[:2]
    y0, y1 = int(recipe["rows"][0]), int(recipe["rows"][1])
    blur = float(recipe.get("edge_blur", 3.0))
    Ls = cv2.GaussianBlur(cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)[:, :, 0].astype(np.float32), (0, 0), blur)

    ys = np.arange(y0, y1)
    priL = _interp_prior(recipe["left"], ys)
    priR = _interp_prior(recipe["right"], ys)
    win = int(recipe.get("snap_window", 28))
    max_dev = float(recipe.get("max_dev", 14.0))
    gap_o, gap_i = int(recipe.get("sky_gap_outer", 90)), int(recipe.get("sky_gap_inner", 35))
    min_c = float(recipe.get("min_contrast", 22.0))
    rel_c = float(recipe.get("rel_contrast", 0.09))
    edgeL = np.full(len(ys), np.nan)
    edgeR = np.full(len(ys), np.nan)
    sky_rows = np.full(len(ys), np.nan)
    for i, y in enumerate(ys):
        side = []
        lo, hi = int(max(0, priL[i] - gap_o)), int(max(1, priL[i] - gap_i))
        if hi - lo >= 12:
            side.append(float(np.median(Ls[y, lo:hi])))
        lo, hi = int(min(w - 1, priR[i] + gap_i)), int(min(w, priR[i] + gap_o))
        if hi - lo >= 12:
            side.append(float(np.median(Ls[y, lo:hi])))
        if not side:
            continue
        sky = max(side)
        sky_rows[i] = sky
        T = sky - max(min_c, rel_c * (255.0 - sky))
        xs = np.arange(int(priR[i] + win), int(priR[i] - win), -1)
        xs = xs[(xs >= 1) & (xs < w - 1)]
        hit = xs[(Ls[y, xs] < T) & (Ls[y, xs - 1] < T)]
        if hit.size and abs(hit[0] - priR[i]) <= max_dev:
            edgeR[i] = hit[0] + 0.5
        xs = np.arange(int(priL[i] - win), int(priL[i] + win))
        xs = xs[(xs >= 0) & (xs < w - 2)]
        hit = xs[(Ls[y, xs] < T) & (Ls[y, xs + 1] < T)]
        if hit.size and abs(hit[0] - priL[i]) <= max_dev:  # 由外向内扫：取最外侧的命中
            edgeL[i] = hit[0] - 0.5
    # 尖顶段：宽度很小的行吸附不可靠，用「塔尖点 → 首个有效行」线性过渡
    tip = recipe.get("tip")
    if tip:
        tx, ty = tip
        first = np.nonzero(~np.isnan(edgeL) & ~np.isnan(edgeR))[0]
        if first.size:
            f = first[0]
            for i in range(f):
                t = (ys[i] - ty) / max(1.0, (ys[f] - ty))
                edgeL[i] = tx + t * (edgeL[f] - tx)
                edgeR[i] = tx + t * (edgeR[f] - tx)
    valid = ~np.isnan(edgeL) & ~np.isnan(edgeR) & (edgeR - edgeL > 0)
    validL, validR = ~np.isnan(edgeL), ~np.isnan(edgeR)
    edgeL = np.interp(ys, ys[validL], edgeL[validL]) if validL.sum() >= 2 else priL
    edgeR = np.interp(ys, ys[validR], edgeR[validR]) if validR.sum() >= 2 else priR
    # 平滑：塔尖段曲率大，用短窗口；往下逐渐换成长窗口
    ws_short = int(recipe.get("smooth_window_top", 31)) | 1
    ws_long = int(recipe.get("smooth_window", 101)) | 1
    tt = np.clip((ys - float(recipe.get("smooth_blend_y0", 160))) / float(recipe.get("smooth_blend_span", 220)), 0, 1)

    def _blend(e):
        return savgol_filter(e, ws_short, 2) * (1 - tt) + savgol_filter(e, ws_long, 2) * tt
    edgeL, edgeR = _blend(edgeL), _blend(edgeR)
    # 轮廓单调性保护：宽度不应随高度下降而变窄（塔身向下只会变宽或不变）
    width = np.maximum.accumulate(edgeR - edgeL)
    center = (edgeL + edgeR) / 2
    edgeL, edgeR = center - width / 2, center + width / 2
    diag = {"rows": int(len(ys)), "validL": int(validL.sum()), "validR": int(validR.sum()), "valid_both": int(valid.sum()),
            "sky_median": round(float(np.nanmedian(sky_rows)), 1) if np.isfinite(sky_rows).any() else None}
    return edgeL, edgeR, ys, diag


def _bezier_y(x, pts):
    """二次贝塞尔（控制点 pts=[P0, P1, P2]）在给定 x 处的 y：按参数采样后按 x 插值。"""
    t = np.linspace(0, 1, 400)
    xs = (1 - t) ** 2 * pts[0][0] + 2 * (1 - t) * t * pts[1][0] + t ** 2 * pts[2][0]
    ys = (1 - t) ** 2 * pts[0][1] + 2 * (1 - t) * t * pts[1][1] + t ** 2 * pts[2][1]
    order = np.argsort(xs)
    return np.interp(x, xs[order], ys[order])


def extract_bright(rgb, recipe):
    """「亮部区域」提取：适用于夜景里被泛光灯打亮的浅色建筑（背景全黑）。
    做法：阈值取亮部最大连通域 → 每一列取其最上方像素作为建筑「上缘」top(x) → 上缘到贝塞尔「底边」之间整列填充为 alpha。
    被树 / 灯杆挡住的部分因此自动补全；known = 真实可见的建筑面积（亮且在树线之上、不在排除区），用于颜色补全。
    返回 (alpha, known, diag)。"""
    h, w = rgb.shape[:2]
    r = recipe["bright"]
    L = cv2.GaussianBlur(cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB)[:, :, 0].astype(np.float32), (0, 0), float(r.get("blur", 2.0)))
    m = (L > float(r.get("threshold", 75))).astype(np.uint8)
    k = int(r.get("open_kernel", 15))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    roi = np.zeros((h, w), np.uint8)
    cv2.fillPoly(roi, [np.array(r["roi"], np.int32)], 1)
    m &= roi
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
    if n <= 1:
        raise RuntimeError("bright region not found")
    areas = stats[1:, cv2.CC_STAT_AREA]
    big = 1 + int(np.argmax(areas))
    # 壳体上的折缝暗线会把亮部切成几块：把面积 ≥ 最大块 min_area_frac 的块都算作建筑
    keep = [i + 1 for i, a in enumerate(areas) if a >= float(r.get("min_area_frac", 0.02)) * areas.max()]
    comp = np.isin(lab, keep)
    # 每列上缘
    top = np.full(w, np.nan)
    cols = np.nonzero(comp.any(0))[0]
    for x in cols:
        top[x] = np.nonzero(comp[:, x])[0][0]
    x0, x1 = int(cols.min()), int(cols.max())
    xs = np.arange(x0, x1 + 1)
    t = top[xs]
    ok = ~np.isnan(t)
    t = np.interp(xs, xs[ok], t[ok])                      # 补上个别空列
    t = savgol_filter(t, int(r.get("top_smooth", 21)) | 1, 2)
    bot = _bezier_y(xs, r["bottom"]) if r.get("bottom") else np.full(len(xs), h - 1.0)
    bot = np.maximum(bot, t + 1.0)
    alpha = np.zeros((h, w), np.float32)
    Y = np.arange(h)[:, None]
    alpha[:, x0:x1 + 1] = ((Y >= t[None, :]) & (Y <= bot[None, :])).astype(np.float32)
    alpha = cv2.GaussianBlur(alpha, (0, 0), float(r.get("alpha_smooth", 1.2)))
    # known：亮、在树线之上、不在排除区
    excl = np.zeros((h, w), np.uint8)
    for kind, *vals in r.get("exclude", []):
        if kind == "rect":
            xa, ya, xb, yb = vals
            excl[ya:yb, xa:xb] = 1
        elif kind == "disk":
            cx, cy, rad = vals
            cv2.circle(excl, (int(cx), int(cy)), int(rad), 1, -1)
    kb = _bezier_y(xs, r["known_bottom"]) if r.get("known_bottom") else np.full(len(xs), h - 1.0)
    known = np.zeros((h, w), np.float32)
    known[:, x0:x1 + 1] = ((L[:, x0:x1 + 1] > float(r.get("known_threshold", r.get("threshold", 75)))) & (Y <= kb[None, :])).astype(np.float32)
    known *= (alpha > 0.5) & (excl == 0)
    low = np.zeros((h, w), np.float32)
    low[:, x0:x1 + 1] = ((Y > kb[None, :]) & (alpha[:, x0:x1 + 1] > 0.5)).astype(np.float32)
    diag = {"area": int((alpha > 0.5).sum()), "known": int(known.sum()), "cols": [x0, x1], "top_range": [round(float(t.min()), 1), round(float(t.max()), 1)]}
    return alpha, known, low, diag


def stylize(rgb, recipe, extend_px):
    h, w = rgb.shape[:2]
    img = rgb.copy()
    # 1) 压平照片噪声、保留肋柱 / 网格线
    b = recipe.get("bilateral", {"d": 9, "sigma_color": 30, "sigma_space": 9, "times": 2})
    for _ in range(int(b.get("times", 2))):
        img = cv2.bilateralFilter(img, int(b["d"]), float(b["sigma_color"]), float(b["sigma_space"]))
    # 2) 底部延伸：把最下面 band_px 的立面按比例纵向拉伸补齐
    if extend_px > 0:
        band = int(recipe.get("extend_band_px", 110))
        ext = cv2.resize(img[h - band:], (w, extend_px), interpolation=cv2.INTER_LINEAR)
        img = np.vstack([img, ext])
        h = img.shape[0]
    # 3) k-means 色阶量化（Lab）
    q = recipe.get("quantize", {})
    k = int(q.get("k", 7))
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    rng = np.random.default_rng(int(q.get("seed", 7)))
    samp = lab[rng.choice(len(lab), size=min(60000, len(lab)), replace=False)]
    _, labels, centers = cv2.kmeans(samp, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.5), 4, cv2.KMEANS_PP_CENTERS)
    # 全量像素就近归类（分块，避免一次性内存过大）
    out_lab = np.empty_like(lab)
    for s in range(0, len(lab), 200000):
        d = ((lab[s:s + 200000, None, :] - centers[None, :, :]) ** 2).sum(2)
        out_lab[s:s + 200000] = centers[np.argmin(d, 1)]
    img = cv2.cvtColor(np.clip(out_lab, 0, 255).astype(np.uint8).reshape(img.shape), cv2.COLOR_LAB2RGB)
    # 4) 纸面受光：左亮右暗
    light = float(recipe.get("paper_light", 0.06))
    gx = np.linspace(1.0 + light, 1.0 - light, img.shape[1])[None, :, None]
    img = np.clip(img * gx, 0, 255)
    # 5) 细纸纹颗粒
    grain = float(recipe.get("grain", 2.2))
    noise = rng.normal(0, grain, (img.shape[0], img.shape[1], 1))
    img = np.clip(img + noise, 0, 255)
    return img.astype(np.uint8)


def run(recipe_path, out_path, preview_path=None):
    recipe = json.load(open(recipe_path, encoding="utf-8"))
    mode = recipe.get("mode", "outline")
    rgb = load_crop(recipe["source"], recipe.get("crop"))
    if mode == "bright":
        alpha, known, low, diag = extract_bright(rgb, recipe)
        img = stylize_bright(rgb, alpha, known, low, recipe)
    else:
        edgeL, edgeR, ys, diag = extract_outline(rgb, recipe)
        rgb = rgb[: int(recipe["rows"][1])]  # 只保留到轮廓最后一行（再往下是树 / 邻楼，用延伸段代替）
        extend_px = int(recipe.get("extend_px", 0))
        alpha = build_mask(rgb.shape[0], rgb.shape[1], edgeL, edgeR, ys, extend_px)
        img = stylize(rgb, recipe, extend_px)
    H = int(recipe.get("out_height", recipe.get("out_width") and None or 720))
    if recipe.get("out_width"):
        W = int(recipe["out_width"])
        H = max(1, round(img.shape[0] * W / img.shape[1]))
    rgba = np.dstack([img, (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
    out = Image.fromarray(rgba, "RGBA").resize((max(1, round(img.shape[1] * H / img.shape[0])), H), Image.LANCZOS)
    # 裁掉左右多余留白（保留完整高度，塔尖比例才可预期）：按 alpha>8 的列包围盒 + pad
    arr = np.asarray(out)
    rows = np.nonzero((arr[:, :, 3] > 8).any(1))[0]
    cols = np.nonzero((arr[:, :, 3] > 8).any(0))[0]
    pad = int(recipe.get("pad", 6))
    x0, x1 = max(0, cols.min() - pad), min(arr.shape[1], cols.max() + pad + 1)
    y0 = 0 if mode == "outline" else max(0, rows.min() - pad)
    y1 = arr.shape[0] if mode == "outline" else min(arr.shape[0], rows.max() + pad + 1)
    out = out.crop((x0, y0, x1, y1))
    out.save(out_path)
    print(json.dumps({"out": out_path, "size": out.size, "kb": round(os.path.getsize(out_path) / 1024, 1), "diag": diag}, ensure_ascii=False))
    if preview_path:
        chk = rgb.copy()
        cont, _ = cv2.findContours((alpha > 0.5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(chk, cont, -1, (255, 0, 0), 3)
        Image.fromarray(chk).save(preview_path, quality=92)


def stylize_bright(img, alpha, known, low, recipe):
    """夜景亮部建筑的纸雕化。
    1) 只在「真实可见的建筑面积」上做双边滤波 + k-means 量化（树影 / 灯杆不参与聚类）；
    2) 树线以上被遮挡处：用周围面积的量化色做归一化卷积补全；
    3) 树线以下（画面里会被前景遮住）：整列取树线处的量化色，保证底边干净；
    4) 明度提升为纸白 → 左亮右暗 → 纸纹。"""
    q = recipe.get("quantize", {})
    k = int(q.get("k", 4))
    b = recipe.get("bilateral", {"d": 9, "sigma_color": 30, "sigma_space": 9, "times": 2})
    for _ in range(int(b.get("times", 2))):
        img = cv2.bilateralFilter(img, int(b["d"]), float(b["sigma_color"]), float(b["sigma_space"]))
    lab = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).astype(np.float32)
    sel = lab[known > 0.5]
    rng = np.random.default_rng(int(q.get("seed", 7)))
    samp = sel[rng.choice(len(sel), size=min(60000, len(sel)), replace=False)]
    _, labels, centers = cv2.kmeans(samp, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 40, 0.5), 4, cv2.KMEANS_PP_CENTERS)
    flat = lab.reshape(-1, 3)
    out_lab = np.empty_like(flat)
    for s in range(0, len(flat), 200000):
        d = ((flat[s:s + 200000, None, :] - centers[None, :, :]) ** 2).sum(2)
        out_lab[s:s + 200000] = centers[np.argmin(d, 1)]
    out_lab = out_lab.reshape(lab.shape)
    # 2) 树线以上被遮挡处：归一化卷积补全
    sig = float(recipe["bright"].get("fill_sigma", 30.0))
    kn = known.copy()
    kn[low > 0.5] = 0
    wb = cv2.GaussianBlur(kn, (0, 0), sig)
    weak = wb < 1e-3  # 离任何真实面积都太远：退回全局均值，避免除以极小数产生噪声色
    for c in range(3):
        filled = cv2.GaussianBlur(out_lab[:, :, c] * kn, (0, 0), sig) / np.maximum(wb, 1e-6)
        gmean = float(out_lab[:, :, c][kn > 0.5].mean())
        filled[weak] = gmean
        m = (known < 0.5) & (low < 0.5) & (alpha > 0.5)
        out_lab[:, :, c][m] = filled[m]
    # 3) 树线以下：取树线处（往上 10px）该列的量化色，沿 x 平滑后整列填充
    cols = np.nonzero(low.any(0))[0]
    if cols.size:
        h = lab.shape[0]
        for c in range(3):
            prof = np.zeros(lab.shape[1], np.float32)
            for x in cols:
                ys_low = np.nonzero(low[:, x])[0]
                yrow = max(0, int(ys_low.min()) - 10)
                prof[x] = out_lab[yrow, x, c]
            prof_s = cv2.GaussianBlur(prof[None, :], (0, 0), sigmaX=15.0)[0]
            m = low > 0.5
            out_lab[:, :, c][m] = np.broadcast_to(prof_s[None, :], (h, lab.shape[1]))[m]
    # 4) 明度提升
    lift = recipe.get("lift", {})
    out_lab[:, :, 0] = float(lift.get("gain", 0.45)) * out_lab[:, :, 0] + float(lift.get("lift", 140))
    out_lab[:, :, 1] = 128 + (out_lab[:, :, 1] - 128) * float(lift.get("chroma", 0.5))
    out_lab[:, :, 2] = 128 + (out_lab[:, :, 2] - 128) * float(lift.get("chroma", 0.5))
    img = cv2.cvtColor(np.clip(out_lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
    light = float(recipe.get("paper_light", 0.04))
    gx = np.linspace(1.0 + light, 1.0 - light, img.shape[1])[None, :, None]
    img = np.clip(img * gx, 0, 255)
    grain = float(recipe.get("grain", 2.2))
    noise = rng.normal(0, grain, (img.shape[0], img.shape[1], 1))
    return np.clip(img + noise, 0, 255).astype(np.uint8)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("recipe")
    ap.add_argument("--out", required=True)
    ap.add_argument("--check", default=None, help="输出叠加轮廓线的校验图路径")
    a = ap.parse_args()
    run(a.recipe, a.out, a.check)
