#!/usr/bin/env python3
"""
折行 2026 · BONUS ② 社媒 3:4 组图合成器

产出（均为新增文件，不改动任何原素材 PNG）：
  prototype/social/social-grid-3x4-cities.png        三城停留态三联图（京/渝/杭 p=0.48）
  prototype/social/social-grid-3x4-beforeafter.png   同城同层位 Before/After 对比
  prototype/social/social-grid-3x4-sharecard.png     分享卡尾页（年度旅人称号）3:4 版式

画布 1080 x 1440（3:4），配色严格取自 prototype/longscroll.html 的 CSS 变量：
  --paper #F7F1E3 / --paper-card #FDFBF5 / --ink #1F1C18 / --ink-2 #595248
  --ink-3 #8C8375 / --stamp #C83E2B / --line rgba(31,28,24,0.10)
"""
import math
import pathlib
import re

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROTO = ROOT / "prototype"
STILLS = ROOT / ".work" / "stills"
OUTDIR = PROTO / "social"

W, H = 1080, 1440
PAPER = (247, 241, 227)
PAPER_CARD = (253, 251, 245)
INK = (31, 28, 24)
INK2 = (89, 82, 72)
INK3 = (140, 131, 117)
STAMP = (200, 62, 43)
LINE = (31, 28, 24, 26)

FDIR = pathlib.Path(r"C:\Windows\Fonts")
UFDIR = pathlib.Path(r"C:\Users\chenziyu\AppData\Local\Microsoft\Windows\Fonts")


def font(path, size):
    for base in (UFDIR, FDIR):
        p = base / path
        if p.exists():
            return ImageFont.truetype(str(p), size)
    raise FileNotFoundError(path)


SERIF_B = lambda s: font("SourceHanSerifSC-Bold.otf", s)
SERIF = lambda s: font("SourceHanSerifSC-Regular.otf", s)
SANS = lambda s: font("SourceHanSansSC-Regular.otf", s)
SANS_M = lambda s: font("SourceHanSansSC-Medium.otf", s)
MONO = lambda s: font("consola.ttf", s)


def paper_bg(w=W, h=H):
    """纸底 + 类 feTurbulence 颗粒（对齐 .outro-bg::after 的 5% multiply 噪点）。"""
    base = Image.new("RGB", (w, h), PAPER)
    rng = np.random.default_rng(20261217)
    small = rng.integers(118, 138, size=(180, 180), dtype=np.uint8)
    noise = Image.fromarray(small, "L").resize((w, h), Image.BILINEAR)
    arr = np.asarray(base, dtype=np.float32)
    n = (np.asarray(noise, dtype=np.float32) - 128.0) * 0.05
    arr = np.clip(arr + n[:, :, None], 0, 255).astype(np.uint8)
    return Image.fromarray(arr, "RGB")


def text(d, xy, s, f, fill, anchor="la"):
    d.text(xy, s, font=f, fill=fill, anchor=anchor)


def wrap(s, f, max_w):
    lines, cur = [], ""
    for ch in s:
        if ch == "\n":
            lines.append(cur); cur = ""; continue
        t = cur + ch
        if f.getlength(t) > max_w and cur:
            lines.append(cur); cur = ch
        else:
            cur = t
    if cur:
        lines.append(cur)
    return lines


def para(d, xy, s, f, fill, max_w, lh):
    x, y = xy
    for i, ln in enumerate(wrap(s, f, max_w)):
        d.text((x, y + i * lh), ln, font=f, fill=fill)
    return y + len(wrap(s, f, max_w)) * lh


