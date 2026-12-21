"""Build the GitHub Pages site from the repository files.

The prompt files, TEMPLATE.md, EVAL-GATE.md, context/, results/, fde/ and
site/content/ are the only sources. Nothing on the site is written by hand.

Usage:
  python tools/build_site.py                 build into _site/
  python tools/build_site.py --write-readme  also refresh the README index
  python tools/build_site.py --check-readme  fail if the README index is stale
"""
from __future__ import annotations

import html
import json
import re
import shutil
import sys
import zipfile
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
CFG = json.loads((ROOT / "site" / "config.json").read_text(encoding="utf-8"))
CATS = dict(CFG["categories"])
EFFORT_ORDER = {"low": 0, "medium": 1, "high": 2}
BASE_PATH = "/" + CFG["base_url"].split("://", 1)[1].split("/", 1)[1]
README_START, README_END = "<!-- INDEX:START -->", "<!-- INDEX:END -->"
SPLIT = "<!-- ===== NOT SENT TO THE MODEL ===== -->"
PART_TAGS = ["role", "expert_profile", "goal", "success_criteria", "constraints",
             "method", "examples", "output_format", "uncertainty", "self_check",
             "context_pack", "documents", "task"]
esc = html.escape


# ---------------------------------------------------------------- parsing
def front_matter(text: str) -> tuple[dict, str]:
    if not text.startswith("---"):
        return {}, text
    _, head, body = text.split("---", 2)
    meta = {}
    for line in head.strip().splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    return meta, body.lstrip("\n")


def load_prompts() -> list[dict]:
    results = {}
    for f in sorted((ROOT / "results").glob("*.json")):
        r = json.loads(f.read_text(encoding="utf-8"))
        results.setdefault(r["prompt"], []).append(r)
    prompts = []
    for f in sorted((ROOT / "prompts").rglob("*.md")):
        meta, body = front_matter(f.read_text(encoding="utf-8"))
        model_part, _, eval_part = body.partition(SPLIT)
        model_text = model_part.strip()
        slots = re.findall(r"\{\{(.*?)\}\}", model_text, flags=re.S)
        tested = meta.get("tested_on", "").lower()
        status = "draft" if tested.startswith("not yet tested") else "tested"
        tag = re.search(r"<role>\s*(.*?)\s*</role>", model_text, flags=re.S)
        goal = re.search(r"<goal>\s*(.*?)\s*</goal>", model_text, flags=re.S)
        prompts.append({
            "name": meta["name"],
            "summary": meta.get("summary", ""),
            "version": meta.get("version", ""),
            "category": meta.get("category", f.parent.name),
            "effort": meta.get("effort", ""),
            "token_budget": meta.get("token_budget", ""),
            "tested_on": meta.get("tested_on", ""),
            "changelog": meta.get("changelog", ""),
            "status": status,
            "role": " ".join(tag.group(1).split()) if tag else "",
            "goal": " ".join(goal.group(1).split()) if goal else "",
            "model_text": model_text,
            "slots": [" ".join(s.split()) for s in slots],
            "eval_md": eval_part.strip(),
            "results": results.get(meta["name"], []),
            "src": f.relative_to(ROOT).as_posix(),
        })
    prompts.sort(key=lambda p: (list(CATS).index(p["category"]), p["name"]))
    return prompts


def template_parts() -> list[dict]:
    """The 15-part anatomy, read from the Part map table in TEMPLATE.md."""
    parts = []
    for line in (ROOT / "TEMPLATE.md").read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 4 and (cells[0].isdigit() or cells[0] == "--"):
            num, part, where, why = cells
            parts.append({
                "num": num,
                "label": re.sub(r"[`<>]", "", part).replace("_", " "),
                "tag": re.sub(r"[`<>]|\s.*", "", part),
                "where": where,
                "why": why,
                "boundary": num == "--",
            })
    return parts


