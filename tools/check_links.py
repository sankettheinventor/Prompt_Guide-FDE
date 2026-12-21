"""Check every internal link and asset in the built site resolves to a file.

Usage: python tools/check_links.py [site_dir]   (default: _site)
External links are listed, not fetched. Exit code 1 on any broken link.
"""
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
BASE = "/Prompt_Guide-FDE/"


def main() -> int:
    site = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "_site"
    broken, external, checked = [], set(), 0
    for page in sorted(site.rglob("*.html")):
        text = page.read_text(encoding="utf-8")
        ids = set(re.findall(r'id="([^"]+)"', text))
        for attr, url in re.findall(r'(href|src)="([^"]+)"', text):
            if url.startswith(("http://", "https://", "mailto:", "data:")):
                external.add(url)
                continue
            checked += 1
            parsed = urlparse(url)
            if not parsed.path:
                if parsed.fragment and parsed.fragment not in ids:
                    broken.append(f"{page.relative_to(site)}: missing anchor #{parsed.fragment}")
                continue
            path = unquote(parsed.path)
            target = site / path[len(BASE):] if path.startswith(BASE) else (page.parent / path)
            target = target.resolve()
            if target.is_dir():
                target = target / "index.html"
            if not target.exists():
                broken.append(f"{page.relative_to(site)}: {url}")
    print(f"Checked {checked} internal links and assets; {len(external)} distinct external links not fetched.")
    for b in broken:
        print("BROKEN", b)
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
