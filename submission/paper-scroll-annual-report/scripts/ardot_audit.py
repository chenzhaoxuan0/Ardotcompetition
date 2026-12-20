#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""只读审计一个 Ardot 文件。只调 batch_read 的只读操作，不改画布。

查七件事：
  1 默认图层名（Frame 12 / Rectangle 34）        目标 0
  2 字号、字重、字体族的档位数                    与 --max-* 上限比
  3 圆角档位数
  4 纯色填充里没绑变量的「裸色」
  5 用到的字体是否都在 Ardot 可用字体里            缺失 0
  6 文案里的叠加感叹号 / emoji
  7 指定容器的 CaptureLayout(problemsOnly) 问题数、变量集统计

用法：
  python scripts/ardot_audit.py --root 3:255 --root 3:1910 --layout 3:1910
  python scripts/ardot_audit.py --root 3:255 --each-child      # 长卷：逐屏审计再汇总
  可选：--file cocraft://localhost/file/<id>   --url http://127.0.0.1:50501/api/v1/mcp
        --max-sizes 16 --max-radii 4 --max-weights 4 --json audit.json

前提：Ardot 桌面端已打开目标文件，右侧栏「本地 MCP」显示已连接。
只依赖 Python 标准库。

Ardot 脚本沙箱的限制（实测）：只支持 for...of，不能给对象成员赋值，不能调用自定义函数，
  数组只能 push / pop / indexOf / filter / map / reduce / join。所以这里在沙箱里只收集
  数组、拼成字符串输出，计数放在 Python 里做。单次读取过大时结果会被转存到临时 JSONL，
  本脚本会自动读回。
"""
import argparse
import json
import re
import sys
import urllib.request
from collections import Counter

AGG_JS = r"""
const r = Read([ROOT_ID], { readDepth: -1 });
const roots = (r && r.nodes) ? r.nodes : [];
const types = []; const sizes = []; const fonts = []; const radii = [];
const defNames = []; const unbound = []; const emojiHits = [];
const EMOJI_BMP = ["\u2705","\u2708","\u2709","\u2744","\u274C","\u2753","\u2754","\u2755","\u2757","\u2764","\u2795","\u2796","\u2797","\u27A1","\u27B0"];
const words = ["Frame","Rectangle","Group","Ellipse","Line","Text","Vector","Image","Section",
  "Union","Polygon","Star","Arc","Path","Component","Instance"];
let solidFills = 0; let boundFills = 0; let imageFills = 0; let excl = 0; let emoji = 0; let glyph = 0;
// 沙箱没有 while，也不能递归：按层展开，最多 24 层
let frontier = roots;
const all = [];
for (const level of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]) {
  const next = [];
  for (const n of frontier) {
    all.push(n);
    if (Array.isArray(n.children)) { for (const c of n.children) next.push(c); }
  }
  if (next.length === 0) break;
  frontier = next;
}
for (const n of all) {
  types.push(String(n.type));
  const s = String(n.name || "").trim();
  let isDef = false;
  for (const w of words) {
    if (s === w) isDef = true;
    else if (s.indexOf(w + " ") === 0) {
      const rest = s.slice(w.length + 1);
      let allDigit = rest.length > 0;
      for (const c of rest.split("")) { if (c < "0" || c > "9") allDigit = false; }
      if (allDigit) isDef = true;
    }
  }
  if (isDef) defNames.push(n.id + " " + s);
  if (n.type === "TEXT") {
    sizes.push(String(n.fontSize));
    const f = n.fontName || {};
    fonts.push(String(f.family || "?") + "/" + String(f.style || "?"));
    const t = String(n.characters || "");
    if (t.indexOf("！！") >= 0 || t.indexOf("!!") >= 0 || t.indexOf("？？") >= 0) excl++;
    // split("") 按 UTF-16 单元切。emoji 的高位代理落在 D83D–DBFF；
    // 不能只判 >= D83D：全角标点（FF00–FFEF）比它大，会误报
    for (const c of t.split("")) {
      // 2700–27BF 里只收真 emoji，放过 ✦ ✓ 这类印刷符号
      if ((c >= "\uD83D" && c <= "\uDBFF") || c === "\uFE0F" || EMOJI_BMP.indexOf(c) >= 0) {
        if (emojiHits.length < 12) emojiHits.push(c);
        emoji++;
        break;
      }
      // ★ ♪ ❄ 这类单色符号在手机上可能被渲染成彩色 emoji：不算硬伤，列出来让人看一眼
      if ((c >= "\u2600" && c <= "\u26FF") || (c >= "\u2700" && c <= "\u27BF")) glyph++;
    }
  }
  if (typeof n.cornerRadius === "number") radii.push(String(n.cornerRadius));
  const fills = Array.isArray(n.fills) ? n.fills : [];
  const bv = n.boundVariables || {};
  const bound = Array.isArray(bv.fills) ? bv.fills.filter((x) => !!x).length : 0;
  let solid = 0;
  for (const f of fills) {
    if (f.type === "SOLID") solid++;
    else if (f.type === "IMAGE") imageFills++;
  }
  solidFills += solid;
  boundFills += bound;
  if (solid > bound && unbound.length < 12) unbound.push(n.id + " " + String(n.name));
}
output({ total: types.length, types: types.join(","), sizes: sizes.join(","),
  fonts: fonts.join("|"), radii: radii.join(","),
  solidFills: solidFills, boundFills: boundFills, imageFills: imageFills,
  defNames: defNames.slice(0, 30).join("|"), defTotal: defNames.length,
  unbound: unbound.join("|"), excl: excl, emoji: emoji, glyph: glyph, emojiHits: emojiHits.join("|"),
  omitted: (r.omitted || null), issues: (r.issues || null) }, "agg");
