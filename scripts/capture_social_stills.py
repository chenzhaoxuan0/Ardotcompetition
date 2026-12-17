#!/usr/bin/env python3
"""
折行 2026 · BONUS ② 社媒组图素材截取（3:4 合成用源图）

抓取：
  * 3 座标杆城停留态（p=0.48，黄金线落位）—— 供三联图
  * 分享卡尾页（outro 终点）—— 供尾页组图
  * 间奏（intermezzo）停留态 —— 备选素材

注意：CDP Page.captureScreenshot 的 clip 为【文档坐标】，
      必须叠加当前 scrollY，否则滚动后截到文档顶部空白。
"""
import asyncio
import base64
import pathlib

from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROTO = ROOT / "prototype" / "longscroll.html"
OUT = ROOT / ".work" / "stills"
VIEW_W, VIEW_H, DSF = 390, 844, 3

CITY_SHOTS = [("beijing", 0.48), ("chongqing", 0.48), ("hangzhou", 0.48),
              ("shanghai", 0.48), ("sanya", 0.48), ("chengdu", 0.48)]


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=[
            "--force-color-profile=srgb", "--font-render-hinting=none",
            "--disable-lcd-text", "--hide-scrollbars"])
        ctx = await browser.new_context(viewport={"width": VIEW_W, "height": VIEW_H},
                                        device_scale_factor=DSF)
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(PROTO.as_uri(), wait_until="load")
        await pg.wait_for_function("() => !!window.__LS", timeout=20000)
        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(1200)
        cdp = await ctx.new_cdp_session(pg)

        async def shot(name):
            sy = await pg.evaluate("() => window.scrollY")
            res = await cdp.send("Page.captureScreenshot", {
                "format": "jpeg", "quality": 95, "captureBeyondViewport": False,
                "clip": {"x": 0, "y": sy, "width": VIEW_W, "height": VIEW_H, "scale": DSF}})
            (OUT / f"{name}.jpg").write_bytes(base64.b64decode(res["data"]))
            print(f"[shot] {name}  scrollY={sy:.0f}")

        for cid, pp in CITY_SHOTS:
            await pg.evaluate("(a) => window.__LS.jumpToCity(a[0], a[1])", [cid, pp])
            await pg.wait_for_timeout(900)
            await shot(f"city_{cid}_p{pp}")

        await pg.evaluate("""() => {
            const i = window.__LS.info();
            const g = i.slots.find(s => s.type === 'intermezzo');
            window.__LS.jumpToY(g.T0 + 0.48 * i.S);
        }""")
        await pg.wait_for_timeout(900)
        await shot("intermezzo_thatday")

        await pg.evaluate("() => window.__LS.jumpToY(window.__LS.info().totalScroll)")
        await pg.wait_for_timeout(1000)
        await shot("outro_sharecard")

        await pg.evaluate("() => window.__LS.jumpToY(0)")
        await pg.wait_for_timeout(700)
        await shot("intro")

        print("[errors]", errs[:5])
        await browser.close()


asyncio.run(main())
