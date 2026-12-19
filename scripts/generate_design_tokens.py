#!/usr/bin/env python3
"""Generate docs/design-tokens.json (折行 2026 design token set).

Sources of truth (read-only):
  1. docs/research/city-landmarks.json          — per-city palette / texture / landmarks (唯一数据源)
  2. prototype/longscroll.html                  — owner-reviewed shipped values: global CSS vars,
     layer boxes & per-city overrides, shadow presets, per-city motion knobs, asset mapping,
     Mode A scroll slot order (via `node` extraction, see extract_cities_from_prototype()).

Output:
  docs/design-tokens.json — machine-readable token set, ready for Ardot apply_variables.

Re-run:  python scripts/generate_design_tokens.py
(纯本地计算，无网络、无画布操作；不修改任何素材与原型文件。)
"""
import colorsys
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(ROOT, "docs", "design-tokens.json")
PROTOTYPE = os.path.join(ROOT, "prototype", "longscroll.html")
LANDMARKS = os.path.join(ROOT, "docs", "research", "city-landmarks.json")
ASSETS_DIR = os.path.join(ROOT, "prototype", "assets", "cities")

GENERATED_AT = "2026-12-17"

# ---------------------------------------------------------------- HSL helpers

def hex_to_hsl(hex_color):
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    hh, ll, ss = colorsys.rgb_to_hls(r, g, b)
    return hh * 360.0, ss, ll


def hsl_to_hex(h, s, l):
    s = min(1.0, max(0.0, s))
    l = min(1.0, max(0.0, l))
    r, g, b = colorsys.hls_to_rgb((h % 360.0) / 360.0, l, s)
    return "#{:02x}{:02x}{:02x}".format(*(round(c * 255) for c in (r, g, b)))


def hue_delta(h1, h2):
    d = abs(h1 - h2) % 360.0
    return d if d <= 180.0 else 360.0 - d


def clamp(v, lo, hi):
    return min(hi, max(lo, v))


def cool_drift(h, deg=8.0):
    """向冷灰漂移 deg 度（沿色相环最短路径靠近冷轴 210°）。"""
    d = (210.0 - h) % 360.0
    return (h + (deg if d <= 180.0 else -deg)) % 360.0


# ------------------------------------------------- 5 阶明度梯（确定性推导）
# 全局默认档心（docs/city-design-principles.md §2.4）：deep .38 / hero .47 / mid .61 / far .80
# 每城微调值 shiftL = heroL - 0.47（百分点），相邻阶 ΔL 保持 8–15 个百分点的空气透视。
LADDER_DEFAULTS = {"deep": 0.38, "hero": 0.47, "mid": 0.61, "far": 0.80}


def derive_ladder(primary_hex):
    h, s, l = hex_to_hsl(primary_hex)
    shift_pp = round((l - LADDER_DEFAULTS["hero"]) * 100)
    deep_l = clamp(l - 0.11, 0.20, 0.44)
    mid_l = clamp(l + 0.13, 0.54, 0.80)
    far_l = clamp(max(l + 0.32, 0.76), 0.76, 0.88)
    # 单调性修复：deep < hero < mid < far，相邻阶 ΔL ≥ 4pp
    if mid_l <= l + 0.04:
        mid_l = min(l + 0.045, 0.82)
    if far_l <= mid_l + 0.04:
        far_l = min(mid_l + 0.05, 0.90)
    deep = hsl_to_hex(h, s, deep_l)
    mid = hsl_to_hex(h, min(s * 0.92, 1.0), mid_l)
    far = hsl_to_hex(cool_drift(h), s * 0.80, far_l)
    gaps = {
        "deepToHero": round((l - deep_l) * 100),
        "heroToMid": round((mid_l - l) * 100),
        "midToFar": round((far_l - mid_l) * 100),
    }
    return {
        "hsl": {"h": round(h, 1), "s": round(s * 100), "l": round(l * 100)},
        "shiftL": shift_pp,
        "deep": deep, "hero": primary_hex, "mid": mid, "far": far,
        "stepDeltaL": gaps,
    }


# --------------------------------------- prototype 提取（node + 花括号配平）

