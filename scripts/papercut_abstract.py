#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""矢量抽象纸雕渲染器（零 AI、零付费 API；Python + OpenCV）。

把从实拍照片里量出来的轮廓控制点，按「纸片」逐层画成干净的抽象纸雕：
  每条路径 = Catmull-Rom 样条平滑 → 4 倍超采样填充 → 平面色 + 定向明暗 +
  左上受光高光 / 右下极细暗边（docs/design-tokens.md 的 paperEdgeSpec）+ 细纸纹。
外投影不烘焙（原型 `.pc-mid` 自带 CSS drop-shadow）；纸片之间的投影只压暗下层、不扩大画布。

用法：
  python scripts/papercut_abstract.py scripts/papercut_recipes/<recipe>.json --out <png> [--check <jpg>]

配方结构：
  canvas {w, h, ss?}            画布像素（ss 超采样倍数，默认 4）
  paper {grain, light, seed?}   纸纹强度 / 左亮右暗幅度
  shapes [ ... ]                按叠放顺序绘制，每个元素是一张纸片：
      id                           可被 clip / exclude 引用
      ellipse [cx,cy,rx,ry] | rect [x0,y0,x1,y1] | pts [[x,y],...] + closed | parts [ {ellipse|rect|pts}, ... ]（并集）
      stroke {width}               画线而不是填充（pts + closed 或椭圆轮廓）
      fill "#RRGGBB" | [r,g,b]
      shade {p0, p1, from, to}     沿 p0→p1 的线性明暗（亮度倍率）
      curve {width, amount}        边缘内侧压暗（体块转折）
      rim {width, light, dark}     左上内高光 / 右下内暗边
      shadow {dx, dy, blur?, alpha?}   投到下层纸片上的软影
      clip / exclude               用其他纸片的遮罩裁切 / 挖掉
      lattice {bbox, spacing, angle, width, bow?, bow_cx?, bow_hw?, phase?}   菱形网格（clip 到本纸片）