def fit(img, box):
    """等比缩放并居中放入 box=(x,y,w,h)，返回贴图与实际尺寸。"""
    x, y, bw, bh = box
    s = min(bw / img.width, bh / img.height)
    nw, nh = max(1, int(img.width * s)), max(1, int(img.height * s))
    r = img.resize((nw, nh), Image.LANCZOS)
    return r, (x + (bw - nw) // 2, y + (bh - nh) // 2)


def shadow_card(canvas, box, radius=6, blur=10, alpha=34, fill=PAPER_CARD, border=True):
    x, y, w, h = box
    sh = Image.new("L", canvas.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([x, y + 5, x + w, y + h + 5], radius, fill=alpha)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.paste(Image.new("RGB", canvas.size, (120, 108, 88)), (0, 0), sh)
    card = Image.new("RGBA", (w, h), fill + (255,))
    canvas.paste(card, (x, y), card)
    if border:
        ImageDraw.Draw(canvas).rectangle([x, y, x + w - 1, y + h - 1], outline=LINE, width=1)


def parse_cities():
    src = (PROTO / "cities-data.js").read_text(encoding="utf-8")
    cities = {}
    for m in re.finditer(
            r"id:\s*'([a-z]+)',\s*nameZh:\s*'([^']+)',\s*iata:\s*'([^']+)',\s*coords:\s*'([^']+)'",
            src):
        cid, zh, iata, coords = m.groups()
        tail = src[m.end():m.end() + 260]
        cm = re.search(r"color:\s*'(#[0-9A-Fa-f]{6})'", tail)
        cities[cid] = {"zh": zh, "iata": iata, "coords": coords,
                       "color": cm.group(1) if cm else "#8C8375"}
    return cities


def topbar(d, right="MODE A · 四季折痕"):
    text(d, (44, 50), "折行 2026 · 年度旅行纸卷", SANS(21), INK2)
    text(d, (W - 44, 50), right, SANS(20), INK3, anchor="ra")


def accent(d, y=214, x=44, w=96, h=5):
    d.rectangle([x, y, x + w, y + h], fill=STAMP)


def hairline(d, y, x0=44, x1=W - 44):
    d.line([(x0, y), (x1, y)], fill=LINE, width=1)


def footer(d, note):
    hairline(d, 1348)
    text(d, (44, 1366), note, SANS(17), INK3)
    text(d, (W - 44, 1366), "折行 ZHEXING · BONUS ②", MONO(15), INK3, anchor="ra")


# ---------------------------------------------------------------- ① 三联图
def build_cities():
    C = parse_cities()
    canvas = paper_bg()
    d = ImageDraw.Draw(canvas)
    topbar(d)
    text(d, (44, 92), "三城停留态", SERIF_B(58), INK)
    text(d, (44, 168), "p = 0.48 停留阅读区  ｜  视口 390 × 844  ｜  主锚点落定 y = 322px",
         SANS(18), INK2)
    accent(d)

    picks = [("hangzhou", "01"), ("beijing", "02"), ("chongqing", "03")]
    metrics = {"hangzhou": ("14.8 km", "环西湖骑行 · 06:10 独自走过还没醒来的断桥"),
               "beijing": ("18,420 步", "日均步数 · 在祈年殿前等过午后 15:00 的斜光"),
               "chongqing": ("31,420 步", "05.02 单日暴走 · 导航第 3 次说已到达")}
    pw, gap, px0, py = 313, 26, 44, 252
    ph = int(pw * 2532 / 1170)
    for i, (cid, idx) in enumerate(picks):
        x = px0 + i * (pw + gap)
        shot = Image.open(STILLS / f"city_{cid}_p0.48.jpg").convert("RGB")
        panel, pos = fit(shot, (x, py, pw, ph))
        canvas.paste(panel, pos)
        d.rectangle([x, py, x + pw - 1, py + ph - 1], outline=LINE, width=1)
        c = C[cid]
        text(d, (x, py + ph + 16), f"{idx} / 15", MONO(16), INK3)
        text(d, (x, py + ph + 38), c["zh"], SERIF_B(36), INK)
        text(d, (x, py + ph + 92), f"{c['iata']} · {c['coords']}", MONO(14), INK3)
        m, note = metrics[cid]
        text(d, (x, py + ph + 120), m, SANS_M(27), STAMP)
        para(d, (x, py + ph + 162), note, SANS(15), INK2, pw, 24)

    hairline(d, 1178)
    text(d, (44, 1200), "15 城 · 23,860 km · 全年 684,200 步", SERIF_B(27), INK)
    names = "杭州 · 北京 · 重庆 · 上海 · 成都 · 西安 · 广州 · 南京 · 长沙 · 深圳 · 武汉 · 昆明 · 厦门 · 哈尔滨 · 三亚"
    para(d, (44, 1250), names, SANS(16), INK3, W - 88, 26)
    footer(d, "折行 2026 · 营销设计赛道 MKT-2 年度旅行报告")
    out = OUTDIR / "social-grid-3x4-cities.png"
    canvas.save(out)
    return out


# ------------------------------------------------------------- ② Before/After
def build_beforeafter():
    canvas = paper_bg()
    d = ImageDraw.Draw(canvas)
    topbar(d, "素材版本留痕")
    text(d, (44, 92), "改造前后对比", SERIF_B(56), INK)
    text(d, (44, 166), "同一城市 · 同一层位 · 剪纸重绘迭代  ｜  原素材零覆盖，版本号递增留痕",
         SANS(18), INK2)
    accent(d)

    rows = [
        ("上海", "L1 远层 · 陆家嘴天际线",
         ("prototype/assets/cities/shanghai/l1_far.png", "l1_far.png"),
         ("prototype/assets/cities/shanghai/l1_far_v5.png", "l1_far_v5.png")),
        ("深圳", "L4 主锚点 · 平安金融中心",
         ("prototype/assets/cities/shenzhen/l4_hero.png", "l4_hero.png"),
         ("prototype/assets/cities/shenzhen/l4_hero_v3.png", "l4_hero_v3.png")),
    ]
    cw = (W - 88 - 26) // 2
    ch = 400
    for r, (city, layer, before, after) in enumerate(rows):
        y = 250 + r * 512
        text(d, (44, y), f"{city} · {layer}", SANS_M(23), INK)
        d.rectangle([44, y + 32, 48, y + 62], fill=STAMP)
        for k, (path, name) in enumerate((before, after)):
            cx = 44 + k * (cw + 26)
            cy = y + 44
            shadow_card(canvas, (cx, cy, cw, ch))
            art = Image.open(ROOT / path).convert("RGBA")
            fitted, pos = fit(art, (cx + 14, cy + 14, cw - 28, ch - 28))
            canvas.paste(fitted, pos, fitted)
            tag = "BEFORE" if k == 0 else "AFTER"
            tagcol = INK3 if k == 0 else STAMP
            tw = d.textlength(tag, font=MONO(15)) + 22
            d.rounded_rectangle([cx + 14, cy + 14, cx + 14 + tw, cy + 44], 4,
                                fill=(255, 255, 255, 225))
            text(d, (cx + 25, cy + 22), tag, MONO(15), tagcol)
            meta = f"{tag}  {name}  ({art.width}×{art.height})"
            text(d, (cx, cy + ch + 12), meta, MONO(14), INK2)

    hairline(d, 1258)
    para(d, (44, 1282),
         "v3 起改走「照片派生剪纸」路线：色相更淡、细节更密（深圳平安塔由平涂转为密织网面）。"
         "全部对比图为新增合成文件，prototype/assets/ 下的原始 PNG 未被覆盖或改写；"
         "新版本按 _v2 / _v3 递增命名，当前引用版本可在 prototype/cities-data.js 查回。",
         SANS(16), INK2, W - 88, 26)
    footer(d, "折行 2026 · 同城同层位迭代留痕")
    out = OUTDIR / "social-grid-3x4-beforeafter.png"
    canvas.save(out)
    return out


# ------------------------------------------------------------- ③ 分享卡尾页
def build_sharecard():
    C = parse_cities()
    canvas = paper_bg()
    d = ImageDraw.Draw(canvas)
    topbar(d, "MODE A · 四季折痕全量结语")
    text(d, (44, 92), "尾页 · 年度旅人称号", SERIF_B(50), INK)
    text(d, (44, 162), "有人替你记得这一年  ｜  15 城邮票墙  ｜  下一站 → 敦煌",
         SANS(18), INK2)
    accent(d)

    page = Image.open(STILLS / "outro_sharecard.jpg").convert("RGB")
    ph = 1080
    pw = int(ph * page.width / page.height)
    fitted, pos = fit(page, (44, 248, pw, ph))
    canvas.paste(fitted, pos)
    d.rectangle([pos[0], pos[1], pos[0] + fitted.width - 1, pos[1] + fitted.height - 1],
                outline=LINE, width=1)

    rx = 44 + pw + 34
    rw = W - 44 - rx
    text(d, (rx, 252), "2026 年度旅人称号", SANS(17), INK3)
    text(d, (rx, 282), "临门起飞型 P 人", SERIF_B(40), STAMP)
    para(d, (rx, 342), "平均提前 2.4 天订票 · 6 次 24h 内说走就走", SANS(17), INK2, rw, 28)
    hairline(d, 428, rx, W - 44)
    text(d, (rx, 448), "15 城 · 23,860 km", SERIF_B(32), INK)
    text(d, (rx, 496), "林川的 2026 折行纸卷 · 48 天 / 36 晚", SANS(15), INK3)

    order = ["hangzhou", "beijing", "chongqing", "shanghai", "chengdu", "xian",
             "guangzhou", "nanjing", "changsha", "shenzhen", "wuhan", "kunming",
             "xiamen", "harbin", "sanya"]
    for i, cid in enumerate(order):
        x = rx
        y = 552 + i * 45
        c = C[cid]
        d.ellipse([x, y + 7, x + 11, y + 18], fill=c["color"])
        text(d, (x + 22, y + 3), f"{i+1:02d}", MONO(15), INK3)
        text(d, (x + 62, y + 1), c["zh"], SANS_M(19), INK)
        text(d, (x + rw, y + 5), c["iata"], MONO(14), INK3, anchor="ra")

    text(d, (rx, 1256), "2027 下一站 → 敦煌", SERIF_B(30), STAMP)
    text(d, (rx, 1302), "收到 2027 新行程后 · 48 天 / 36 晚", SANS(15), INK3)
    footer(d, "分享卡尾页 · 15 城连续纸卷落款")
    out = OUTDIR / "social-grid-3x4-sharecard.png"
    canvas.save(out)
    return out


def main():
    OUTDIR.mkdir(parents=True, exist_ok=True)
    for fn in (build_cities, build_beforeafter, build_sharecard):
        p = fn()
        im = Image.open(p)
        print(f"[ok] {p.relative_to(ROOT)}  {im.size}  ratio={im.width/im.height:.4f}")


if __name__ == "__main__":
    main()
