#!/usr/bin/env python3
"""
折行 2026 · Mode A「四季五组」自动播放 1 倍速 全卷录屏（社媒发布用）

原理：
  * prototype/index.html?autoplay=1&speed=1 → 封面停留 hold 毫秒后，按评审面板「1.0× 舒适」自动播完整卷
  * 录制走页面内置的确定性手动时钟（window.__PREVIEW_DEBUG.clock）：每步 advance() = 一台理想 60Hz 设备上的
    一帧；滚动、CSS 循环动画（Landing 浮动 / 各城小玩意儿）、transition 全部按虚拟时间推进，与截图快慢无关
  * 视口 390×844 @3x（1170×2532）逐帧截 JPEG → ffmpeg Lanczos 缩放到 1080×2338：
    保持手机屏原生 9:19.5 比例，不拉伸、不裁切
  * 手动时钟下「无截帧快进」与「逐帧截图」逐像素等价（见 docs/decisions/2026-12-20-autoplay-and-mode-a-1x-recording.md
    的 QA 记录），因此可以多进程分段并行录制

用法：
  python scripts/record_mode_a_autoplay.py                       # Mode A / 1× / 封面 3s / 尾页 5s / 4 进程
  python scripts/record_mode_a_autoplay.py --speed 1.4 --workers 6
  python scripts/record_mode_a_autoplay.py --out prototype/social/<新文件名>.mp4   # 已有同名文件时拒绝覆盖

素材红线：输出文件已存在时默认中止（-n），绝不覆盖既有成片；需要新版本请换文件名。
"""
import argparse
import asyncio
import base64
import io
import json
import pathlib
import shutil
import subprocess
import sys
import time
from urllib.parse import urlencode

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROTO = ROOT / "prototype" / "index.html"
VIEW_W, VIEW_H = 390, 844       # iPhone 12/13/14 逻辑分辨率，与 design-spec 基准视口一致
DSF = 3                         # @3x → 1170×2532
FPS = 60
STEP_MS = 1000 / FPS
JPEG_QUALITY = 95
FINAL_W, FINAL_H = 1080, 2338   # 390:844 ≈ 9:19.5，2338/1080 与原生比例偏差 0.03%
CHROME_ARGS = ["--force-color-profile=srgb", "--font-render-hinting=none",
               "--disable-lcd-text", "--hide-scrollbars"]
# [y, slotId, slotType, autoPlaying, autoQueued, TOTAL_SCROLL, OUTRO_START]
STATE = "() => { const s = window.__PREVIEW_DEBUG.getState(); return [s.y, s.slotId, s.slotType, s.autoPlaying, s.autoQueued, s.TOTAL_SCROLL, s.OUTRO_START]; }"
ADVANCE_N = "(k) => { const c = window.__PREVIEW_DEBUG.clock; for (let i = 0; i < k; i++) c.advance(); }"


def log(msg):
    print(msg, flush=True)


def build_url(a):
    q = {"mode": a.mode, "autoplay": "1", "speed": f"{a.speed:g}", "hold": str(int(a.hold))}
    return PROTO.as_uri() + "?" + urlencode(q)


