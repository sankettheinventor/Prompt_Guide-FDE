"""Build the Hall of Manuscripts as one self-contained HTML file.

The site version loads modules, fonts and data as separate files, which browsers
refuse to do from a double-clicked file (file://). This build bundles the scripts
with esbuild, embeds the fonts and prompt data, and writes a single
`dist/prompt-guide-hall.html` that opens straight from disk.

Needs esbuild:  npm install --no-save esbuild   (or set ESBUILD=/path/to/esbuild)
Run:            python tools/build_single_file.py [--theme path/to/music.mp3] [--out file.html]

--theme embeds an opening music track. Use only music you have the rights to share;
a build with a theme is for private use and is written outside the public site.
"""
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HALL = ROOT / "site" / "hall"
OUT = ROOT / "dist" / "prompt-guide-hall.html"

sys.path.insert(0, str(ROOT / "tools"))
import build_site  # noqa: E402  (reuses the prompt loader, so data matches the site)


def esbuild_bin() -> str:
    for cand in [os.environ.get("ESBUILD"), shutil.which("esbuild"), str(ROOT / "node_modules/.bin/esbuild")]:
        if cand and Path(cand).exists():
            return cand
    sys.exit("esbuild not found: run `npm install --no-save esbuild` or set ESBUILD")


def font_url(name: str) -> str:
    data = base64.b64encode((HALL / "fonts" / name).read_bytes()).decode()
    return f"data:font/woff2;base64,{data}"


def data_url(path: Path, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode()}"


def main() -> int:
    args = sys.argv[1:]
    theme = Path(args[args.index("--theme") + 1]) if "--theme" in args else None
    out = Path(args[args.index("--out") + 1]) if "--out" in args else OUT
    tmp = Path(tempfile.mkdtemp())
    shutil.copytree(HALL / "js", tmp / "js")
    shutil.copytree(HALL / "vendor", tmp / "vendor")
    (tmp / "hall.json").write_text(json.dumps(build_site.hall_data(build_site.load_prompts()), ensure_ascii=False), encoding="utf-8")

    main_js = (tmp / "js/main.js").read_text(encoding="utf-8")
    # data comes from the bundle instead of a fetch
    main_js = main_js.replace('import { VERSES } from "./verses.js";',
                              'import { VERSES } from "./verses.js";\nimport HALL_DATA from "../hall.json";', 1)
    main_js, n = re.subn(r'fetch\("data/hall\.json"\)\.then\(\(r\) => \{[^}]*\}\)', "Promise.resolve(HALL_DATA)", main_js)
    assert n == 1, "could not replace the data fetch"
    # fonts are embedded
    for name in ["tiro-deva", "tiro-latin", "hind-600", "hind-500"]:
        main_js = main_js.replace(f'"url(fonts/{name}.woff2)"', f'"url({font_url(name + ".woff2")})"')
    # links to the plain pages do not exist in the single file
    main_js = main_js.replace('$("#s-page").href = `prompts/${p.name}/`;', "")
    main_js = main_js.replace('location.replace("library/")', 'location.replace("https://sankettheinventor.github.io/Prompt_Guide-FDE/library/")')
    main_js = main_js.replace('<a href="library/">Open it now</a>', '<a href="https://sankettheinventor.github.io/Prompt_Guide-FDE/library/">Open it online</a>')
    (tmp / "js/main.js").write_text(main_js, encoding="utf-8")

    world = (tmp / "js/world.js").read_text(encoding="utf-8")
    world = world.replace('from "three/addons/', 'from "../vendor/addons/')
    (tmp / "js/world.js").write_text(world, encoding="utf-8")

    bundle = tmp / "bundle.js"
    subprocess.run([esbuild_bin(), str(tmp / "js/main.js"), "--bundle", "--format=iife", "--minify",
                    "--target=es2020", f"--alias:three={tmp / 'vendor/three.module.min.js'}",
                    f"--outfile={bundle}", "--log-level=warning"], check=True)
    js = bundle.read_text(encoding="utf-8").replace("</script", "<\\/script")

    css = (HALL / "hall.css").read_text(encoding="utf-8")
    css = re.sub(r"url\(fonts/([\w-]+\.woff2)\)", lambda m: f"url({font_url(m.group(1))})", css)

    html = (HALL / "index.html").read_text(encoding="utf-8")
    html = re.sub(r'<link rel="preload"[^>]*>\n', "", html)
    html = html.replace('<link rel="stylesheet" href="hall.css">', f"<style>\n{css}\n</style>")
    html = re.sub(r'<script type="importmap">.*?</script>\n', "", html, flags=re.S)
    narration = {f.stem: data_url(f, "audio/mpeg") for f in sorted((HALL / "narration").glob("*.mp3"))}
    pre = f"window.__NARRATION={json.dumps(narration)};"
    if theme:
        pre += f"window.__THEME={json.dumps(data_url(theme, 'audio/mpeg'))};"
    html = html.replace('<script type="module" src="js/main.js"></script>', f"<script>{pre}</script>\n<script>\n{js}\n</script>")
    # remove links that point at the plain site pages
    html = html.replace('    <a href="library/">Library</a>\n', "")
    html = html.replace('        <a class="s-page" id="s-page" href="prompts/">Its own page</a>\n',
                        '        <a class="s-page" id="s-page" hidden></a>\n')
    html = re.sub(r'    <p class="l-plain">.*?</p>\n', "", html)
    html = html.replace('<a href="library/">Open the plain library</a>',
                        '<a href="https://sankettheinventor.github.io/Prompt_Guide-FDE/library/">Open the plain library online</a>')
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    shutil.rmtree(tmp)
    print(f"Wrote {out} ({out.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
