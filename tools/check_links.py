"""Check that every internal href/src in the site resolves to a real file."""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
pages = sorted(root.glob("*.html")) + sorted(root.glob("destinations/*.html"))
broken = []
for page in pages:
    for m in re.finditer(r'(?:href|src)="([^"]+)"', page.read_text(encoding="utf-8")):
        url = m.group(1)
        if url.startswith(("http://", "https://", "mailto:", "#")):
            continue
        path_part = url.split("#")[0].split("?")[0]
        if not path_part:
            continue
        target = (page.parent / path_part).resolve()
        if not target.exists():
            broken.append(f"{page.relative_to(root)}: {url}")
if broken:
    print("\n".join(broken))
    print(f"BROKEN: {len(broken)}")
    sys.exit(1)
print(f"OK: checked {len(pages)} pages, all internal links resolve")