"""

CHILDREN_JS = 'const c = GetChildren(ROOT_ID, { readDepth: 1}); output((c.nodes || []).map((n) => [n.id, n.name]), "kids");'
VARS_JS = ('const v = FetchVariables(); output(((v.variableSets || []).map((s) => ({ name: s.name,'
           ' n: (s.variables || []).length,'
           ' types: (s.variables || []).map((x) => String(x.resolvedType || x.type || "?")).join(",") }))), "vars");')
EMPTY = {"total": 0, "types": [], "sizes": [], "fonts": [], "radii": [], "defNames": [], "unbound": [], "emojiHits": [],
         "defTotal": 0, "solidFills": 0, "boundFills": 0, "imageFills": 0, "excl": 0, "emoji": 0, "glyph": 0,
         "omitted": [], "issues": []}


def rpc(url, file_url, operations):
    args = {"operations": operations}
    if file_url:
        args["fileUrl"] = file_url
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call",
                       "params": {"name": "batch_read", "arguments": args}}).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={
        "Content-Type": "application/json", "Accept": "application/json, text/event-stream"})
    raw = urllib.request.urlopen(req, timeout=180).read().decode("utf-8", "replace")
    if raw.lstrip().startswith("event:") or "data:" in raw[:30]:
        lines = [ln[5:].strip() for ln in raw.splitlines() if ln.startswith("data:") and ln[5:].strip()]
        env = json.loads(lines[-1]) if lines else {}
    else:
        env = json.loads(raw)
    text = "\n".join(c.get("text", "") for c in env.get("result", {}).get("content", []) if c.get("type") == "text")
    try:
        return json.loads(text)
    except ValueError:
        return {"success": False, "data": {"summary": {}, "errors": [{"error": text[:400]}]}}


def expand_offloaded(data):
    """结果过大时 Ardot 只回一段摘要，全文落在临时文件里（JSON 整体或逐行 JSONL）。这里读回来。"""
    if isinstance(data, dict) and data.get("offloaded"):
        m = re.search(r"written to:\s*(\S+\.jsonl?)", str(data.get("summary", "")))
        if m:
            text = open(m.group(1), encoding="utf-8").read()
            try:
                return json.loads(text)
            except ValueError:
                rows = [json.loads(ln) for ln in text.splitlines() if ln.strip()]
                return {"nodes": [r for r in rows[1:] if not str(r.get("id", "")).startswith("_")]}
    return data


def outputs(resp):
    data = resp.get("data", {}) if isinstance(resp, dict) else {}
    # 脚本出错时外层仍是 success: true，要看 summary.ok 和 errors
    if not resp.get("success") or not data.get("summary", {}).get("ok", True) or data.get("errors"):
        raise RuntimeError("batch_read 失败: %s" % json.dumps(data.get("errors") or data.get("summary"), ensure_ascii=False)[:600])
    return {o.get("label", str(i)): expand_offloaded(o.get("data")) for i, o in enumerate(data.get("outputs", []))}


def split(value, sep):
    return [v for v in str(value or "").split(sep) if v] if value else []


def tidy(values):
    """CSS 像素值转浮点后的噪声（10.199999809265137）还原成 10.2。"""
    out = []
    for v in values:
        try:
            out.append(("%g" % round(float(v), 2)))
        except ValueError:
            out.append(v)
    return out


def parse_agg(raw):
    agg = dict(EMPTY)
    agg["total"] = int(raw.get("total", 0))
    for key, sep in (("types", ","), ("sizes", ","), ("fonts", "|"), ("radii", ","), ("defNames", "|"), ("unbound", "|")):
        agg[key] = split(raw.get(key), sep)
    agg["sizes"] = tidy(agg["sizes"])
    agg["radii"] = tidy(agg["radii"])
    agg["defTotal"] = int(raw.get("defTotal", len(agg["defNames"])))
    for key in ("solidFills", "boundFills", "imageFills", "excl", "emoji", "glyph"):
        agg[key] = int(raw.get(key, 0))
    agg["omitted"] = raw.get("omitted") or []
    agg["issues"] = [i for i in (raw.get("issues") or []) if "do not have the specified properties" not in str(i)]
    agg["emojiHits"] = split(raw.get("emojiHits"), "|")
    return agg


def merge(a, b):
    a["total"] += b["total"]
    for key in ("types", "sizes", "fonts", "radii", "defNames", "unbound"):
        a[key] = (a[key] + b[key])[:3000]
    a["defTotal"] += b["defTotal"]
    a["emojiHits"] = (a["emojiHits"] + b["emojiHits"])[:12]
    for key in ("solidFills", "boundFills", "imageFills", "excl", "emoji", "glyph"):
        a[key] += b[key]
    a["omitted"] += b["omitted"]
    a["issues"] += b["issues"]
    return a


def audit_tree(url, file_url, root):
    return parse_agg(outputs(rpc(url, file_url, AGG_JS.replace("ROOT_ID", json.dumps(root))))["agg"])


def audit_root(url, file_url, root, each_child):
    if not each_child:
        return audit_tree(url, file_url, root)
    kids = outputs(rpc(url, file_url, CHILDREN_JS.replace("ROOT_ID", json.dumps(root))))["kids"]
    agg = dict(EMPTY)
    for kid_id, _name in kids:
        merge(agg, audit_tree(url, file_url, kid_id))
    agg["split"] = len(kids)
    return agg


def style_set(agg):
    return sorted(set(f.split("/", 1)[1] if "/" in f else f for f in agg["fonts"]))


def main():
    ap = argparse.ArgumentParser(description="只读审计 Ardot 文件")
    ap.add_argument("--url", default="http://127.0.0.1:50501/api/v1/mcp")
    ap.add_argument("--file", default=None, help="cocraft://localhost/file/<id>；不填用当前激活文件")
    ap.add_argument("--root", action="append", default=[], help="要审计的容器节点 ID，可重复")
    ap.add_argument("--each-child", action="store_true", help="根太大时逐个直接子节点审计再汇总")
    ap.add_argument("--layout", action="append", default=[], help="对这些容器跑 CaptureLayout(problemsOnly)")
    ap.add_argument("--max-sizes", type=int, default=0, help="字号档位上限（0 不限）")
    ap.add_argument("--max-radii", type=int, default=0)
    ap.add_argument("--max-weights", type=int, default=0, help="字体 style 档位上限")
    ap.add_argument("--json", default=None, help="把完整结果写到这个文件")
    a = ap.parse_args()
    if not a.root:
        sys.exit("至少给一个 --root")

    report = {"roots": {}, "problems": []}
    for root in a.root:
        report["roots"][root] = audit_root(a.url, a.file, root, a.each_child)

    for box in a.layout:
        try:
            issues = outputs(rpc(a.url, a.file, 'output(CaptureLayout(%s, { problemsOnly: true }), "layout");' % json.dumps(box)))["layout"]
            report.setdefault("layout", {})[box] = len(issues) if isinstance(issues, list) else issues
        except RuntimeError as e:
            report["problems"].append("layout %s: %s" % (box, e))

    try:
        report["variables"] = outputs(rpc(a.url, a.file, VARS_JS))["vars"]
    except RuntimeError as e:
        report["problems"].append("variables: %s" % e)

    used_pairs = set()
    for agg in report["roots"].values():
        used_pairs.update(agg["fonts"])
    have = {}
    for fam in sorted(set(p.split("/", 1)[0] for p in used_pairs)):
        try:
            # 不带关键词只回 200 个常用字体（库里更多且 truncated=true）；
            # 拆成单词查又会被 "SC" 的大量结果挤掉。逐个字体族用全名查最稳。
            avail = outputs(rpc(a.url, a.file, 'output(GetAvailableFonts({ keywords: [%s] }), "fonts");' % json.dumps(fam)))["fonts"]
            items = avail.get("fonts") or [] if isinstance(avail, dict) else avail
            for it in items:
                if isinstance(it, dict) and it.get("family") == fam:
                    have[fam] = set(it.get("styles") or [])
        except RuntimeError as e:
            report["problems"].append("fonts %s: %s" % (fam, e))
    if used_pairs:
        report["fontsMissing"] = sorted("%s / %s" % tuple(p.split("/", 1)) for p in used_pairs
                                        if p.split("/", 1)[0] not in have or p.split("/", 1)[1] not in have[p.split("/", 1)[0]])

    fail = []
    for root, agg in report["roots"].items():
        types, sizes, fonts, radii = Counter(agg["types"]), Counter(agg["sizes"]), Counter(agg["fonts"]), Counter(agg["radii"])
        fams = Counter(f.split("/", 1)[0] for f in agg["fonts"])
        styles = style_set(agg)
        print("\n== %s ==" % root)
        print("节点 %d 个  文本 %d  图片填充 %d  %s" % (
            agg["total"], sum(fonts.values()), agg["imageFills"],
            ("分 %d 段读取" % agg["split"]) if agg.get("split") else ""))
        print("类型：" + "  ".join("%s %d" % kv for kv in sorted(types.items(), key=lambda kv: -kv[1])))
        print("字号 %d 档：%s" % (len(sizes), "  ".join("%s×%d" % kv for kv in sorted(sizes.items(), key=lambda kv: float(kv[0])))))
        print("字体 %d 族：%s" % (len(fams), "  ".join("%s×%d" % kv for kv in sorted(fams.items(), key=lambda kv: -kv[1]))))
        print("字体 style %d 档：%s" % (len(styles), "  ".join(sorted(styles))))
        print("圆角 %d 档：%s" % (len(radii), "  ".join("%s×%d" % kv for kv in sorted(radii.items(), key=lambda kv: float(kv[0])))))
        bare = agg["solidFills"] - agg["boundFills"]
        print("纯色填充 %d 处：绑变量 %d，裸色 %d（%.0f%%）" % (
            agg["solidFills"], agg["boundFills"], bare, 100.0 * bare / agg["solidFills"] if agg["solidFills"] else 0))
        print("默认名 %d 个%s  叠加感叹 %d  emoji %d%s  单色符号 %d（可能是彩色 emoji，看一眼）" % (
            agg["defTotal"], ("  例：" + " | ".join(agg["defNames"][:5])) if agg["defNames"] else "",
            agg["excl"], agg["emoji"],
            ("  命中：" + " ".join(agg.get("emojiHits", [])[:12])) if agg.get("emojiHits") else "", agg["glyph"]))
        if agg["unbound"]:
            print("裸色样例：" + " | ".join(agg["unbound"][:4]))
        if agg["omitted"] or agg["issues"]:
            print("注意：读取有截断或告警，计数可能偏少 -> %s" % json.dumps(agg["omitted"] or agg["issues"], ensure_ascii=False)[:300])
        if a.max_sizes and len(sizes) > a.max_sizes:
            fail.append("%s 字号 %d 档 > %d" % (root, len(sizes), a.max_sizes))
        if a.max_radii and len(radii) > a.max_radii:
            fail.append("%s 圆角 %d 档 > %d" % (root, len(radii), a.max_radii))
        if a.max_weights and len(styles) > a.max_weights:
            fail.append("%s 字重 %d 档 > %d" % (root, len(styles), a.max_weights))
        if agg["defTotal"]:
            fail.append("%s 默认名 %d 个" % (root, agg["defTotal"]))
        if agg["excl"] or agg["emoji"]:
            fail.append("%s 叠加感叹 %d / emoji %d" % (root, agg["excl"], agg["emoji"]))

    if "layout" in report:
        print("\n布局问题数（problemsOnly）：" + "  ".join("%s=%s" % kv for kv in report["layout"].items()))
    if "variables" in report:
        print("变量集：" + "  ".join("%s %d 个（%s）" % (
            s["name"], s["n"], ", ".join("%s %d" % kv for kv in sorted(Counter(split(s["types"], ",")).items())))
            for s in report["variables"]))
    if "fontsMissing" in report:
        print("字体（family / style）缺失：%s" % (", ".join(report["fontsMissing"]) or "无"))
        if report["fontsMissing"]:
            fail.append("字体缺失 %d 个" % len(report["fontsMissing"]))
    for p in report["problems"]:
        print("！ " + p)
    if a.json:
        open(a.json, "w", encoding="utf-8").write(json.dumps(report, ensure_ascii=False, indent=1))
    if fail:
        print("\n未通过：\n  - " + "\n  - ".join(fail))
        sys.exit(1)
    print("\n通过")


if __name__ == "__main__":
    main()
