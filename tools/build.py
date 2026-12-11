"""Összerakja az önálló nyujtas.html-t: a sablonba beágyazza az engine.js-t."""
from pathlib import Path

root = Path(__file__).resolve().parent.parent
tpl = (Path(__file__).parent / "nyujtas.template.html").read_text(encoding="utf-8")
engine = (root / "engine.js").read_text(encoding="utf-8")
(root / "nyujtas.html").write_text(tpl.replace("/*ENGINE*/", engine), encoding="utf-8", newline="\n")
print("nyujtas.html kész")
