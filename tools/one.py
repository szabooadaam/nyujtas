"""Egy gyakorlat két kulcspozíciója világos és sötét témában, egy lapon.
Használat: python tools/one.py <kártya sorszáma, 1-től> <kimeneti png>"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
root = Path(__file__).resolve().parent.parent
i, out = int(sys.argv[1]) - 1, Path(sys.argv[2])
ims = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1100, "height": 900})
    pg.goto((root / "nyujtas.html").as_uri()); pg.wait_for_timeout(300)
    for th in ("light", "dark"):
        pg.evaluate(f"__setTheme('{th}')")
        for k in (0, 1):
            pg.evaluate(f"__renderKey({k})")
            f = out.with_name(f"_{th}{k}.png")
            pg.query_selector_all(".card")[i].query_selector(".stage").screenshot(path=str(f)); ims.append(Image.open(f))
    b.close()
w, h = ims[0].size
s = Image.new("RGB", (w * 2 + 10, h * 2 + 10), "white")
for n, im in enumerate(ims): s.paste(im, ((n % 2) * (w + 10), (n // 2) * (h + 10)))
s.save(out)