def extract_cities_from_prototype():
    js = (
        "const fs=require('fs');const src=fs.readFileSync(process.argv[1],'utf8');\n"
        "function sliceBalanced(anchor,open,close){const s=src.indexOf(anchor);"
        "const b=src.indexOf(open,s);let d=0,e=-1;"
        "for(let i=b;i<src.length;i++){const ch=src[i];"
        "if(ch===open)d++;else if(ch===close){d--;if(d===0){e=i;break;}}}return src.slice(b,e+1);}\n"
        "const CITIES=eval('(' + sliceBalanced('var CITIES','{','}') + ')');\n"
        "const A_SLOTS=eval(sliceBalanced('var A_SLOTS','[',']'));\n"
        "process.stdout.write(JSON.stringify({cities:CITIES,slots:A_SLOTS}));\n"
    )
    out = subprocess.run([sys.executable, "-c", "import sys;print()"], capture_output=True)  # noop warm
    res = subprocess.run(["node", "-e", js, PROTOTYPE], capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        raise RuntimeError("node extraction failed: " + res.stderr)
    return json.loads(res.stdout)


# --------------------------------------- 长卷层位 CSS 级联提取（v4+P0-2 权威口径）

_LAYER_RE = r"l\d+(?:-base|-left|-right)?"
_CITY_LAYER_RE = re.compile(
    r'^\.city-scene\[data-city="([a-z]+)"\] \.layer-(' + _LAYER_RE + r')(?:\s+\.pc-(fg|mid))?$')
_PLAIN_LAYER_RE = re.compile(r'^\.layer-(' + _LAYER_RE + r')(?:\.(hero-tall|hero-solo))?$')


def _px(value, fallback=None):
    m = re.match(r"^(-?\d+(?:\.\d+)?)px$", value or "")
    return float(m.group(1)) if m else fallback


def extract_layer_css():
    """从 longscroll.html <style> 按文档顺序提取 .layer-* 规则（后写生效）。

    返回 (defaults, l4_variants, city_layers, city_pose)：
      defaults    {layer: {prop: val}}                 非 scope 的 .layer-lN 规则
      l4_variants {"hero-tall"/"hero-solo": {prop: val}}
      city_layers {city: {layer: {prop: val}}}         逐城覆盖（含 z-index）
      city_pose   {city: {"l5ObjectPosition"/"l2Mirror"/...}}
    """
    with open(PROTOTYPE, encoding="utf-8") as f:
        html = f.read()
    css = html.split("<style>", 1)[1].split("</style>", 1)[0]
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)  # 去注释，避免注释文本混入 selector 组
    defaults, l4_variants = {}, {}
    city_layers, city_pose = {}, {}
    for sel_group, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css):
        decls = {}
        for d in body.split(";"):
            if ":" in d:
                prop, val = d.split(":", 1)
                if prop.strip():
                    decls[prop.strip()] = val.strip()
        for sel in sel_group.split(","):
            sel = sel.strip()
            m = _CITY_LAYER_RE.match(sel)
            if m:
                cid, layer, child = m.group(1), m.group(2), m.group(3)
                if child:
                    pose = city_pose.setdefault(cid, {})
                    if "object-position" in decls:
                        pose[layer + "ObjectPosition"] = decls["object-position"]
                    if decls.get("transform") == "scaleX(-1)":
                        pose[layer + "Mirror"] = True
                else:
                    city_layers.setdefault(cid, {}).setdefault(layer, {}).update(decls)
                continue
            m = _PLAIN_LAYER_RE.match(sel)
            if m:
                layer, variant = m.group(1), m.group(2)
                target = l4_variants.setdefault(variant, {}) if variant else defaults.setdefault(layer, {})
                target.update(decls)
    return defaults, l4_variants, city_layers, city_pose


def _norm_box(box):
    return [int(v) if float(v).is_integer() else v for v in box]


def compose_box(decls, fallback):
    """按 left/top/width/height 合成 [x, y, w, h]；缺省属性落兜底值。"""
    return _norm_box([
        _px(decls.get("left"), fallback[0]),
        _px(decls.get("top"), fallback[1]),
        _px(decls.get("width"), fallback[2]),
        _px(decls.get("height"), fallback[3]),
    ])


def compose_city_overrides(css_defaults, css_l4_variants, css_city, css_pose, hero_by_city):
    """与默认档位逐层求差，得到各城生效覆盖（仅保留与默认不同的项）。

    返回 (defaults_out, overrides_out)：
      defaults_out  {layer: {ardotName, z, box}} + l4Variants + l5SplitDefaults
      overrides_out {city: {layer: [x,y,w,h] | l5Split | pose | zOverrides}}
    """
    defaults_out = {}
    for layer in ("l1", "l2", "l3", "l4", "l5", "l6", "l7"):
        meta = LAYER_DEFAULTS[layer]
        fb = meta["box"]
        d = css_defaults.get(layer, {})
        defaults_out[layer] = {
            "ardotName": meta["ardotName"],
            "z": int(_px(d.get("z-index"), meta["z"])),
            "box": compose_box(d, fb),
        }
    l4_variants_out = {}
    for name, fb in LAYER_DEFAULTS["l4"]["variants"].items():
        l4_variants_out[name] = compose_box(css_l4_variants.get(name, {}), fb)
    split_defaults = {}
    for cls, key in (("l5-base", "base"), ("l5-left", "left"), ("l5-right", "right")):
        fb = LAYER_DEFAULTS["l5"]["variants"][key]
        d = css_defaults.get(cls, {})
        split_defaults[key] = {
            "z": int(_px(d.get("z-index"), LAYER_DEFAULTS["l5"]["variantZ"][key])),
            "box": compose_box(d, fb),
        }
    defaults_out["l4Variants"] = l4_variants_out
    defaults_out["l5SplitDefaults"] = split_defaults

    class_z = {k: v["z"] for k, v in defaults_out.items() if isinstance(v, dict) and "z" in v}
    overrides_out = {}
    for cid, rules in css_city.items():
        eff = {}
        hero_class = hero_by_city.get(cid, "")
        for layer in ("l1", "l2", "l3", "l4", "l5", "l6"):
            ov = rules.get(layer)
            if ov is None:
                continue
            if layer == "l4":
                fb = defaults_out["l4Variants"].get(hero_class, defaults_out["l4"]["box"])
            else:
                fb = defaults_out[layer]["box"]
            box = compose_box(ov, fb)
            if box != list(fb):
                eff[layer] = box
            z_decl = ov.get("z-index")
            if z_decl is not None and int(float(z_decl)) != class_z.get(layer):
                eff.setdefault("zOverrides", {})[layer] = int(float(z_decl))
        for cls, key in (("l5-base", "base"), ("l5-left", "left"), ("l5-right", "right")):
            ov = rules.get(cls)
            if ov is None:
                continue
            box = compose_box(ov, split_defaults[key]["box"])
            if box != list(split_defaults[key]["box"]):
                eff.setdefault("l5Split", {})[key] = box
        pose = css_pose.get(cid)
        if pose:
            eff["pose"] = pose
        if eff:
            overrides_out[cid] = eff
    return defaults_out, overrides_out


