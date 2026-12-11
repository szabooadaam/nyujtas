"""Az app tesztje iPhone 17 méretben (402×874). Helyi szervert indít a projekt gyökeréből.
Használat: python tools/apptest.py <kimeneti mappa>"""
import sys, threading, functools, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
H.log_message = lambda *a: None
srv = socketserver.TCPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{port}/"

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 402, "height": 874}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page(); pg.set_default_timeout(4000)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.goto(url); pg.wait_for_timeout(800)
    for t in ("most", "nyujtas", "erosites", "henger", "info"):
        pg.click(f'.tab[data-tab="{t}"]'); pg.wait_for_timeout(500)
        pg.screenshot(path=str(out / f"tab_{t}.png"))
    pg.evaluate("__ny.setTheme('dark')"); pg.click('.tab[data-tab="nyujtas"]'); pg.wait_for_timeout(400)
    pg.screenshot(path=str(out / "tab_nyujtas_dark.png"))
    pg.evaluate("__ny.setTheme('light')")
    # lejátszó: időzítő
    pg.click('.ex[data-id="csipohajlito"]'); pg.wait_for_timeout(600)
    pg.click("#pMain"); pg.wait_for_timeout(1300)
    left = pg.inner_text("#pBig")
    pg.screenshot(path=str(out / "player_sec.png"))
    pg.evaluate("__ny.S.run=29500"); pg.wait_for_timeout(900)
    done = pg.inner_text("#pBig"), pg.inner_text("#pMain")
    # húzás balra -> következő
    box = pg.query_selector("#pStage").bounding_box()
    y = box["y"] + box["height"] / 2
    pg.mouse.move(300, y); pg.mouse.down(); pg.mouse.move(120, y + 5, steps=6); pg.mouse.up(); pg.wait_for_timeout(500)
    pos_after_swipe = pg.inner_text("#pPos")
    pg.click("#pClose"); pg.wait_for_timeout(500)
    # ismétlésszámláló
    pg.click('.tab[data-tab="erosites"]'); pg.wait_for_timeout(300)
    pg.click('.ex[data-id="hid"]'); pg.wait_for_timeout(500)
    pg.click("#pMain"); pg.evaluate("__ny.S.run=__ny.S.run+3*4400+200"); pg.wait_for_timeout(300)
    reps = pg.inner_text("#pBig") + " " + pg.inner_text("#pSub")
    pg.screenshot(path=str(out / "player_reps.png"))
    pg.click("#pClose"); pg.wait_for_timeout(400)
    # rutin: az első gyakorlat vége után automatikusan továbblép
    pg.click('.tab[data-tab="henger"]'); pg.wait_for_timeout(300)
    pg.click("#v-henger .routine"); pg.wait_for_timeout(500)
    pg.evaluate("__ny.S.run=59900"); pg.wait_for_timeout(600)
    nxt = pg.inner_text("#pNext")
    pg.screenshot(path=str(out / "player_routine_next.png"))
    pg.evaluate("__ny.S.next=50"); pg.wait_for_timeout(500)
    routine = pg.inner_text("#pPos"), pg.inner_text("#pMain")
    pg.click("#pClose")
    # párna: csak információ
    pg.click('.tab[data-tab="most"]'); pg.click('.ex[data-id="parna"]'); pg.wait_for_timeout(500)
    pg.screenshot(path=str(out / "player_info.png"))
    sw = pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&(r.active||r.installing||r.waiting)))")
    print("1,3 mp után:", left, "| vége:", done, "| húzás után:", pos_after_swipe)
    print("ismétlés:", reps, "| rutin felirat:", nxt, "| rutin után:", routine)
    print("service worker:", sw, "| hibák:", errs or "nincs")
    b.close()
srv.shutdown()
