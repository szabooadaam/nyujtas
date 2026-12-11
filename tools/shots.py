"""Képernyőképek: minden gyakorlat mindkét kulcspozíciója, világos és sötét témában.
Használat: python tools/shots.py <kimeneti mappa> [light|dark ...]"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
themes = sys.argv[2:] or ["light", "dark"]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1100, "height": 900}, device_scale_factor=1)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto((root / "nyujtas.html").as_uri())
    pg.wait_for_timeout(300)
    for th in themes:
        pg.evaluate(f"__setTheme('{th}')")
        for k in (0, 1):
            pg.evaluate(f"__renderKey({k})")
            cards = pg.query_selector_all(".card")
            for i, c in enumerate(cards):
                c.query_selector(".stage").screenshot(path=str(out / f"{th}_{i+1:02d}_{k}.png"))
    pg.evaluate("__setTheme('light')")
    pg.screenshot(path=str(out / "page.png"), full_page=False)
    print("hibák:", errs or "nincs")
    b.close()

# összesítő lap: soronként egy gyakorlat, két kulcspozíció egymás mellett
from PIL import Image
for th in themes:
    ims = [[Image.open(out / f"{th}_{i:02d}_{k}.png") for k in (0, 1)] for i in range(1, 15)]
    w, h = ims[0][0].size
    for part, rng in (("a", range(0, 7)), ("b", range(7, 14))):
        sheet = Image.new("RGB", (w * 2 + 10, (h + 6) * len(rng)), "white")
        for r, i in enumerate(rng):
            for k in (0, 1):
                sheet.paste(ims[i][k], (k * (w + 10), r * (h + 6)))
        sheet.save(out / f"sheet_{th}_{part}.png")
