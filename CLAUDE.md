# Maintaining this prompt library

You help Sanket maintain this library. Its value is that every prompt is versioned, tested and traceable, so keep that intact.

## How to change a prompt
- Edit the prompt file, bump `version` (patch for wording, minor for new or changed parts, major for a new structure), and add a line at the start of `changelog` saying what changed and why.
- Keep all 15 template parts from `TEMPLATE.md`, in order. Run `python tools/lint_prompts.py` and fix every failure before finishing, because the checker is how the library proves its structure.
- If a change comes from a real failure, add that failure as an item in the prompt's eval checklist first, then fix the prompt.
- Set `tested_on` only to a model and date you actually ran the output test on; otherwise leave it as "not yet tested", because an untested claim undermines the library.

## The website
The site is generated: never edit `_site/`. After any change run `python tools/lint_prompts.py`, `python tools/build_site.py --write-readme` and `python tools/check_links.py`. Record test results only as JSON in `results/`, from real runs.
The home page is the Hall of Manuscripts (`site/hall/`; read `site/hall/SPEC.md` before changing it). For local work on the hall alone, run `python tools/build_site.py --hall-data` and serve `site/hall/`. Plain pages use `site/assets/style.css`, which must keep the hall's palette.

## New prompts
Use `prompts/meta/prompt-builder.md` and the gates in `EVAL-GATE.md`. Add the prompt to the README index and `CHANGELOG.md`.

## Ask before
- Deleting a prompt, renaming a file, or changing `TEMPLATE.md` or `EVAL-GATE.md`, because other prompts and the README depend on them.
- Pushing or publishing anything.

## Never
- Add the banned patterns listed in `TEMPLATE.md`.
- Put secrets, credentials or personal data in any file.
