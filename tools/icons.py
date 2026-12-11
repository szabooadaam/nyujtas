"""App-ikonok a rajzmotorral: a csípőhajlító-nyújtás figurája teal alapon."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
html = """<!DOCTYPE html><html><head><style>
html,body{margin:0;width:100%;height:100%;overflow:hidden}
#i{width:100vw;height:100vh;background:radial-gradient(circle at 30% 20%,#3f8a9e,#1f5363 70%,#173f4b)}
#i svg{width:100%;height:100%}
.ny{color-scheme:light;--ny-near:#ffffff;--ny-far:#9fd0dc;--ny-hi:#ff6a2f;--ny-ol:#0c2b34;--ny-skin:#f6cda9;--ny-hair:#4a3a30;--ny-arrow:#ffd166;--ny-shadow:rgba(0,0,0,.25);--ny-mat:#6fb8a3;--ny-matd:#0c2b34}
</style></head><body><div id="i"></div>
<script src="ENGINE"></script><script>
const e=NY.EX.find(x=>x.id==='csipohajlito');
const f=NY.frameKey(e,1);
document.getElementById('i').innerHTML='<svg class="ny" viewBox="46 99 270 270">'+NY.PROPS.yoga+f.svg+'</svg>';
</script></body></html>""".replace("ENGINE", (root / "engine.js").as_uri())
tmp = root / "tools" / "_icon.html"
tmp.write_text(html, encoding="utf-8")
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size in (("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180)):
        pg = b.new_page(viewport={"width": size, "height": size})
        pg.goto(tmp.as_uri())
        pg.wait_for_timeout(150)
        pg.screenshot(path=str(root / "icons" / name))
        pg.close()
    b.close()
tmp.unlink()
print("ikonok kész")