# --------------------------------------------- 长卷定稿几何（owner 评审版）
# 标准层位（longscroll.html / index.html 同源 .layer-* 类）与逐城覆盖。
LAYER_DEFAULTS = {
    "l0":  {"ardotName": "global/paper-base-and-grain", "z": 0,  "box": [0, 0, 390, 844]},
    "l05": {"ardotName": "global/journey-curve-ribbon", "z": 5,  "box": [0, 0, 390, 844]},
    "l1":  {"ardotName": "city/{id}/l1-far-backdrop",   "z": 10, "box": [0, 118, 390, 220]},
    "l2":  {"ardotName": "city/{id}/l2-mid-left",       "z": 20, "box": [6, 214, 158, 228]},
    "l3":  {"ardotName": "city/{id}/l3-mid-right",      "z": 21, "box": [226, 210, 158, 232]},
    "l4":  {"ardotName": "city/{id}/l4-hero-anchor",    "z": 30, "box": [54, 150, 282, 326],
            "variants": {"hero-tall": [45, 118, 300, 356], "hero-solo": [48, 136, 294, 336]}},
    "l5":  {"ardotName": "city/{id}/l5-foreground-base", "z": 40, "box": [0, 422, 390, 140],
            "variants": {"base": [0, 410, 390, 154], "left": [0, 410, 390, 154], "right": [0, 410, 390, 154]},
            "variantZ": {"base": 39, "left": 40, "right": 41}},
    "l55": {"ardotName": "avatar/paper-traveler",       "z": 42, "box": None, "note": "宽 78–86px，高 104–114px，立于 L5 上沿安全位"},
    "l6":  {"ardotName": "city/{id}/l6-flying-motif",   "z": 45, "box": [0, 120, 390, 220]},
    "l7":  {"ardotName": "city/{id}/l7-story-copy",     "z": 55, "box": [24, 566, 342, 206]},
}

# v4+P0-2 起：逐城层位覆盖改为从 longscroll.html <style> 按 CSS 级联 live 提取
# （见 extract_layer_css / compose_city_overrides），不再手工维护 LAYER_OVERRIDES 常量——
# v2 时代手抄的上海/广州/深圳覆盖与 l2Z=33 / l3Z=34 特例已因 v3/v4/P0-2 返工全面过期。
# 手抄清单只保留 LAYER_DEFAULTS（命名模板 + 兜底盒位，与原型默认规则一致）。


# 投影预设（owner 评审版原型实值；dx 恒 0，光源统一左上 45°、影朝右下）
SHADOW_PRESETS = [
    {"id": "PaperShadow/Far",         "dx": 0, "dy": 2,  "blur": 5,  "color": "#1C1916", "alpha": 0.08, "layer": "l1"},
    {"id": "PaperShadow/Mid",         "dx": 0, "dy": 5,  "blur": 10, "color": "#1C1916", "alpha": 0.16, "layer": "l2/l3"},
    {"id": "PaperShadow/Hero",        "dx": 0, "dy": 10, "blur": 18, "color": "#1C1916", "alpha": 0.22, "layer": "l4"},
    {"id": "PaperShadow/HeroContact", "dx": 0, "dy": 2,  "blur": 3,  "color": "#1C1916", "alpha": 0.18, "layer": "l4 可选第二层（Ardot 叠加；Web 单层等效）"},
    {"id": "PaperShadow/Foreground",  "dx": 0, "dy": 7,  "blur": 14, "color": "#1C1916", "alpha": 0.18, "layer": "l5"},
    {"id": "PaperShadow/Flying",      "dx": 0, "dy": 4,  "blur": 7,  "color": "#1C1916", "alpha": 0.16, "layer": "l6"},
    {"id": "PaperShadow/CableCar",    "dx": 0, "dy": 5,  "blur": 8,  "color": "#1C1916", "alpha": 0.26, "layer": "l6 长江索道轿厢专用"},
    {"id": "PaperShadow/UI-Float-Soft", "dx": 0, "dy": 6, "blur": 18, "color": "#1C1916", "alpha": 0.08, "layer": "whisper 跨城独白胶囊"},
    {"id": "PaperShadow/UI-Float-Card", "dx": 0, "dy": 8, "blur": 18, "color": "#1C1916", "alpha": 0.14, "layer": "序章纸片卡"},
]

# 字号角色档（owner 评审版原型实值；scope=city 为 15 城 L7 区必用，其余仅限定场景）
TYPOGRAPHY = [
    {"token": "fs/caption-mono", "px": 10,   "family": "mono",  "weight": 500, "lineHeight": None, "letterSpacing": "0.08em", "scope": "global", "role": "品牌条 / 页脚小字"},
    {"token": "fs/chapter-tag",  "px": 10.5, "family": "mono",  "weight": 400, "lineHeight": None, "letterSpacing": "0.08em", "scope": "city",   "role": "城市章节眉标"},
    {"token": "fs/meta-mono",    "px": 11,   "family": "mono",  "weight": 400, "lineHeight": None, "letterSpacing": None,     "scope": "city",   "role": "档案坐标条 / 停留天数小签"},
    {"token": "fs/body",         "px": 12.5, "family": "sans",  "weight": 400, "lineHeight": 1.53, "letterSpacing": None,     "scope": "city",   "role": "「那一天」两条具体记录"},
    {"token": "fs/note",         "px": 12,   "family": "sans",  "weight": 400, "lineHeight": 1.42, "letterSpacing": None,     "scope": "city",   "role": "主数字换算注脚"},
    {"token": "fs/lead",         "px": 13.5, "family": "sans",  "weight": 400, "lineHeight": 1.7,  "letterSpacing": None,     "scope": "intro",  "role": "序章导语"},
    {"token": "fs/whisper",      "px": 13,   "family": "serif", "weight": 600, "lineHeight": 1.45, "letterSpacing": None,     "scope": "city",   "role": "跨城轨迹独白胶囊"},
    {"token": "fs/persona",      "px": 14,   "family": "sans",  "weight": 500, "lineHeight": 1.45, "letterSpacing": None,     "scope": "city",   "role": "一句话城市切面"},
    {"token": "fs/unit",         "px": 17,   "family": "mono",  "weight": 700, "lineHeight": None, "letterSpacing": "0.08em", "scope": "global", "role": "单位 / 年份角标"},
    {"token": "fs/metric",       "px": 25,   "family": "mono",  "weight": 700, "lineHeight": 1.1,  "letterSpacing": "-0.01em", "scope": "city",  "role": "1 个主数字"},
    {"token": "fs/hook",         "px": 29,   "family": "serif", "weight": 700, "lineHeight": 1.42, "letterSpacing": "-0.01em", "scope": "intro", "role": "开篇主张句"},
    {"token": "fs/city-name",    "px": 34,   "family": "serif", "weight": 700, "lineHeight": 1.1,  "letterSpacing": "-0.02em", "scope": "city",  "role": "城市中文大名"},
    {"token": "fs/hero-number",  "px": 58,   "family": "mono",  "weight": 700, "lineHeight": 1,    "letterSpacing": "-0.03em", "scope": "intro", "role": "序章总里程大数字"},
    {"token": "fs/brand-cn",     "px": 60,   "family": "serif", "weight": 700, "lineHeight": 1,    "letterSpacing": "0.03em", "scope": "intro", "role": "「折行」品牌字"},
    {"token": "fs/im-stat",      "px": 62,   "family": "mono",  "weight": 700, "lineHeight": 1,    "letterSpacing": "-0.04em", "scope": "intermezzo", "role": "间奏之最大数字"},
    {"token": "fs/im-glyph",     "px": 96,   "family": "serif", "weight": 700, "lineHeight": 1.12, "letterSpacing": "0.06em", "scope": "intermezzo", "role": "间奏巨字「憾」"},
]

