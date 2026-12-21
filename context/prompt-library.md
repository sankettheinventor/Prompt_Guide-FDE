---
project: VP prompt library
version: 1 | updated: 2026-12-21 | next review: 2027-01-21
size_cap: 1,500 words
---

## 1. North star
A public, versioned library of evidence-based prompts for engineering leadership, analysis, engineering, security and documentation work with Claude. It shows how Sanket thinks and works, for interviews and for practitioners who copy the prompts.

## 2. Decisions
| ID | Date | Decision | Why | Reversible? | Status |
|---|---|---|---|---|---|
| D-1 | 2026-12-20 | Research before building; one sample prompt approved first | Avoid building on untested assumptions | Yes | Done |
| D-2 | 2026-12-20 | Template v1.0 with 15 parts, expert profile instead of persona titles | Research I and II: titles, threats and CAPS don't help; context, reasons, examples and output specs do | Yes | Active |
| D-3 | 2026-12-20 | Every prompt carries its eval checklist; five-gate test before "production" | Claims of quality need evidence | Yes | Active |
| D-4 | 2026-12-20 | Context packs replace "summarise our chat" | Capped, structured, versioned state | Yes | Active |
| D-5 | 2026-12-21 | Publish the library on public GitHub with a GitHub Pages site; add the FDE case-study project to it | Portfolio and practitioner use | Partly (public content is copyable forever) | Planned |

## 3. Constraints and non-negotiables
- Nothing pushed or published without Sanket's explicit go-ahead.
- No fabricated results: untested prompts show "not yet tested".
- Hosting: GitHub Pages only (static, free).
- Solo maintainer working with Claude, so minimal dependencies.
- Sanket reads on a phone, so mobile-first output and downloadable copies.

## 4. Current state
- v1.0.0 committed and tagged in a local Git repo: 30 prompts (29 plus showcase-site-builder), TEMPLATE.md, EVAL-GATE.md, CLAUDE.md, tools/lint_prompts.py (all prompts pass), research PDFs I and II.
- No prompt has passed the output test (gate 3) yet. The red-team planner has a design-review score of 24/24, against 2/24 for a one-liner and 4/24 for a typical persona prompt.
- No public repo yet; no site yet.

## 5. Open questions
| Question | Owner | Needed by |
|---|---|---|
| Repo name and licence (code and prompt text) | Sanket | Before push |
| Which FDE material is original vs derived from course content (rights) | Sanket | Before push |
| Custom domain or github.io | Sanket | Before Pages launch |

## 6. Next steps
1. Approve the showcase-site-builder prompt.
2. Run it: build the repo layout, README and Pages site.
3. Run the first output test (red-team planner) and publish its scores on the site.

## 7. Glossary
- Context pack: capped per-project state file loaded at the start of a session.
- Design score: checklist score of what a prompt asks for, not of real outputs.
- Output test: gate 3, blind scoring of real outputs from the one-liner (A), the typical prompt (B) and the library prompt (C).

## 8. Pointers
- Repo root: prompt-library/ (README.md is the index)
- Template: TEMPLATE.md · Gates: EVAL-GATE.md · Checker: tools/lint_prompts.py
- Research: research/Research I…pdf, research/Research II…pdf
- GitHub handle: sankettheinventor