# ---------------------------------------------------------------- links
def md_to_html(md_text: str, src: Path, depth: int, routes: dict) -> str:
    out = markdown.markdown(md_text, extensions=["tables", "fenced_code", "sane_lists"])

    def fix(m):
        href = m.group(1)
        if re.match(r"^[a-z]+:|^#|^mailto:", href):
            return m.group(0)
        path, _, frag = href.partition("#")
        target = (src.parent / path).resolve()
        try:
            rel = target.relative_to(ROOT).as_posix()
        except ValueError:
            return m.group(0)
        if rel in routes:
            new = "../" * depth + routes[rel]
        elif (ROOT / rel).exists():
            new = f"{CFG['repo_url']}/blob/main/{rel}"
        else:
            new = href  # site-relative link written for the site itself
        return f'href="{new}{("#" + frag) if frag else ""}"'

    return re.sub(r'href="([^"]+)"', fix, out)


# ---------------------------------------------------------------- page shell
NAV = [("library/", "Library"), ("prompts/", "Prompts"), ("results/", "Results"), ("why-it-works/", "Why it works"),
       ("guides/", "Guides"), ("fde/", "FDE case studies")]


def page(title: str, body: str, depth: int, path: str, desc: str = "", absolute: bool = False) -> str:
    up = BASE_PATH if absolute else "../" * depth
    desc = desc or CFG["tagline"]
    url = CFG["base_url"] + path
    nav = "".join(
        f'<a href="{up}{href}"{" aria-current=page" if path.startswith(href) else ""}>{label}</a>'
        for href, label in NAV)
    full_title = title if title == CFG["title"] else f"{title} | {CFG['title']}"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full_title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{esc(full_title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{CFG['base_url']}assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#07142c">
<link rel="icon" href="{up}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="{up}fonts/hind-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{up}assets/style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-head">
  <div class="wrap head-row">
    <a class="brand" href="{up}index.html" title="Back to the hall"><span class="brand-mark" aria-hidden="true"></span>{CFG['title']}<span class="brand-by">by {CFG['owner']}</span></a>
    <nav aria-label="Main">{nav}<a href="{CFG['repo_url']}">GitHub</a></nav>
    <a class="hall-link" href="{up}index.html">Enter the hall</a>
  </div>
</header>
<main id="main" class="wrap">
{body}
</main>
<footer class="site-foot">
  <div class="wrap foot-row">
    <p>Generated from the files in <a href="{CFG['repo_url']}">the repository</a>. Every prompt is a draft until it passes a blind output test.</p>
    <p><a href="{up}downloads/prompt-guide.zip">Download the whole library (zip)</a></p>
  </div>
</footer>
<script type="module">import {{ dissolve }} from "{up}js/sand.js"; window.sandDissolve = dissolve;</script>
<script src="{up}assets/app.js" defer></script>
</body>
</html>
"""


def anatomy_strip(parts: list[dict], link_prefix: str | None) -> str:
    cells = []
    for p in parts:
        if p["boundary"]:
            cells.append('<li class="strip-boundary" aria-hidden="true"><span>cache boundary</span></li>')
            continue
        target = f' data-target="{link_prefix}{p["tag"]}"' if link_prefix is not None else ""
        cells.append(
            f'<li><button type="button" class="strip-cell" aria-pressed="false" '
            f'data-why="{esc(p["why"])}" data-where="{esc(p["where"])}" data-label="{esc(p["label"])}"{target}>'
            f'<span class="strip-num">{esc(p["num"])}</span><span class="strip-name">{esc(p["label"])}</span></button></li>')
    return ('<div class="strip"><ol class="strip-cells">' + "".join(cells) + '</ol>'
            '<p class="strip-note" aria-live="polite">Select a part to see what it does and why it is there.</p></div>')


def badge(status: str) -> str:
    if status == "draft":
        return '<span class="badge badge-draft">Draft, not yet tested</span>'
    return '<span class="badge badge-tested">Output-tested</span>'


def highlight_prompt(text: str) -> str:
    """Escape the prompt and wrap each template part so the strip can jump to it."""
    out, pos = [], 0
    pattern = re.compile(r"<(" + "|".join(PART_TAGS) + r")>(.*?)</\1>", re.S)
    for m in pattern.finditer(text):
        out.append(esc(text[pos:m.start()]))
        tag = m.group(1)
        out.append(f'<span class="part" id="part-{tag}"><span class="tag">&lt;{tag}&gt;</span>'
                   f'{esc(m.group(2))}<span class="tag">&lt;/{tag}&gt;</span></span>')
        pos = m.end()
    rest = esc(text[pos:])
    out.append(rest)
    joined = "".join(out)
    joined = joined.replace("=== CACHE BOUNDARY ===", '<span class="boundary-line">=== CACHE BOUNDARY ===</span>')
    joined = re.sub(r"(\{\{.*?\}\})", r'<mark class="slot">\1</mark>', joined, flags=re.S)
    return joined


# ---------------------------------------------------------------- pages
def build_home(prompts, parts) -> str:
    n = len(prompts)
    tested = sum(p["status"] == "tested" for p in prompts)
    reviewed = sum(1 for p in prompts if p["results"])
    by_cat = []
    for key, label in CATS.items():
        items = [p for p in prompts if p["category"] == key]
        links = "".join(f'<li><a href="../prompts/{p["name"]}/">{esc(p["name"])}</a><span>{esc(p["summary"])}</span></li>'
                        for p in items)
        by_cat.append(f'<section class="cat-block"><h3>{label}</h3><ul class="plain-list">{links}</ul></section>')
    body = f"""
<section class="hero">
  <h1>{esc(CFG['tagline'])}</h1>
  <p class="lede">A library of {n} prompts for engineering leadership, analysis, engineering, security and documentation work with Claude. Each one is built from the same fifteen parts, carries its own scoring checklist, and says honestly whether it has been tested.</p>
  <p class="hero-actions"><a class="btn btn-primary" href="../prompts/">Browse the prompts</a><a class="btn" href="../why-it-works/">See the evidence</a><a class="btn" href="../index.html">Walk the hall</a></p>
</section>
<section class="anatomy" aria-labelledby="anatomy-h">
  <h2 id="anatomy-h">Every prompt has the same fifteen parts</h2>
  <p>Select a part to see what it does. The parts before the cache boundary stay identical between runs, so they can be cached; your material and the task come after it, with a short recap last, where models pay most attention.</p>
  {anatomy_strip(parts, None)}
</section>
<section class="status-row" aria-labelledby="status-h">
  <h2 id="status-h">Where testing stands</h2>
  <table class="ratings">
    <tbody>
      <tr><th scope="row">Prompts in the library</th><td>{n}</td></tr>
      <tr><th scope="row">Passed the blind output test</th><td>{tested}</td></tr>
      <tr><th scope="row">Design-reviewed against an expert checklist</th><td>{reviewed}</td></tr>
    </tbody>
  </table>
  <p><a href="../results/">How results are recorded</a></p>
</section>
<section class="catalogue-preview" aria-labelledby="cats-h">
  <h2 id="cats-h">What's in the library</h2>
  <div class="cat-grid">{''.join(by_cat)}</div>
</section>
"""
    return page("Library", body, 1, "library/", "The plain library: every prompt, its parts, and where testing stands.")


def build_catalogue(prompts) -> str:
    rows = []
    for p in prompts:
        rows.append(f"""<li class="cat-row" data-category="{p['category']}" data-effort="{p['effort']}" data-status="{p['status']}" data-text="{esc((p['name'] + ' ' + p['summary'] + ' ' + p['role']).lower())}">
  <a class="row-name" href="{p['name']}/">{esc(p['name'])}</a>
  <p class="row-summary">{esc(p['summary'])}</p>
  <dl class="row-meta"><div><dt>Area</dt><dd>{CATS[p['category']]}</dd></div><div><dt>Effort</dt><dd>{esc(p['effort'])}</dd></div><div><dt>Version</dt><dd>{esc(p['version'])}</dd></div></dl>
  {badge(p['status'])}
</li>""")
    opts = "".join(f'<option value="{k}">{v}</option>' for k, v in CATS.items())
    body = f"""
<h1>Prompts</h1>
<p class="lede">{len(prompts)} prompts. Search or filter, then open one to fill it in and copy it.</p>
<form class="filters" role="search" onsubmit="return false">
  <label>Search <input type="search" id="q" placeholder="for example: schema, incident, stakeholders" autocomplete="off"></label>
  <label>Area <select id="f-category"><option value="">All areas</option>{opts}</select></label>
  <label>Effort <select id="f-effort"><option value="">Any effort</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
  <label>Status <select id="f-status"><option value="">Any status</option><option value="draft">Draft</option><option value="tested">Output-tested</option></select></label>
</form>
<p class="filter-count" id="count" aria-live="polite">Showing all {len(prompts)} prompts.</p>
<ul class="cat-list" id="list">{''.join(rows)}</ul>
<p class="empty" id="empty" hidden>No prompts match. Clear the search or choose "All areas".</p>
"""
    return page("Prompts", body, 1, "prompts/", "Search and filter the prompt library.")


def build_prompt_page(p, parts, routes) -> str:
    slots_html = ""
    if p["slots"]:
        fields = []
        for i, s in enumerate(p["slots"]):
            fields.append(f'<label class="slot-field"><span>{esc(s)}</span>'
                          f'<textarea data-slot="{i}" rows="{4 if len(s) > 40 or "content" in s else 2}"></textarea></label>')
        slots_html = f"""
<details class="fill" open>
  <summary>Fill in the slots ({len(p['slots'])})</summary>
  <p>Type your material into each field. Empty fields stay as their placeholder.</p>
  <div class="slot-fields">{''.join(fields)}</div>
  <p class="fill-actions"><button type="button" class="btn btn-primary" data-copy="filled">Copy filled prompt</button></p>
</details>"""
    results_html = ('<p>No output test recorded yet. When it runs, this section shows the one-line prompt vs. '
                    'typical-prompt vs. library-prompt scores from gate 3 of the evaluation gate.</p>')
    for r in p["results"]:
        rows = "".join(f'<tr><th scope="row">{esc(c["label"])}</th><td>{c["score"]} / {r["max_score"]}</td></tr>'
                       for c in r["contenders"])
        results_html += (f'<h3>Design review, {esc(r["date"])}</h3><p>{esc(r["method"])}</p>'
                         f'<table class="ratings"><tbody>{rows}</tbody></table><p class="caveat">{esc(r["caveat"])}</p>')
    eval_html = md_to_html(p["eval_md"].replace("## Eval checklist", "").strip(), ROOT / p["src"], 2, routes)
    body = f"""
<article class="item">
  <header class="item-head">
    <p class="crumbs"><a href="../">Prompts</a> / {CATS[p['category']]}</p>
    <h1>{esc(p['name'])}</h1>
    <p class="lede">{esc(p['summary'])}</p>
    <div class="head-actions">{badge(p['status'])}<button type="button" class="btn btn-primary" data-copy="raw">Copy prompt</button><a class="btn" href="#use-h">Fill in the slots</a><span class="copy-status" role="status" aria-live="polite"></span></div>
  </header>
  <div class="item-grid">
    <aside class="item-rail" aria-label="Ratings">
      <table class="ratings"><caption>Ratings</caption><tbody>
        <tr><th scope="row">Version</th><td>{esc(p['version'])}</td></tr>
        <tr><th scope="row">Area</th><td>{CATS[p['category']]}</td></tr>
        <tr><th scope="row">Thinking effort</th><td>{esc(p['effort'])}</td></tr>
        <tr><th scope="row">Token budget</th><td>{esc(p['token_budget'].replace('<=', '≤'))}</td></tr>
        <tr><th scope="row">Tested on</th><td>{esc(p['tested_on'])}</td></tr>
        <tr><th scope="row">Slots to fill</th><td>{len(p['slots'])}</td></tr>
      </tbody></table>
      <p><a href="../../downloads/prompts/{p['name']}.md" download>Download the .md file</a></p>
      <p><a href="{CFG['repo_url']}/blob/main/{p['src']}">View source and history</a></p>
      <p><a href="../../index.html#p={p['name']}">See it in the hall</a></p>
    </aside>
    <div class="item-main">
      <section aria-labelledby="purpose-h"><h2 id="purpose-h">What it does</h2><p>{esc(p['role'])}</p></section>
      <section aria-labelledby="when-h"><h2 id="when-h">When to use it</h2><p>{esc(p['goal'])}</p></section>
      <section aria-labelledby="use-h">
        <h2 id="use-h">Fill it in</h2>
        {slots_html}
      </section>
      <section aria-labelledby="anat-h"><h2 id="anat-h">Anatomy</h2><p>Select a part to jump to it in the prompt.</p>{anatomy_strip(parts, "part-")}</section>
      <section aria-labelledby="text-h">
        <h2 id="text-h">The prompt</h2>
        <p>This is exactly what the copy button copies. Slots are highlighted.</p>
        <pre class="prompt-text" tabindex="0" aria-label="Prompt text">{highlight_prompt(p['model_text'])}</pre>
      </section>
      <section aria-labelledby="eval-h"><h2 id="eval-h">How its output is scored</h2>{eval_html}<p>Every item is scored 0, 1 or 2, blind, as set out in the <a href="../../guides/eval-gate/">evaluation gate</a>.</p></section>
      <section aria-labelledby="res-h"><h2 id="res-h">Results</h2>{results_html}</section>
      <section aria-labelledby="log-h"><h2 id="log-h">Changelog</h2><p>{esc(p['changelog'])}</p></section>
    </div>
  </div>
  <script type="application/json" id="prompt-data">{json.dumps({"text": p['model_text'], "slots": p['slots']}).replace("</", "<\\/")}</script>
</article>
"""
    return page(p["name"], body, 2, f"prompts/{p['name']}/", p["summary"])


def build_results(prompts) -> str:
    recorded = [p for p in prompts if p["results"]]
    blocks = []
    for p in recorded:
        for r in p["results"]:
            rows = "".join(f'<tr><th scope="row">{esc(c["id"])}. {esc(c["label"])}</th><td><q>{esc(c["text"])}</q></td><td>{c["score"]} / {r["max_score"]}</td></tr>'
                           for c in r["contenders"])
            blocks.append(f"""<section class="result">
<h2><a href="../prompts/{p['name']}/">{esc(p['name'])}</a>: design review, {esc(r['date'])}</h2>
<p>{esc(r['method'])}</p>
<p>Checklist: {esc(r['checklist'])}.</p>
<div class="table-scroll"><table class="data"><thead><tr><th scope="col">Contender</th><th scope="col">Prompt</th><th scope="col">Design score</th></tr></thead><tbody>{rows}</tbody></table></div>
<p class="caveat">{esc(r['caveat'])}</p>
</section>""")
    untested = "".join(f'<li><a href="../prompts/{p["name"]}/">{esc(p["name"])}</a></li>'
                       for p in prompts if p["status"] == "draft")
    body = f"""
<h1>Results</h1>
<p class="lede">Only recorded tests appear here. A prompt is called output-tested after it beats a one-line prompt and a typical persona prompt in a blind test of real outputs (gate 3 of the <a href="../guides/eval-gate/">evaluation gate</a>).</p>
<table class="ratings"><tbody>
<tr><th scope="row">Output-tested prompts</th><td>{sum(p['status']=='tested' for p in prompts)} of {len(prompts)}</td></tr>
<tr><th scope="row">Design reviews recorded</th><td>{sum(len(p['results']) for p in prompts)}</td></tr>
</tbody></table>
{''.join(blocks)}
<section><h2>Not yet tested</h2><p>These prompts pass the structure check but have no output test yet.</p><ul class="col-list">{untested}</ul></section>
"""
    return page("Results", body, 1, "results/", "Recorded test results for the prompt library.")


def build_md_page(title, md_file: Path, out_path: str, depth: int, routes, intro: str = "", desc: str = "") -> str:
    meta, text = front_matter(md_file.read_text(encoding="utf-8"))
    html_body = md_to_html(text, md_file, depth, routes)
    return page(meta.get("title", title), f'<article class="prose">{intro}{html_body}</article>', depth, out_path,
                desc or meta.get("summary", ""))


def build_guides_index() -> str:
    body = """
<h1>Guides</h1>
<p class="lede">How the library works, and how to use it in your own projects.</p>
<ul class="guide-list">
<li><a href="template/">The template</a><span>The fifteen parts every prompt uses, and the evidence for each.</span></li>
<li><a href="eval-gate/">The evaluation gate</a><span>The five checks a prompt passes before it is called tested.</span></li>
<li><a href="context-packs/">Context packs</a><span>Start a new chat with your project's state instead of writing a fresh summary.</span></li>
<li><a href="using-a-prompt/">Using a prompt</a><span>Fill it in, set the effort, check the self-check line.</span></li>
</ul>
"""
    return page("Guides", body, 1, "guides/", "How to use the prompt library.")


USING = """# Using a prompt

1. Open a prompt and select **Fill in the slots**. Paste your material into each field: documents, notes, the task.
2. Select **Copy filled prompt** and paste it into a new Claude chat. A fresh chat keeps old conversation from crowding the context.
3. Set Claude's thinking effort to the prompt's **Thinking effort** rating.
4. Check the last line of the answer. Each prompt ends with `Unmet criteria:`. If it lists anything, add the missing input or ask for that part.
5. At the end of a work session, run the [context-pack-update](../../prompts/context-pack-update/) prompt so the next session starts from your project's context pack.

If you use the API, keep everything above the `=== CACHE BOUNDARY ===` line identical between calls so it can be cached.
"""


# ---------------------------------------------------------------- readme
def readme_index(prompts) -> str:
    lines = ["| Area | Prompt | Use it to | Effort | Status |", "|---|---|---|---|---|"]
    for p in prompts:
        status = "draft" if p["status"] == "draft" else "tested"
        lines.append(f"| {CATS[p['category']]} | [{p['name']}]({p['src']}) | {p['summary']} | {p['effort']} | {status} |")
    return "\n".join(lines)


def sync_readme(prompts, check: bool) -> bool:
    path = ROOT / "README.md"
    text = path.read_text(encoding="utf-8")
    new_block = f"{README_START}\n{readme_index(prompts)}\n{README_END}"
    updated = re.sub(re.escape(README_START) + ".*?" + re.escape(README_END), new_block, text, flags=re.S)
    if check:
        return updated == text
    path.write_text(updated, encoding="utf-8")
    return True


# ---------------------------------------------------------------- hall data
def research_findings() -> list[dict]:
    """Rows of the findings tables in site/content/why-it-works.md."""
    rows = []
    for line in (ROOT / "site/content/why-it-works.md").read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 3 and cells[0] not in ("Finding", "---") and not set(cells[0]) <= set("-"):
            links = [{"label": a, "url": u} for a, u in re.findall(r"\[([^\]]+)\]\(([^)]+)\)", cells[1])]
            rows.append({"finding": cells[0], "sources": links, "does": re.sub(r"\*\*", "", cells[2])})
    return rows


def hall_data(prompts) -> dict:
    def eval_rows(md):
        out = []
        for line in md.splitlines():
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) == 3 and cells[0] not in ("#",) and not set(cells[0]) <= set("-"):
                out.append({"item": cells[1], "source": cells[2]})
        return out
    return {
        "generated_from": CFG["repo_url"],
        "areas": CATS,
        "prompts": [{
            "name": p["name"], "summary": p["summary"], "area": p["category"], "effort": p["effort"],
            "version": p["version"], "status": p["status"], "tested_on": p["tested_on"],
            "role": p["role"], "text": p["model_text"], "slots": p["slots"],
            "checklist": eval_rows(p["eval_md"]), "results": p["results"],
        } for p in prompts],
        "research": research_findings(),
    }


def write_hall(prompts, target: Path):
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(hall_data(prompts), ensure_ascii=False), encoding="utf-8")


# ---------------------------------------------------------------- main
def write(rel: str, content: str):
    target = OUT / rel
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")


def main(argv):
    prompts = load_prompts()
    if "--check-readme" in argv:
        ok = sync_readme(prompts, check=True)
        print("README index is up to date" if ok else "README index is stale: run python tools/build_site.py --write-readme")
        return 0 if ok else 1
    if "--write-readme" in argv:
        sync_readme(prompts, check=False)
    if "--hall-data" in argv:  # local development of the hall
        write_hall(prompts, ROOT / "site/hall/data/hall.json")
        print("Wrote site/hall/data/hall.json")
        return 0

    parts = template_parts()
    routes = {p["src"]: f"prompts/{p['name']}/" for p in prompts}
    routes.update({"TEMPLATE.md": "guides/template/", "EVAL-GATE.md": "guides/eval-gate/",
                   "context/CONTEXT-PACK-TEMPLATE.md": "guides/context-packs/", "README.md": "library/",
                   "fde/README.md": "fde/",
                   "fde/case-studies/cold-chain-logistics-ai-assistant/README.md": "fde/cold-chain-logistics-ai-assistant/"})

    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(ROOT / "site" / "assets", OUT / "assets")

    write("library/index.html", build_home(prompts, parts))
    write("prompts/index.html", build_catalogue(prompts))
    for p in prompts:
        write(f"prompts/{p['name']}/index.html", build_prompt_page(p, parts, routes))
    write("results/index.html", build_results(prompts))
    write("why-it-works/index.html", build_md_page("Why it works", ROOT / "site/content/why-it-works.md",
                                                   "why-it-works/", 1, routes, desc="The research behind each part of the template."))
    write("guides/index.html", build_guides_index())
    write("guides/template/index.html", build_md_page("The template", ROOT / "TEMPLATE.md", "guides/template/", 2, routes))
    write("guides/eval-gate/index.html", build_md_page("The evaluation gate", ROOT / "EVAL-GATE.md", "guides/eval-gate/", 2, routes))
    cp_intro = ("<h1>Context packs</h1><p class='lede'>A context pack is one short file per project that a new chat or agent "
                "loads first, so you never write a fresh summary. Keep it under 1,500 words and update it at the end of each "
                "session with the context-pack-update prompt. The template:</p>")
    cp_md = "```markdown\n" + (ROOT / "context/CONTEXT-PACK-TEMPLATE.md").read_text(encoding="utf-8") + "\n```"
    write("guides/context-packs/index.html",
          page("Context packs", f'<article class="prose">{cp_intro}{md_to_html(cp_md, ROOT / "context/x.md", 2, routes)}'
               f'<p><a href="../../prompts/context-pack-update/">Open the context-pack-update prompt</a></p></article>',
               2, "guides/context-packs/", "Start new chats from a saved project state."))
    write("guides/using-a-prompt/index.html",
          page("Using a prompt", f'<article class="prose">{markdown.markdown(USING)}</article>', 2, "guides/using-a-prompt/",
               "How to fill in, copy and check a prompt."))
    write("fde/index.html", build_md_page("FDE case studies", ROOT / "fde/README.md", "fde/", 1, routes))
    write("fde/cold-chain-logistics-ai-assistant/index.html",
          build_md_page("Cold Chain Logistics AI Assistant",
                        ROOT / "fde/case-studies/cold-chain-logistics-ai-assistant/README.md",
                        "fde/cold-chain-logistics-ai-assistant/", 2, routes))
    write("404.html", page("Page not found", '<h1>Page not found</h1><p class="lede">That page doesn\'t exist. '
                           f'It may have been renamed.</p><p><a class="btn btn-primary" href="{BASE_PATH}prompts/">Browse the prompts</a></p>',
                           0, "404.html", absolute=True))
    write(".nojekyll", "")
    # the hall is the home page; its files sit at the site root
    hall = ROOT / "site" / "hall"
    shutil.copy(hall / "index.html", OUT / "index.html")
    shutil.copy(hall / "hall.css", OUT / "hall.css")
    for folder in ["js", "vendor", "fonts", "narration"]:
        shutil.copytree(hall / folder, OUT / folder, ignore=shutil.ignore_patterns("hashes.json"))
    write_hall(prompts, OUT / "data" / "hall.json")

    # downloads: each prompt file, the research PDFs, and the whole library
    dl = OUT / "downloads"
    (dl / "prompts").mkdir(parents=True)
    for p in prompts:
        shutil.copy(ROOT / p["src"], dl / "prompts" / f"{p['name']}.md")
    shutil.copytree(ROOT / "research", dl / "research")
    with zipfile.ZipFile(dl / "prompt-guide.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for rel in ["README.md", "TEMPLATE.md", "EVAL-GATE.md", "CLAUDE.md", "CHANGELOG.md"]:
            z.write(ROOT / rel, f"prompt-guide/{rel}")
        for folder in ["prompts", "context", "tools", "results", "research"]:
            for f in sorted((ROOT / folder).rglob("*")):
                if f.is_file() and "__pycache__" not in f.parts:
                    z.write(f, f"prompt-guide/{f.relative_to(ROOT).as_posix()}")
    (OUT / "data").mkdir(exist_ok=True)
    (OUT / "data" / "prompts.json").write_text(json.dumps(
        [{k: p[k] for k in ("name", "summary", "version", "category", "effort", "status", "slots")} for p in prompts],
        indent=1), encoding="utf-8")
    print(f"Built {len(prompts)} prompt pages into {OUT.relative_to(ROOT)}/")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