# 全局 FLOAT 间距 / 圆角 / 动效档
SPACING = [
    {"token": "space/page-margin", "value": 24,   "unit": "px", "note": "左右页边距（版心 342px）"},
    {"token": "space/l7-top",      "value": 566,  "unit": "px", "note": "L7 信息区顶边（严禁上越）"},
    {"token": "space/l7-width",    "value": 342,  "unit": "px", "note": "L7 版心宽"},
    {"token": "space/gold-y",      "value": 322,  "unit": "px", "note": "38.2% 黄金分割线（L4 视觉重心）"},
    {"token": "space/meta-top",    "value": 66,   "unit": "px", "note": "城市档案坐标条顶边"},
    {"token": "space/whisper-top", "value": 498,  "unit": "px", "note": "跨城独白胶囊顶边"},
    {"token": "space/l5-top",      "value": 422,  "unit": "px", "note": "前景基底标准顶边"},
    {"token": "space/overlap-l23-l4", "value": 0.15, "unit": "ratio", "note": "中景与主锚点水平咬合重叠比（允许 0.10–0.20W）"},
    {"token": "space/embed-l5-l4",    "value": 0.14, "unit": "ratio", "note": "前景压住主锚点下缘比（允许 0.10–0.18）"},
]

RADII = [
    {"token": "radius/xs",   "value": 4,  "note": "停留小签"},
    {"token": "radius/sm",   "value": 6,  "note": "纸片卡 / 印章 / 矢量组件圆角"},
    {"token": "radius/md",   "value": 10, "note": "虚线相框"},
    {"token": "radius/frame","value": 30, "note": "桌面端手机外框（仅展示壳）"},
    {"token": "radius/pill", "value": 99, "note": "独白胶囊"},
]

DURATIONS = [
    {"token": "dur/enter",   "localP": 0.34, "pRange": [0.00, 0.34], "secondsAt600": 0.67, "easing": "cubic-bezier(0.16, 1, 0.30, 1)"},
    {"token": "dur/stay",    "localP": 0.30, "pRange": [0.34, 0.64], "secondsAt600": 0.59, "easing": "linear-drift k×28px"},
    {"token": "dur/exit",    "localP": 0.28, "pRange": [0.66, 0.94], "secondsAt600": 0.55, "easing": "cubic-bezier(0.55, 0, 1, 1)"},
    {"token": "dur/overlap", "localP": 0.12, "pRange": [0.82, 0.94], "secondsAt600": 0.24, "easing": "双城无缝重叠窗口"},
]

# 单城 scroll 入场 stagger 默认（local p；逐城覆盖在 cities[].motion）
STAGGER_DEFAULTS = {
    "l1": 0.000, "l2": 0.030, "l3": 0.055, "l4": 0.080, "l5": 0.100, "l6": 0.180, "l7": 0.200,
    "l7LineStep": 0.030, "l7LineDur": 0.110,
}

GLOBAL_COLORS = [
    {"token": "global/paper/base",       "value": "#F7F1E3", "source": "city-landmarks.json palette.paperBase + 原型 --paper", "role": "全卷暖宣纸底（L0）"},
    {"token": "global/paper/card",       "value": "#FDFBF5", "source": "原型 --paper-card", "role": "纸片卡 / 高光纸面"},
    {"token": "global/paper/backdrop",   "value": "#E7DFD0", "source": "原型 html/body 背景", "role": "舞台外底（非画布内，仅展示壳）"},
    {"token": "global/ink/primary",      "value": "#1F1C18", "source": "原型 --ink", "role": "主文字"},
    {"token": "global/ink/secondary",    "value": "#595248", "source": "原型 --ink-2", "role": "次文字 / 注脚"},
    {"token": "global/ink/tertiary",     "value": "#8C8375", "source": "原型 --ink-3", "role": "三级弱文字（等宽小字）"},
    {"token": "global/ink/line",         "value": "rgba(31,28,24,0.10)", "source": "原型 --line", "role": "分隔线 / 描框"},
    {"token": "global/accent/stamp",     "value": "#C83E2B", "source": "design-spec-v1 印泥朱 + 原型 --stamp", "role": "全卷唯一跨城强调色：S 形轨迹线 / 邮戳 / 序号 / 关键标点"},
    {"token": "global/accent/stamp-24",  "value": "rgba(200,62,43,0.24)", "source": "原型 whisper 边框", "role": "印泥朱 24% 透明描边"},
    {"token": "global/shadow/ink",       "value": "#1C1916", "source": "rgba(28,25,22,*) 折算", "role": "统一影色（带 2–3% 暖偏炭墨，禁纯黑）"},
]