"""
import argparse
import json
import os
import sys

import cv2
import numpy as np


def hex2rgb(h):
    if isinstance(h, (list, tuple)):
        return np.array(h, np.float32)
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def catmull_rom(pts, closed, n=20):
    """过控制点的 Catmull-Rom 样条，返回密集折线。"""
    P = np.asarray(pts, np.float64)
    if closed:
        P = np.vstack([P[-1], P, P[0], P[1]])
    else:
        P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        out.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                          + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t))
    out = np.vstack(out)
    return np.vstack([out, out[:1]]) if closed else np.vstack([out, P[-2][None]])


def shift(a, dx, dy):
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(a, M, (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


class Raster:
    def __init__(self, w, h, ss):
        self.W, self.H, self.ss = int(w), int(h), int(ss)
        self.rgb = np.zeros((self.H, self.W, 3), np.float32)
        self.a = np.zeros((self.H, self.W), np.float32)
        self.masks = {}

    # ---- 基础栅格化（超采样后面积平均 → 抗锯齿 float 遮罩）----
    def _down(self, m):
        return cv2.resize(m.astype(np.float32), (self.W, self.H), interpolation=cv2.INTER_AREA)

    def _blank(self):
        return np.zeros((self.H * self.ss, self.W * self.ss), np.uint8)

    def _ip(self, poly):
        return np.round(np.asarray(poly) * self.ss).astype(np.int32).reshape(-1, 1, 2)

    def fill_poly(self, poly):
        m = self._blank()
        cv2.fillPoly(m, [self._ip(poly)], 1)
        return self._down(m)

    def stroke_poly(self, poly, width):
        m = self._blank()
        cv2.polylines(m, [self._ip(poly)], False, 1, thickness=max(1, int(round(width * self.ss))), lineType=cv2.LINE_AA)
        return self._down(m)

    def ellipse_pts(self, e):
        cx, cy, rx, ry = e[:4]
        rot = e[4] if len(e) > 4 else 0.0
        t = np.linspace(0, 2 * np.pi, 96, endpoint=False)
        return np.stack([cx + rx * np.cos(t) * np.cos(rot) - ry * np.sin(t) * np.sin(rot),
                         cy + rx * np.cos(t) * np.sin(rot) + ry * np.sin(t) * np.cos(rot)], 1)

    def rect_pts(self, r):
        if len(r) == 2:            # 也接受 [[x0,y0],[x1,y1]]
            return np.asarray(r, np.float64)
        x0, y0, x1, y1 = r
        return np.array([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], np.float64)

    # ---- 纸片遮罩 ----
    def mask_of(self, s):
        if 'parts' in s:
            m = np.zeros((self.H, self.W), np.float32)
            for p in s['parts']:
                m = np.maximum(m, self.mask_of(p))
            return m
        if 'ellipse' in s:
            poly = self.ellipse_pts(s['ellipse'])
            closed = True
        elif 'rect' in s:
            poly = self.rect_pts(s['rect'])
            closed = True
        else:
            poly = catmull_rom(s['pts'], s.get('closed', True), s.get('samples', 20))
            closed = s.get('closed', True)
        if 'stroke' in s:
            return self.stroke_poly(poly, s['stroke'].get('width', 2.0))
        if closed:
            return self.fill_poly(poly)
        return np.zeros((self.H, self.W), np.float32)

    def lattice(self, spec):
        """两组平行线组成菱形网格，可选按 (x-cx)^2 向下弯（贴合穹面）。返回一张合并遮罩。"""
        x0, y0, x1, y1 = spec['bbox']
        m = self._blank()
        ang = np.deg2rad(spec['angle'])
        cx, hw = spec.get('bow_cx', (x0 + x1) / 2), spec.get('bow_hw', (x1 - x0) / 2)
        bow, phase = spec.get('bow', 0.0), spec.get('phase', 0.0)
        diag = np.hypot(x1 - x0, y1 - y0)
        for sgn in (1, -1):
            d = np.array([np.cos(ang) * sgn, np.sin(ang)])     # 一组线方向（屏幕 y 向下）
            nrm = np.array([-d[1], d[0]])
            c0 = np.array([(x0 + x1) / 2, (y0 + y1) / 2])
            proj = np.array([np.dot(np.array(p) - c0, nrm) for p in [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]])
            k0, k1 = np.floor(proj.min() / spec['spacing']), np.ceil(proj.max() / spec['spacing'])
            ts = np.linspace(-diag, diag, 240)
            for k in np.arange(k0, k1 + 1e-6) + phase:
                base = c0 + nrm * (k * spec['spacing'])
                pts = base[None, :] + ts[:, None] * d[None, :]
                if bow:
                    pts[:, 1] += bow * ((pts[:, 0] - cx) / hw) ** 2
                cv2.polylines(m, [self._ip(pts)], False, 1, thickness=max(1, int(round(spec['width'] * self.ss))), lineType=cv2.LINE_AA)
        return self._down(m)

    # ---- 合成 ----
    def add(self, m, s):
        name = s.get('id')
        if name:
            self.masks[name] = m
        if s.get('clip'):
            m = m * self.masks[s['clip']]
        if s.get('exclude'):
            for e in (s['exclude'] if isinstance(s['exclude'], list) else [s['exclude']]):
                m = m * (1 - self.masks[e])
        m = m * s.get('opacity', 1.0)
        if m.max() <= 0:
            return
        sh = s.get('shadow')
        if sh:   # 只压暗已画的内容
            smb = shift(cv2.GaussianBlur(m, (0, 0), sh.get('blur', 4.0)), sh.get('dx', 2.0), sh.get('dy', 3.0)) * sh.get('alpha', 0.16)
            self.rgb *= (1 - smb)[..., None]
        col = np.empty_like(self.rgb)
        col[...] = hex2rgb(s.get('fill', '#FFFFFF'))
        sd = s.get('shade')
        if sd:
            p0, p1 = np.array(sd['p0'], np.float64), np.array(sd['p1'], np.float64)
            d = p1 - p0
            yy, xx = np.mgrid[0:self.H, 0:self.W].astype(np.float64)
            t = np.clip(((xx - p0[0]) * d[0] + (yy - p0[1]) * d[1]) / max(float(d @ d), 1e-6), 0, 1)
            col *= (sd['from'] + (sd['to'] - sd['from']) * t)[..., None]
        cv_ = s.get('curve')
        if cv_:
            mb = cv2.GaussianBlur(m, (0, 0), cv_['width'])
            col *= (1 - cv_['amount'] * np.clip(m - mb, 0, 1))[..., None]
        rim = s.get('rim')
        if rim:
            w = rim['width']
            mb = shift(cv2.GaussianBlur(m, (0, 0), max(0.8, w * 0.7)), 0, 0)
            hl = np.clip(m - shift(mb, w, w), 0, 1)
            dk = np.clip(m - shift(mb, -w, -w), 0, 1)
            col = col * (1 - rim.get('light', 0) * hl)[..., None] + (255 - col) * rim.get('light', 0) * hl[..., None]
            col *= (1 - rim.get('dark', 0) * dk)[..., None]
        a_out = m + self.a * (1 - m)
        self.rgb = (col * m[..., None] + self.rgb * (self.a * (1 - m))[..., None]) / np.maximum(a_out[..., None], 1e-6)
        self.a = a_out

    def draw(self, spec):
        lat = spec.get('lattice')
        if lat:
            s = dict(spec)
            s['clip'] = spec.get('clip')
            self.add(self.lattice(lat), s)
            return
        self.add(self.mask_of(spec), spec)

    # ---- 输出 ----
    def finish(self, paper):
        grain = float(paper.get('grain', 2.0))
        if grain:
            rng = np.random.default_rng(int(paper.get('seed', 7)))
            n = cv2.GaussianBlur(rng.normal(0, 1, (self.H, self.W)).astype(np.float32), (0, 0), 0.7)
            self.rgb += (grain * n)[..., None]
        light = float(paper.get('light', 0.0))
        if light:
            xx = np.arange(self.W, dtype=np.float32) / self.W
            self.rgb *= (1 + light * (0.5 - xx))[None, :, None]
        return np.clip(self.rgb, 0, 255).astype(np.uint8), np.clip(self.a * 255, 0, 255).astype(np.uint8)


def run(recipe_path, out_path, check_path=None):
    rec = json.load(open(recipe_path, encoding='utf-8'))
    cv = rec['canvas']
    R = Raster(cv['w'], cv['h'], cv.get('ss', 4))
    for s in rec['shapes']:
        R.draw(s)
    rgb, a = R.finish(rec.get('paper', {}))
    out = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGRA)
    out[..., 3] = a
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    cv2.imencode('.png', out)[1].tofile(out_path)
    info = {'out': out_path, 'size': [R.W, R.H], 'bbox_alpha>8': None}
    ys, xs = np.nonzero(a > 8)
    if len(xs):
        info['bbox_alpha>8'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    if check_path:   # 校验图：上蓝下暖的底 + 控制点
        yy = np.linspace(0, 1, R.H, dtype=np.float32)[:, None, None]
        bg = np.array([186, 222, 238], np.float32) * (1 - yy) + np.array([246, 236, 210], np.float32) * yy
        comp = rgb * (a[..., None] / 255.0) + bg * (1 - a[..., None] / 255.0)
        vis = cv2.cvtColor(comp.astype(np.uint8), cv2.COLOR_RGB2BGR)
        for s in rec['shapes']:
            for p in ([s['pts']] if 'pts' in s else [q['pts'] for q in s.get('parts', []) if 'pts' in q]):
                for x, y in p:
                    cv2.circle(vis, (int(x), int(y)), 2, (0, 0, 255), -1)
        sc = max(1.0, 700.0 / R.H)
        if sc != 1.0:
            vis = cv2.resize(vis, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC)
        cv2.imencode('.jpg', vis, [cv2.IMWRITE_JPEG_QUALITY, 90])[1].tofile(check_path)
    return info


def main():
    sys.stdout.reconfigure(encoding='utf-8') if hasattr(sys.stdout, 'reconfigure') else None
    ap = argparse.ArgumentParser(description='矢量抽象纸雕渲染器')
    ap.add_argument('recipe')
    ap.add_argument('--out', required=True)
    ap.add_argument('--check', default=None)
    a = ap.parse_args()
    print(json.dumps(run(a.recipe, a.out, a.check), ensure_ascii=False))


if __name__ == '__main__':
    main()