async def open_page(p, url):
    browser = await p.chromium.launch(headless=True, args=CHROME_ARGS)
    ctx = await browser.new_context(viewport={"width": VIEW_W, "height": VIEW_H}, device_scale_factor=DSF)
    pg = await ctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    pg.on("console", lambda m: errs.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    pg.on("requestfailed", lambda r: errs.append(f"requestfailed: {r.url}"))
    await pg.goto(url, wait_until="load")
    await pg.wait_for_function("() => !!window.__PREVIEW_DEBUG && !!window.__PREVIEW_DEBUG.clock", timeout=30000)
    await pg.evaluate("() => document.fonts.ready")
    # 先解码全部图片再计时，录制中不会出现首帧缺图
    await pg.evaluate("() => Promise.all([...document.images].map(i => i.decode().catch(() => null)))")
    # 启用手动时钟：真实 rAF 冻结，封面停留倒计时归零后从虚拟时间 0 起重新计满
    await pg.evaluate("() => window.__PREVIEW_DEBUG.clock.enable()")
    cdp = await ctx.new_cdp_session(pg)
    return browser, pg, cdp, errs


async def capture(cdp):
    """页面为 overflow:hidden 的固定舞台（窗口不滚动），clip 用文档坐标 (0,0,390,844) 即整屏。"""
    res = await cdp.send("Page.captureScreenshot", {
        "format": "jpeg", "quality": JPEG_QUALITY, "captureBeyondViewport": False,
        "clip": {"x": 0, "y": 0, "width": VIEW_W, "height": VIEW_H, "scale": DSF}})
    return base64.b64decode(res["data"])


async def slot_labels(pg, mode_id):
    """章节中文名：城市取 nameZh + 组名，转折页取序号 + 金句（均来自页面已加载的 cities-data.js）。"""
    return await pg.evaluate(r"""(modeId) => {
        const m = window.NARRATIVE_MODES[modeId] || window.NARRATIVE_MODES.a;
        const strip = (h) => String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        const out = { __meta: { intro: strip(m.introTitle), outro: strip(m.outro && m.outro.title) } };
        m.citySeq.forEach((c, i) => { out[c.baseId] = `${String(i + 1).padStart(2, '0')} ${window.ALL_15_CITIES[c.baseId].nameZh}` + (c.chapter ? `｜${c.chapter}` : ''); });
        (m.transitions || []).forEach((t, i) => { out[t.id] = `转折 ${String(i + 1).padStart(2, '0')}｜${String(t.headline || '').replace(/<[^>]+>/g, '')}`; });
        return out;
    }""", mode_id)


async def probe(url, tail_frames, mode_id):
    """无截帧快进整卷：得到自动播放结束帧与章节时间轴（封面 / 序章 / 各城与转折入場 / 尾页）。"""
    async with async_playwright() as p:
        browser, pg, cdp, errs = await open_page(p, url)
        labels = await slot_labels(pg, mode_id)
        meta_labels = labels.pop("__meta", {})
        chapters, marks, steps, last_slot, end_frame = [], {}, 0, None, None
        t0 = time.time()
        while True:
            batch = await pg.evaluate("""(k) => { const D = window.__PREVIEW_DEBUG; const out = [];
                for (let i = 0; i < k; i++) { D.clock.advance(); const s = D.getState();
                  out.push([s.y, s.slotId, s.autoPlaying, s.autoQueued, s.TOTAL_SCROLL, s.LANDING_END, s.OUTRO_START]); }
                return out; }""", 120)
            for y, slot, playing, queued, total, landing_end, outro_start in batch:
                if playing and "autoplay-start" not in marks:
                    marks["autoplay-start"] = steps
                if y >= landing_end and "intro" not in marks:
                    marks["intro"] = steps
                if slot != last_slot and slot != "intro":
                    marks[slot] = steps
                    last_slot = slot
                if y >= outro_start + 240 and "outro" not in marks:
                    marks["outro"] = steps
                if not playing and not queued and steps > 60 and y >= total - 0.5:
                    end_frame = steps
                steps += 1
            if end_frame is not None:
                break
            if steps > 20000:
                raise SystemExit("[probe] 超过 20000 帧仍未结束，检查 autoplay 参数")
        marks["autoplay-end"] = end_frame
        chapters = [{"frame": 0, "kind": "cover", "id": "cover", "label": "封面 · 黑金典藏 Landing"}]
        for key, fr in sorted(marks.items(), key=lambda kv: kv[1]):
            if key in ("autoplay-start", "autoplay-end"):
                continue
            label = labels.get(key) or {"intro": f"序章 · {meta_labels.get('intro', '')}",
                                        "outro": f"尾页 · {meta_labels.get('outro', '')}"}.get(key, key)
            chapters.append({"frame": fr, "kind": "slot", "id": key, "label": label})
        for c in chapters:
            c["t"] = round(c["frame"] / FPS, 3)
        await browser.close()
    return {"frames": end_frame + tail_frames, "end_frame": end_frame, "chapters": chapters,
            "autoplay_start": marks["autoplay-start"], "probe_secs": round(time.time() - t0, 1), "errors": errs}


async def worker(a, b, outdir, url):
    """录制帧区间 [a, b)：帧 k = 手动时钟推进 k 步之后的状态。"""
    async with async_playwright() as p:
        browser, pg, cdp, errs = await open_page(p, url)
        done, t0 = 0, time.time()
        while done < a:
            k = min(250, a - done)
            await pg.evaluate(ADVANCE_N, k)
            done += k
        states = []
        for k in range(a, b):
            (outdir / f"f{k:05d}.jpg").write_bytes(await capture(cdp))
            states.append(await pg.evaluate(STATE))
            await pg.evaluate(ADVANCE_N, 1)
            if (k - a) % 100 == 99:
                el = time.time() - t0
                log(f"[worker {a}-{b}] {k - a + 1}/{b - a} elapsed={el:.0f}s eta={el / (k - a + 1) * (b - k - 1):.0f}s")
        (outdir / f"states_{a:05d}.json").write_text(json.dumps({"range": [a, b], "states": states, "errors": errs}))
        await browser.close()
    if errs:
        log(f"[worker {a}-{b}] 页面报错: {errs[:5]}")
        raise SystemExit(1)


def load_states(frames_dir):
    """合并各工作进程的逐帧状态。"""
    merged = {}
    for fp in sorted(frames_dir.glob("states_*.json")):
        d = json.loads(fp.read_text(encoding="utf-8"))
        for i, st in enumerate(d["states"]):
            merged[d["range"][0] + i] = st
    return merged


def scan_frames(frames_dir, n, states, hold_frames):
    """逐帧体检：解码失败 / 纯色空白 / 播放段长时间静止。
    允许静止的只有两段：片头封面停留、尾页（纪念页入场完成后画面本身是静态的）。"""
    import numpy as np
    from PIL import Image
    # 尾页静态区起点：滚动位置越过 OUTRO_START + 240（outroIn 已到 1）
    outro_static = None
    for k in sorted(states):
        st = states[k]
        if len(st) >= 7 and st[0] >= st[6] + 240:
            outro_static = k
            break
    if outro_static is None:
        outro_static = n - 400
    bad, blanks, diffs = [], [], []
    prev = None
    runs = []          # [start, length) 连续近似静止段
    run_start = None
    for k in range(n):
        fp = frames_dir / f"f{k:05d}.jpg"
        if not fp.exists():
            bad.append(k)
            continue
        try:
            img = Image.open(fp)
            img.draft("RGB", (195, 422))       # JPEG DCT 缩放解码，仅做统计用
            arr = np.asarray(img.convert("RGB"), dtype=np.float32)
        except Exception:  # noqa: BLE001
            bad.append(k)
            continue
        if float(arr.std()) < 4.0:
            blanks.append(k)
        diff = 255.0 if prev is None else float(np.abs(arr - prev).mean())
        diffs.append(diff)
        if diff < 0.02:
            if run_start is None:
                run_start = k
        elif run_start is not None:
            runs.append((run_start, k - run_start))
            run_start = None
        prev = arr
    if run_start is not None:
        runs.append((run_start, n - run_start))
    suspicious = []
    for st, ln in runs:
        in_cover = st <= 2 and ln <= hold_frames + 150
        in_outro = st >= outro_static - 12
        if not in_cover and not in_outro and ln > 45:       # 播放段超过 0.75s 完全静止才可疑
            suspicious.append({"from": st, "frames": ln})
    longest = max(runs, key=lambda r: r[1]) if runs else (0, 0)
    return {"missing_or_broken": bad, "blank_frames": blanks,
            "outro_static_from": outro_static, "longest_still": {"from": longest[0], "frames": longest[1], "secs": round(longest[1] / FPS, 2)},
            "suspicious_still_runs": suspicious,
            "mean_abs_frame_diff": round(float(np.mean(diffs)), 3) if diffs else None,
            "ok": not bad and not blanks and not suspicious}


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--mode", default="a", help="叙事模式（默认 a = 四季五组 15 城）")
    ap.add_argument("--speed", type=float, default=1.0, help="倍速，1 = 评审面板「1.0× 舒适」")
    ap.add_argument("--hold", type=int, default=3000, help="片头封面停留毫秒（默认 3000）")
    ap.add_argument("--tail", type=int, default=5000, help="片尾纪念页停留毫秒（默认 5000，自动播放结束后继续推进）")
    ap.add_argument("--workers", type=int, default=4, help="并行录制进程数（默认 4）")
    ap.add_argument("--crf", type=int, default=18, help="x264 CRF（默认 18）")
    ap.add_argument("--preset", default="slow", help="x264 preset（默认 slow）")
    ap.add_argument("--out", default="", help="输出 MP4（默认 prototype/social/mode-a-autoplay-1x-1080x2338-60fps.mp4）")
    ap.add_argument("--frames-dir", default=".work/modea1x/frames", help="帧序列目录（默认 .work/modea1x/frames，已入 .gitignore）")
    ap.add_argument("--encode-only", action="store_true", help="跳过录制，仅用已有帧序列重新编码")
    ap.add_argument("--keep-frames", action="store_true", help="编码成功后保留帧序列（默认删除以释放磁盘）")
    # 内部：子进程工作模式
    ap.add_argument("--worker", nargs=3, metavar=("A", "B", "OUTDIR"), help=argparse.SUPPRESS)
    a = ap.parse_args()

    if a.worker:
        asyncio.run(worker(int(a.worker[0]), int(a.worker[1]), pathlib.Path(a.worker[2]), build_url(a)))
        return

    out = ROOT / (a.out or f"prototype/social/mode-{a.mode}-autoplay-{a.speed:g}x-{FINAL_W}x{FINAL_H}-{FPS}fps.mp4")
    chapters_path = out.with_suffix("").with_suffix(".chapters.json")
    if out.exists() or chapters_path.exists():
        raise SystemExit(f"[abort] 已存在同名成片或章节文件，按素材红线拒绝覆盖：{out}\n"
                         f"         请用 --out 指定新的版本化文件名（例如 …-v2.mp4）")
    frames_dir = ROOT / a.frames_dir
    url = build_url(a)
    tail_frames = round(a.tail / STEP_MS)
    hold_frames = round(a.hold / STEP_MS)

    if not a.encode_only:
        if frames_dir.exists():
            shutil.rmtree(frames_dir)
        frames_dir.mkdir(parents=True, exist_ok=True)
        log(f"[plan] {url}\n[plan] 探针：无截帧快进整卷 …")
        info = asyncio.run(probe(url, tail_frames, a.mode))
        n = info["frames"]
        log(f"[plan] 播放在第 {info['end_frame']} 帧（{info['end_frame'] / FPS:.2f}s）结束；成片 {n} 帧 = {n / FPS:.2f}s @ {FPS}fps；"
            f"封面 {hold_frames} 帧 + 尾页 {tail_frames} 帧；探针 {info['probe_secs']}s，errors={info['errors']}")
        if info["errors"]:
            raise SystemExit("[abort] 探针阶段页面报错，停止录制")
        (frames_dir / "plan.json").write_text(json.dumps({"url": url, "fps": FPS, "frames": n, "end_frame": info["end_frame"],
                                                          "autoplay_start": info["autoplay_start"],
                                                          "chapters": info["chapters"], "hold_frames": hold_frames,
                                                          "tail_frames": tail_frames}, ensure_ascii=False, indent=1), encoding="utf-8")
        bounds = [round(n * i / a.workers) for i in range(a.workers + 1)]
        t0 = time.time()
        procs, logs = [], []
        for i in range(a.workers):
            lf = open(frames_dir / f"worker_{i}.log", "w", encoding="utf-8")
            logs.append(lf)
            procs.append(subprocess.Popen(
                [sys.executable, __file__, "--mode", a.mode, "--speed", str(a.speed), "--hold", str(a.hold),
                 "--worker", str(bounds[i]), str(bounds[i + 1]), str(frames_dir)], stdout=lf, stderr=subprocess.STDOUT))
        while any(pr.poll() is None for pr in procs):
            time.sleep(15)
            have = sum(1 for _ in frames_dir.glob("f*.jpg"))
            el = time.time() - t0
            log(f"[rec] {have}/{n} 帧  elapsed={el:.0f}s  eta={el / max(have, 1) * (n - have):.0f}s")
        for lf in logs:
            lf.close()
        codes = [pr.returncode for pr in procs]
        have = sum(1 for _ in frames_dir.glob("f*.jpg"))
        if any(c != 0 for c in codes) or have != n:
            for i in range(a.workers):
                log(f"[worker {i} rc={codes[i]}] " + (frames_dir / f"worker_{i}.log").read_text(encoding="utf-8")[-600:])
            raise SystemExit(f"[abort] 录制不完整：frames={have}/{n} rc={codes}")
        log(f"[rec] {n} 帧录制完成，用时 {time.time() - t0:.0f}s")
    else:
        plan = json.loads((frames_dir / "plan.json").read_text(encoding="utf-8"))
        n, info = plan["frames"], {"end_frame": plan["end_frame"], "autoplay_start": plan.get("autoplay_start"), "chapters": plan["chapters"]}

    log("[scan] 逐帧体检 …")
    health = scan_frames(frames_dir, n, load_states(frames_dir), hold_frames)
    log(f"[scan] {json.dumps(health, ensure_ascii=False)}")
    if not health["ok"]:
        raise SystemExit("[abort] 帧体检未通过，停止编码")

    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-n", "-loglevel", "error", "-stats", "-framerate", str(FPS), "-i", str(frames_dir / "f%05d.jpg"),
           # JPEG 为全范围(RGB)：显式按 BT.709 矩阵转到 limited range，并用 setparams 把
           # primaries / trc / matrix / range 全部写进码流，各平台播放器表现一致，不会偏色发灰
           "-vf", f"scale={FINAL_W}:{FINAL_H}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,"
                  f"setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv",
           "-c:v", "libx264", "-preset", a.preset, "-crf", str(a.crf), "-profile:v", "high", "-level", "5.1",
           "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
           "-movflags", "+faststart", "-an", str(out)]
    log("[ffmpeg] " + " ".join(cmd))
    t0 = time.time()
    subprocess.run(cmd, check=True)
    log(f"[ffmpeg] 编码完成 {time.time() - t0:.0f}s")

    probe_out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
                                "-show_entries", "stream=width,height,r_frame_rate,nb_read_frames,codec_name,profile,level,pix_fmt",
                                "-show_entries", "format=duration,size,bit_rate", "-of", "json", str(out)],
                               capture_output=True, text=True, encoding="utf-8", check=True).stdout
    meta = json.loads(probe_out)
    chapters_path.write_text(json.dumps({
        "video": out.name, "fps": FPS, "frames": n, "width": FINAL_W, "height": FINAL_H,
        "source": "prototype/index.html" + url.split("index.html", 1)[1], "hold_ms": a.hold, "tail_ms": a.tail,
        "autoplay_start_frame": info.get("autoplay_start"), "autoplay_end_frame": info["end_frame"],
        "chapters": info["chapters"], "health": health, "ffprobe": meta}, ensure_ascii=False, indent=1), encoding="utf-8")
    log("[done] " + json.dumps(meta, ensure_ascii=False))
    log(f"[done] 成片：{out}\n[done] 章节：{chapters_path}")
    if not a.keep_frames:
        shutil.rmtree(frames_dir, ignore_errors=True)
        log(f"[done] 已清理帧序列 {frames_dir}（--keep-frames 可保留）")


if __name__ == "__main__":
    main()