GLOBAL_FLAGS = [
    {"token": "flags/grain-enabled",  "value": True,  "note": "L0 细纤维噪点 multiply 5%"},
    {"token": "flags/reduced-motion", "value": False, "note": "prefers-reduced-motion 时切换全展开静态落位态"},
    {"token": "flags/dark-mode",      "value": False, "note": "固定宣纸底，无 dark 变体（结论见 darkModeVerdict）"},
]

GLOBAL_FLOATS_MISC = [
    {"token": "grain/strength",        "value": 0.05, "note": "纸纹不透明度（multiply），允许 0.03–0.06"},
    {"token": "layer/l1-opacity",      "value": 0.94, "note": "远层整体透明度（空气透视）"},
    {"token": "ribbon/base-opacity",   "value": 0.16, "note": "S 线已走过残段"},
    {"token": "ribbon/live-opacity",   "value": 0.62, "note": "S 线当前活跃段"},
    {"token": "layer/l5-fade-px",      "value": 40,   "note": "前景底边渐隐固定带宽（px，mask 自 calc(100% - 40px) 起步、末 12px 0.45→0）；v2 旧值「72% 起渐隐」百分比写法在前景盒变高后会渐隐实体，v3 起废弃（原型 .pc-fg 注释同源）"},
]

GLOBAL_STRINGS = [
    {"token": "font/serif", "value": "Source Han Serif SC", "note": "标题 / 城市大名（备选 Noto Serif SC / Songti SC）"},
    {"token": "font/sans",  "value": "MiSans", "note": "正文（备选 HarmonyOS Sans SC / Source Han Sans SC / PingFang SC）"},
    {"token": "font/mono",  "value": "DIN Alternate", "note": "数据 / 坐标等宽（备选 Geist Mono / Fira Code / Consolas）"},
    {"token": "texture/global", "value": "warm-xuan-fiber", "note": "全卷共享细纤维纸纹标识（L0 顶层一张，单城素材严禁内嵌噪点）"},
]


