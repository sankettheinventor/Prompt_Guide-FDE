# Changelog

## 1.4.0 — 2026-12-21
- The Hall of Manuscripts is now the site's home page: a walkable night hall of the 31 prompts with generated music, a narrated tour, scrolls to read and copy, and the verses panel. Source in `site/hall/`, design in `site/hall/SPEC.md`.
- The plain pages (library, prompts, results, guides, FDE) now share the hall's look: parchment pages with gilded rollers on night indigo, Tiro Devanagari Sanskrit and Hind. The light/dark toggle and the old fonts are gone.
- The old home page moved to `/library/`. Each prompt page links to its manuscript in the hall (`index.html#p=<name>`), and each scroll links back to its page.
- New social image from the invitation scene.

## 1.3.0 — 2026-12-21
- signature-website-builder 0.2.0: skills roster, reference board, scene storyboard, sound and voice direction, colour method, viewport rules, technology choice and reference-fidelity checks, after the owner's review of the first build.
- New run file: runs/2026-12-21-hall-of-manuscripts.md. Visual references are kept in references-private/ (git-ignored).

## 1.2.0 — 2026-12-21
- New prompt: signature-website-builder 0.1.0 (crafted, mobile-first sites with one signature moment, opt-in sound and narration, and a share kit), with its run file for the Prompt Guide redesign in runs/.

## 1.1.0 — 2026-12-21
- Public repo layout and GitHub Pages site, generated from the repo files by tools/build_site.py: catalogue with search and filters, a page per prompt with copy, fill-in, anatomy strip, eval checklist and results, plus results, why-it-works, guides and FDE pages.
- New prompt: showcase-site-builder 0.1.0 (the prompt this site was built with; its run file is in runs/).
- Every prompt header now has a `summary:` line; the README index is generated from it and CI fails if it is stale.
- results/ holds recorded tests; the first is the red-team planner design review (labelled as a design score, not an output test).
- CI workflow: structure check, README check, build, link check, deploy to Pages; read-only by default, Pages write only on the deploy job.
- FDE section: structure and the Cold Chain Logistics AI Assistant page skeleton.

## 1.0.0 — 2026-12-20
- Master template v1.0: 15 parts. Added expert profile, examples, self-check with "Unmet criteria" report, cache boundary, context-pack slot and recap to the research-I anatomy.
- 29 prompts across leadership, thinking, engineering, security, docs and meta. All pass the design check; none has passed the output test yet.
- prd-writer 0.2.0 and ai-redteam-planner 0.2.0 moved onto template v1.0.
- Added EVAL-GATE.md, the context pack template, tools/lint_prompts.py and CLAUDE.md.
- Research docs I and II added under research/.
