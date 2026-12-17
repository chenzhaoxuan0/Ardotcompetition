#!/usr/bin/env python3
"""
折行 2026 · BONUS ② 社媒长卷演示视频录制器（60fps / 9:16）

方法（遵循 docs/motion-spec-v1.md §5「确定性 60fps 录屏」）：
  * 视口 390x844，deviceScaleFactor=3（捕获 1170x2532 像素级素材）
  * 滚动由【真实 wheel 事件】驱动（CDP Input.dispatchMouseEvent / mouseWheel），
    由闭环伺服把每帧滚动位置精确推进 10px，绝不使用 scrollTo 瞬移
  * 捕获前调用 gsap.ticker.sleep() 冻结页面时间轴，消除截图期间的位置漂移
  * ffmpeg -framerate 60 合成无掉帧 MP4

用法：
  python scripts/record_longscroll_video.py [--out prototype/social/longscroll-demo-9x16.mp4]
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

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROTO = ROOT / "prototype" / "longscroll.html"
VIEW_W, VIEW_H = 390, 844
DSF = 3
SCROLL_STEP_PX = 10.0          # 每帧步进 10px（motion-spec §5）
FPS = 60
INTRO_HOLD_FRAMES = 72        # 1.2s 开场停留
OUTRO_HOLD_FRAMES = 150       # 2.5s 尾页停留
DWELL_FRAMES = 36             # 0.6s 标杆城停留
DWELL_CITIES = ["beijing", "chongqing", "hangzhou"]   # p=0.48 停留态
DWELL_P = 0.48
FINAL_W, FINAL_H = 1080, 1920

WHEEL_KWARGS = {"type": "mouseWheel", "x": 195, "y": 400,
                "deltaX": 0, "pointerType": "mouse"}


async def read_y(pg):
    return await pg.evaluate("() => window.scrollY")


async def wheel(cdp, d):
    await cdp.send("Input.dispatchMouseEvent", dict(WHEEL_KWARGS, deltaY=d))


async def freeze(pg):
    await pg.evaluate("() => gsap.ticker.sleep()")


async def wake(pg):
    await pg.evaluate("() => gsap.ticker.wake()")


async def capture(cdp, path, scroll_y):
    """CDP 的 clip 使用【文档坐标】（非视口坐标），必须叠加当前 scrollY，
    否则滚动后截到的是文档顶部的空白区。"""
    res = await cdp.send("Page.captureScreenshot", {
        "format": "jpeg", "quality": 92, "captureBeyondViewport": False,
        "clip": {"x": 0, "y": scroll_y, "width": VIEW_W, "height": VIEW_H, "scale": DSF}})
    path.write_bytes(base64.b64decode(res["data"]))


async def seek_to(pg, cdp, target, max_iter=260):
    """闭环伺服：仅用真实 wheel 事件把滚动位置推到 target（不瞬移）。"""
    for _ in range(max_iter):
        y = await read_y(pg)
        if y >= target - 0.3:
            return y, True
        d = max(2.0, min(40.0, (target - y) * 0.25))
        await wheel(cdp, d)
        await asyncio.sleep(0.005)
    y = await read_y(pg)
    return y, False


def build_plan(info):
    slots = {s["id"]: s for s in info["slots"]}
    total = float(info["totalScroll"])
    S = float(info["S"])
    dwells = []
    for cid in DWELL_CITIES:
        if cid in slots:
            dwells.append((float(slots[cid]["T0"]) + DWELL_P * S, cid))
    dwells.sort()

    plan = [(0.0, "hold", None)] * INTRO_HOLD_FRAMES
    y = 0.0
    di = 0
    while y <= total:
        if di < len(dwells) and y <= dwells[di][0] < y + SCROLL_STEP_PX:
            y = dwells[di][0]
            plan.extend([(y, "hold", dwells[di][1])] * DWELL_FRAMES)
            di += 1
            continue
        if y >= total - SCROLL_STEP_PX:
            y = total
            plan.append((y, "scroll", None))
            break
        plan.append((y, "scroll", None))
        y += SCROLL_STEP_PX
    plan.extend([(total, "hold", "outro")] * OUTRO_HOLD_FRAMES)
    return plan, total, dwells


async def run(args):
    frames_dir = ROOT / args.frames
    if frames_dir.exists():
        shutil.rmtree(frames_dir)
    frames_dir.mkdir(parents=True, exist_ok=True)

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=[
            "--force-color-profile=srgb", "--font-render-hinting=none",
            "--disable-lcd-text", "--hide-scrollbars"])
        ctx = await browser.new_context(viewport={"width": VIEW_W, "height": VIEW_H},
                                        device_scale_factor=DSF)
        pg = await ctx.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append(f"{m.type}: {m.text}")
              if m.type == "error" else None)
        await pg.goto(PROTO.as_uri(), wait_until="load")
        await pg.wait_for_function("() => !!window.__LS", timeout=20000)
        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(1200)

        info = await pg.evaluate("() => window.__LS.info()")
        plan, total, dwells = build_plan(info)
        print(f"[plan] slots={len(info['slots'])} totalScroll={total:.1f} "
              f"frames={len(plan)} duration={len(plan)/FPS:.2f}s")
        print(f"[plan] dwells={[(round(d,1),c) for d,c in dwells]}")

        cdp = await ctx.new_cdp_session(pg)
        manifest = []
        t0 = time.time()
        last_hold_y = None
        for i, (y, mode, tag) in enumerate(plan):
            if mode == "scroll":
                reached, ok = await seek_to(pg, cdp, y)
                if not ok:
                    print(f"[warn] frame {i}: seek stalled at {reached:.1f} target {y:.1f}")
                await freeze(pg)
                actual = await read_y(pg)
                await capture(cdp, frames_dir / f"{i:05d}.jpg", actual)
                await wake(pg)
            else:
                if last_hold_y != y:
                    await seek_to(pg, cdp, y)
                    await asyncio.sleep(0.45)   # 让 Lenis 收敛、纸张呼吸动效起势
                    last_hold_y = y
                actual = await read_y(pg)
                await capture(cdp, frames_dir / f"{i:05d}.jpg", actual)
            manifest.append({"frame": i, "target_y": round(y, 2),
                             "actual_y": round(actual, 2), "mode": mode, "tag": tag})
            if i % 100 == 0:
                el = time.time() - t0
                eta = el / max(i, 1) * (len(plan) - i)
                print(f"[rec] {i}/{len(plan)} y={actual:.1f} "
                      f"elapsed={el:.0f}s eta={eta:.0f}s", flush=True)

        await browser.close()

    (frames_dir.parent / "video-manifest.json").write_text(
        json.dumps({"fps": FPS, "frames": len(plan), "total_scroll": total,
                    "capture": f"{VIEW_W}x{VIEW_H}@{DSF}x",
                    "final_size": f"{FINAL_W}x{FINAL_H}",
                    "scroll_step_px": SCROLL_STEP_PX,
                    "dwells": [[round(d, 1), c] for d, c in dwells],
                    "frame_log": manifest}, ensure_ascii=False, indent=1),
        encoding="utf-8")

    out = ROOT / args.out
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y", "-framerate", str(FPS), "-i", str(frames_dir / "%05d.jpg"),
           "-vf", f"scale={FINAL_W}:{FINAL_H}:flags=lanczos",
           "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
           "-movflags", "+faststart", str(out)]
    print("[ffmpeg]", " ".join(cmd))
    subprocess.run(cmd, check=True)
    print(f"[done] {out}  ({len(plan)/FPS:.2f}s @ {FPS}fps)")
    if errors:
        print("[page-errors]", errors[:10])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="prototype/social/longscroll-demo-9x16.mp4")
    ap.add_argument("--frames", default=".work/frames")
    asyncio.run(run(ap.parse_args()))


if __name__ == "__main__":
    main()