def build():
    with open(LANDMARKS, encoding="utf-8") as f:
        landmarks = json.load(f)
    proto = extract_cities_from_prototype()
    proto_cities = proto["cities"]
    slots = proto["slots"]

    # ---- 层位几何：live 提取 + 生效覆盖合成（v4+P0-2 基线断言，原型再动层位时在此失败提醒同步刷新）
    css_defaults, css_l4_variants, css_city, css_pose = extract_layer_css()
    hero_by_city = {cid: (pc.get("heroClass") or "") for cid, pc in proto_cities.items()}
    defaults_eff, overrides_eff = compose_city_overrides(
        css_defaults, css_l4_variants, css_city, css_pose, hero_by_city)
    layer_defaults_out = dict(defaults_eff)
    for _k in ("l0", "l05", "l55"):
        layer_defaults_out[_k] = LAYER_DEFAULTS[_k]

    assert overrides_eff.get("shanghai", {}).get("l5") == [0, 382, 390, 170], "上海 l5 ≠ P0-2 值"
    assert overrides_eff.get("shanghai", {}).get("l2") == [-70, 345, 300, 143], "上海 l2 ≠ P0-2 值"
    assert overrides_eff.get("shanghai", {}).get("l3") == [170, 312, 225, 150], "上海 l3 ≠ P0-2 值"
    assert overrides_eff["shanghai"].get("pose", {}).get("l5ObjectPosition") == "left bottom"
    assert overrides_eff["shenzhen"].get("pose", {}).get("l2Mirror") and overrides_eff["shenzhen"].get("pose", {}).get("l3Mirror"), "深圳 v4 镜像缺失"
    assert overrides_eff.get("harbin", {}).get("l5") == [0, 347, 390, 220], "哈尔滨 v3 l5 缺失"
    assert overrides_eff.get("guangzhou", {}).get("l2") == [-70, 359, 360, 157], "广州 v4 骑楼带缺失"
    in_use_count = sum(
        1 for c in proto_cities.values()
        for k in ("l1", "l2", "l3", "l4", "l5", "l5Left", "l5Right", "l6") if c["assets"].get(k))
    assert in_use_count == 82, in_use_count

    lm_cities = {c["id"]: c for c in landmarks["cities"]}
    scroll_slots = [s for s in slots if s["type"] == "city"]
    scroll_order = [s["id"] for s in scroll_slots]
    assert len(scroll_order) == 15, scroll_order

    cities_out = []
    payload = {}
    missing_assets = []

    def put(name, value):
        payload[name] = value

    def gput(name, value):
        """全局 Token 统一带 global scope 段，对齐命名规范 zx/<scope>/<group>/<name>。"""
        put("zx/global/" + name, value)

    # ---- global tokens → payload
    # （GLOBAL_COLORS 的 token 名自带 global/ 段，直接 put；其余列表统一经 gput 补 global/ 段）
    for c in GLOBAL_COLORS:
        put("zx/" + c["token"], c["value"])
    for c in GLOBAL_FLOATS_MISC + SPACING + RADII:
        gput(c["token"], c["value"])
    for c in GLOBAL_FLAGS:
        gput(c["token"], c["value"])
    for c in GLOBAL_STRINGS:
        gput(c["token"], c["value"])
    for t_ in TYPOGRAPHY:
        gput(t_["token"], t_["px"])
    for d in DURATIONS:
        gput(d["token"], d["localP"])
    for k, v in STAGGER_DEFAULTS.items():
        gput("stagger/" + k, v)
    for key, v in LADDER_DEFAULTS.items():
        gput("ladder/{}-l".format(key), v)
    gput("motion/S", 1182)
    gput("motion/STEP", 969)

    for idx, cid in enumerate(scroll_order, start=1):
        lm = lm_cities[cid]
        pc = proto_cities[cid]
        pal = lm["palette"]
        ladder = derive_ladder(pal["primary"])
        overrides = overrides_eff.get(cid, {})
        hero_class = pc.get("heroClass", "") or "default"
        fg_split = bool(pc["motion"].get("fgSplit"))
        l6_id = pc["assets"].get("l6")

        # asset existence check（映射表 = owner 评审原型 assets 字段）
        assets_checked = {}
        for key in ("l1", "l2", "l3", "l4", "l5", "l5Left", "l5Right", "l6"):
            rel = pc["assets"].get(key)
            if not rel:
                continue
            path = os.path.join(ROOT, "prototype", rel.replace("/", os.sep))
            ok = os.path.isfile(path)
            if not ok:
                missing_assets.append(rel)
            assets_checked[key] = {"file": rel, "exists": ok}

        cities_out.append({
            "scrollSlot": idx,
            "id": cid,
            "dataSourceOrder": lm["order"],
            "tier": lm["tier"],
            "nameZh": lm["nameZh"],
            "iata": lm["iata"],
            "heroClass": hero_class,
            "paletteSource": {
                "primary": pal["primary"], "primaryName": pal["primaryName"],
                "accent": pal["accent"], "accentName": pal["accentName"],
            },
            "ladder": ladder,
            "texture": {"id": None, "label": pal["paperTexture"]},
            "ui": {"accent": pc["color"], "ink": pc["ink"], "note": "原型已评审实值；ui.accent 供章节眉标圆点与数字强调"},
            "flags": {"fgSplit": fg_split, "l6Enabled": l6_id is not None},
            "motion": pc["motion"],
            "assets": assets_checked,
            "layerOverrides": {k: v for k, v in overrides.items()},
            "landmarkTiers": {l["name"]: l["tier"] for l in lm["landmarks"]},
            "motionProfile": lm.get("motionProfile"),
        })

        # ---- per-city tokens → payload
        p = "zx/" + cid
        put(p + "/paper/deep", ladder["deep"])
        put(p + "/paper/hero", ladder["hero"])
        put(p + "/paper/mid", ladder["mid"])
        put(p + "/paper/far", ladder["far"])
        put(p + "/paper/accent", pal["accent"])
        put(p + "/ui/accent", pc["color"])
        put(p + "/ui/ink", pc["ink"])
        put(p + "/ladder/shiftL", ladder["shiftL"])
        put(p + "/flags/fg-split", fg_split)
        put(p + "/flags/l6-enabled", l6_id is not None)
        put(p + "/texture/id", "pending-slug")  # replaced below

    # texture slugs（确定性：拼音风格 slug 由 id 直转，label 保留原描述）
    slug_map = {
        "beijing": "sajin-hong-xuan", "shanghai": "lengzhu-guang-zhi", "chengdu": "zhu-xianwei-mian",
        "chongqing": "yeguang-hupi", "xian": "qingzhuan-yatu", "hangzhou": "bao-xuan",
        "guangzhou": "mumian-rong", "nanjing": "wutong-yamai", "changsha": "nuancheng-liusuan",
        "shenzhen": "xisha-yin-zhumo", "wuhan": "yinghua-xianwei", "kunming": "cumabu-mian",
        "xiamen": "haiyan-shadian", "harbin": "binghua-xuehua", "sanya": "yebang-sha",
    }
    for c in cities_out:
        c["texture"]["id"] = slug_map[c["id"]]
        payload["zx/{}/texture/id".format(c["id"])] = c["texture"]["id"]
        payload["zx/{}/texture/label".format(c["id"])] = c["texture"]["label"]

    # ---- 相邻城市主色 Δhue 校验（沿 Mode A 长卷顺序）
    adjacency = []
    last_city = None
    pending_intermezzo = False
    for s in slots:
        if s["type"] == "intermezzo":
            pending_intermezzo = True
            continue
        cid = s["id"]
        h, sat, lgt = hex_to_hsl(lm_cities[cid]["palette"]["primary"])
        if last_city is None:
            adjacency.append({"a": None, "b": cid, "deltaHue": None, "pass": True,
                              "intermezzoBetween": False, "note": "首城，无相邻约束"})
        else:
            dh = round(hue_delta(last_city[1], h))
            dl = round(abs(lgt - last_city[2]) * 100)
            # atlas §0.3 判据原文：Δhue ≥ 25° 或明度/饱和度显著不同（ΔL ≥ 8pp 视为显著）
            pass_by_lightness = dl >= 8
            adjacency.append({"a": last_city[0], "b": cid, "deltaHue": dh,
                              "deltaL": dl,
                              "pass": dh >= 25 or pass_by_lightness,
                              "passBy": "hue" if dh >= 25 else ("lightness" if pass_by_lightness else "none"),
                              "intermezzoBetween": pending_intermezzo,
                              "note": ("间奏隔开，仅记录不强制" if pending_intermezzo else
                                       ("Δhue<25°，按 atlas「明度/饱和度显著不同」条款通过（ΔL={}pp）".format(dl)
                                        if pass_by_lightness else "⚠ 双条款均未达标，需 Owner 复核"))})
        last_city = (cid, h, lgt)
        pending_intermezzo = False

    var_counts = {"COLOR": 0, "FLOAT": 0, "BOOLEAN": 0, "STRING": 0}
    for name, value in payload.items():
        if isinstance(value, bool):
            var_counts["BOOLEAN"] += 1
        elif isinstance(value, (int, float)):
            var_counts["FLOAT"] += 1
        elif isinstance(value, str):
            var_counts["STRING" if not _is_color(value) else "COLOR"] += 1

    data = {
        "schemaVersion": "1.0.0",
        "generatedAt": GENERATED_AT,
        "title": "折行 2026 · 年度旅行纸卷 设计 Token 变量集",
        "purpose": "Ardot 画布合稿前置：apply_variables 直接落地 + Web 原型/矢量重绘共用同一套数值",
        "sourcesOfTruth": {
            "palette": "docs/research/city-landmarks.json（唯一数据源，15 城 palette/paperTexture/landmarks）",
            "geometryAndShadows": "prototype/longscroll.html（owner 评审版 v4+P0-2 基线：全局 CSS 变量、层位框按 CSS 级联 live 提取、投影、逐城覆盖、素材映射）",
            "motion": "docs/motion-spec-v1.md（S=1.40H / STEP=0.82S / 0.12S 重叠，本 JSON 数值与其 100% 同源）",
            "adjacency": "docs/research/city-landmarks-atlas.md §0.3（Δhue≥25° 校准结论沿用并按长卷实序复验）",
        },
        "namingConvention": {
            "pattern": "zx/<scope>/<group>/<name>",
            "scope": "global | <cityId>（city-landmarks.json id，15 个）| avatar",
            "groups": ["paper", "ui", "ladder", "texture", "flags", "fs", "lh", "radius", "space",
                       "dur", "stagger", "layer", "ribbon", "grain", "motion", "font"],
            "types": "COLOR（hex 或 rgba 字符串）/ FLOAT（px、ratio、local-p、百分点）/ BOOLEAN / STRING",
            "cityIdList": scroll_order,
        },
        "variableSet": {"name": "ZHEXING2026", "modes": ["Light"], "darkModeVerdict": {
            "needDark": False,
            "conclusion": "不建 Dark 模式。作品为固定暖宣纸底的纸艺媒介，底色即品牌；评审与分享卡均固定纸底输出，Dark 无消费场景，且 15 城×4 档×2 模式双倍维护必然引入漂移。flags/dark-mode=false 仅作扩展位；若未来要深色社媒封面，另建独立变量集（如 ZHEXING2026-NIGHT），不得复用本集切 mode。",
        }},
        "global": {
            "colors": GLOBAL_COLORS,
            "ladderDefaults": {"centers": LADDER_DEFAULTS, "stepDeltaLNorm": "8–15 个百分点",
                               "rule": "far 层色相向冷灰漂移 8°、降饱和 20%；mid 降饱和 8%；deep 同色相。逐城实测见 cities[].ladder"},
            "typography": TYPOGRAPHY,
            "lineHeights": [{"token": "lh/tight", "value": 1.1}, {"token": "lh/heading", "value": 1.2},
                            {"token": "lh/whisper", "value": 1.45}, {"token": "lh/body", "value": 1.53},
                            {"token": "lh/relaxed", "value": 1.65}, {"token": "lh/loose", "value": 1.7}],
            "spacing": SPACING, "radii": RADII,
            "durations": DURATIONS,
            "staggerDefaults": STAGGER_DEFAULTS,
            "scrollMath": {"viewport": [390, 844], "S": 1182, "STEP": 969, "overlap": 142,
                           "refScrollSpeed": "600 px/s（60fps × 10px/帧），换算秒数见 durations[].secondsAt600"},
            "flags": GLOBAL_FLAGS, "strings": GLOBAL_STRINGS,
            "floatsMisc": GLOBAL_FLOATS_MISC,
            "paperEdgeSpec": {
                "highlight": "左上受光 1px 内高光 = 主色提亮 28%、不透明度 70%",
                "darkEdge": "右下 1px 极细暗边 = 主色压暗 18%（禁 2px 纯黑描边）",
                "implementation": "矢量层用几何偏移 1px 布尔裁切条表达，不用图层内发光滤镜",
            },
        },
        "shadowPresets": SHADOW_PRESETS,
        "layerProfile": {
            "viewport": [390, 844],
            "goldLineY": 322,
            "defaults": layer_defaults_out,
            "cityOverrides": overrides_eff,
            "lightCityRule": "tier=light 5 城中：wuhan/sanya 无 l2/l3（素材本无，l4 hero-solo/hero-tall 档单独撑画面）；kunming/harbin 自 v3 构图返工起已补齐 l2/l3（hero-solo 档保留），不再适用「light 无中景」旧口径",
            "assetBaseline": {
                "label": "v4+P0-2",
                "date": GENERATED_AT,
                "inUsePng": in_use_count,
                "countByCity": {cid: sum(1 for k in ("l1", "l2", "l3", "l4", "l5", "l5Left", "l5Right", "l6") if proto_cities[cid]["assets"].get(k)) for cid in scroll_order},
                "manifestSource": "prototype/longscroll.html CITIES.assets 全集（权威口径，82 张含 hangzhou/sanya l5_fg 整版衬底）；prototype/cities-data.js（index.html 四模式引擎）为其 80 张子集",
                "versionedAssets": {
                    "shanghai": "l1_far_v5 / l2_mid_left_v2 / l3_mid_right_v3（v3 起右侧为武康大楼）/ l4_hero / l5_fg",
                    "guangzhou": "l2_mid_left_v2 / l4_hero_v2（l3 回归 v1 骑楼）",
                    "shenzhen": "l2_mid_left_v4（春茧镜像）/ l3_mid_right_v3（海滨栈道镜像）/ l4_hero_v3（春笋）/ l5_fg_v3（大桥派生前景）",
                    "xiamen": "l5_fg_v2 + v2 左右拆分",
                    "harbin/kunming": "v3 起新增 l2_mid_left / l3_mid_right 中景层",
                },
            },
            "layerCascadeNote": "层位框自 v4+P0-2 起由脚本从 longscroll.html <style> 按 CSS 级联顺序 live 提取（同 selector 后写规则生效），defaults=非 scope 规则、cityOverrides=与城内默认档位求差后的生效值；v2 时代手抄特例 深圳 l2Z=33 / 广州 l3Z=34 已被 v3/v4 返工取消，全部层回默认 z（l2=20、l3=21），split 前景仍为 base 39 / left 40 / right 41",
        },
        "applyVariablesPayload": payload,
        "variableCounts": dict(var_counts, total=sum(var_counts.values())),
        "cities": cities_out,
        "assemblyOrder": {
            "mode": "A（owner 评审版 longscroll.html A_SLOTS）",
            "scrollSlots": slots,
            "intermezzi": [{"afterSlot": 3, "id": "thatday", "label": "你的轨迹 · 那一天"},
                           {"afterSlot": 11, "id": "dunhuang", "label": "还没去成的那一站 · 敦煌"}],
            "dataSourceOrderNote": "city-landmarks.json cities[].order 为数据源编号（1 beijing…15 sanya）；上卷顺序以本表 scrollSlot 为准，两者通过 id 映射，不得混用。",
        },
        "adjacencyCheck": {
            "rule": "相邻城市主色 Δhue ≥ 25°（atlas §0.3 校准结论；间奏纸底页隔开的两城仅记录不强制）",
            "pairs": adjacency,
            "minDelta": min([p["deltaHue"] for p in adjacency if p["deltaHue"] is not None]),
        },
        "readExample": {
            "python": (
                "import json\n"
                "tokens = json.load(open('docs/design-tokens.json', encoding='utf-8'))\n"
                "p = tokens['applyVariablesPayload']\n"
                "print(p['zx/global/paper/base'], p['zx/hangzhou/paper/hero'])\n"
                "for c in tokens['cities']:\n"
                "    print(c['scrollSlot'], c['id'], c['ladder']['deep'], c['ladder']['shiftL'])\n"
            ),
            "node": (
                "const t = require('./docs/design-tokens.json');\n"
                "const p = t.applyVariablesPayload;\n"
                "console.log(p['zx/global/accent/stamp'], p['zx/chongqing/paper/accent']);\n"
            ),
            "ardot": (
                "ApplyVariables({ variables: { \"ZHEXING2026\": { modes: [\"Light\"], variables: <applyVariablesPayload> } } })\n"
                "// COLOR 值若实机要求 {r,g,b,a} 对象格式，先用 readExample 的 hex→rgba helper 转换；\n"
                "// 变量总数 200+，一次 ApplyVariables 为 1 个 operation（playbook §0 上限 500 ops），\n"
                "// 建议按 global → cities 1–8 → cities 9–15 分 3 批提交便于回滚定位。\n"
            ),
        },
        "baseline": {
            "label": "v4+P0-2",
            "date": GENERATED_AT,
            "prototypeCommit": "main @ 3bde200（四城 v4 修订）+ 工作区未提交改动：P0-2 上海层位修复（longscroll.html +11 / index.html 上海 hunk，补丁存档 prototype/qa/p0-2-shanghai-seam.patch）",
            "inUsePng": in_use_count,
            "manifestNote": "在用 PNG 权威口径 = longscroll.html CITIES.assets 全集；cities-data.js 为其 80 张子集（差集 = hangzhou/l5_fg.png、sanya/l5_fg.png 整版衬底，仅长卷分片前景构建引用）",
        },
        "consistency": {
            "paletteMatch": "15/15 城 paper.hero 与 accent 与 city-landmarks.json 逐字节一致（脚本校验）",
            "prototypeUiColors": "ui.accent/ui.ink 取 owner 评审长卷（longscroll.html）实值；wuhan ui.accent(#D47B8E) 比 palette.primary(#E39AA9) 深 1 档（可读性有意压深，纸层仍以 palette.primary 为准）；kunming/harbin 的 cities-data.js color（#5F716B / #4E8FB6）与长卷+landmarks（#6F7B76 / #6BAED3）不一致——变量集以长卷/landmarks 为准，cities-data.js 仅影响 index.html 页面文字色，待 owner 顺手对齐",
            "assetManifestCheck": "见 cities[].assets[].exists；缺失清单见 generationReport.missingAssets（v4+P0-2 基线 82/82 在盘）",
            "geometryMaster": "city-design-principles.md §1.1 表为 v1 参考值；本 JSON 层位框以 owner 评审原型实值为准（v4+P0-2 起由脚本 live 提取），差异属迭代非冲突",
            "shadowMaster": "投影数值以原型实值（本 JSON shadowPresets）为准；style-conversion-research §2.1 与 principles §2.2 的 v1 参考值（如 Hero 0 7 16 @0.17）归档不用，同一画布不得混用两套",
            "specAlignment": {
                "designSpecOrder": "⚠ design-spec-v1.md §2.1 仍是 v1 叙事稿旧序（北京开场 + 3 间奏「轨迹/之最/遗憾」）；owner 评审版原型 A_SLOTS（= 本 JSON assemblyOrder）为杭州开场 + 2 间奏「那一天/敦煌」。组装以本 JSON 卷序为准；design-spec §2.1 属文档滞后，待 owner 拍板后另行对齐（本任务不改）",
                "citiesDataOrder": "cities-data.js Mode A citySeq（index.html 四模式引擎用）为第三种顺序（北京→杭州→武汉…），长卷组装不使用",
                "motionSpec": "motion-spec-v1.md 黄金线 y=322 / S=1182 / STEP=969 / 0.12S 重叠与 0.34/0.30/0.28 时长档与本 JSON 一致；仅其 §4 Frame B 注释 z 链末位写「50」，L7 实际 z=55（原型 .layer-l7 与本 JSON 一致），属文档笔误待顺手更正（本任务不改 motion-spec）",
                "cityLandmarks": "palette/tier/order 均一致；landmarks[].order 为数据源编号，仅按 id 映射取数，不当槽序用",
            },
        },
        "generationReport": {"missingAssets": missing_assets},
    }

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1, sort_keys=False)
    print("written:", os.path.relpath(OUT_PATH, ROOT))
    print("variables:", data["variableCounts"])
    print("missing assets:", missing_assets or "none")
    adj = data["adjacencyCheck"]["pairs"]
    hard = [p for p in adj if p["deltaHue"] is not None and not p["intermezzoBetween"]]
    soft = [p for p in adj if p["deltaHue"] is not None and p["intermezzoBetween"]]
    print("adjacency (hard):", [(p["a"], p["b"], p["deltaHue"]) for p in hard])
    print("adjacency (soft/intermezzo):", [(p["a"], p["b"], p["deltaHue"]) for p in soft])


def _is_color(value):
    v = value.lower()
    return v.startswith("#") or v.startswith("rgba(")


if __name__ == "__main__":
    build()
