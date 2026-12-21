# Prompt Guide

[![Prompt Guide: a night library for Claude. Walk the hall, wake a manuscript, read and copy.](site/assets/social-preview.png)](https://sankettheinventor.github.io/Prompt_Guide-FDE/)

**[Enter the Hall of Manuscripts](https://sankettheinventor.github.io/Prompt_Guide-FDE/)**: walk a lamp-lit hall of 31 prompts, hear the guided tour, open any manuscript and copy it. Best with sound on.

**Prompts that say what they need, and show whether they work.**

A library of evidence-based prompts for engineering leadership, analysis, engineering, security and documentation work with Claude, plus forward-deployed engineering (FDE) case studies. Every prompt uses the same fifteen-part template, carries its own scoring checklist, and is marked draft until it passes a blind output test.

[Enter the hall](https://sankettheinventor.github.io/Prompt_Guide-FDE/) · [Plain library](https://sankettheinventor.github.io/Prompt_Guide-FDE/library/) · [Why it works](https://sankettheinventor.github.io/Prompt_Guide-FDE/why-it-works/) · [Results](https://sankettheinventor.github.io/Prompt_Guide-FDE/results/) · [FDE case studies](fde/README.md)

![Checks](https://github.com/sankettheinventor/Prompt_Guide-FDE/actions/workflows/pages.yml/badge.svg)

## Quick start

1. Pick a prompt from the index below, or search them on the website.
2. On the website, select **Fill in the slots**, paste your material, and select **Copy filled prompt**. In the repo, copy everything from `<role>` to the `Recap:` line and fill the `{{ }}` slots yourself.
3. Paste it into a new Claude chat and set thinking effort to the prompt's effort rating.
4. Check the answer's last line, `Unmet criteria:`. If it lists anything, add the missing input.

## How each prompt is built

| Typical prompt | This library |
|---|---|
| "You are a world-class X" | A one-line role plus an expert profile: the frameworks, first moves, heuristics, quality bar and beginner traps of that field |
| Rules in capitals | Rules with reasons, so Claude can apply them to new cases |
| A vague goal | Checkable success criteria, and a self-check that reports anything unmet |
| Gaps filled with guesses | Facts from your inputs only; everything else marked `[ASSUMPTION]` |
| One long block | Stable parts above a cache boundary, your material below, a short recap last |
| A fresh summary every chat | A capped, versioned context pack loaded at the start |
| "Seems good" | A scoring checklist with sources, and a five-gate test before a prompt is called tested |

The research behind each choice is on the [Why it works](https://sankettheinventor.github.io/Prompt_Guide-FDE/why-it-works/) page and in [research/](research/).

## Prompt index

This table is generated from the prompt files by `tools/build_site.py --write-readme`; CI fails if it is out of date.

<!-- INDEX:START -->
| Area | Prompt | Use it to | Effort | Status |
|---|---|---|---|---|
| Leadership | [change-management](prompts/leadership/change-management.md) | Roll out a new way of working that sticks | medium | draft |
| Leadership | [decision-memo](prompts/leadership/decision-memo.md) | Record a decision with reasoning and review triggers | high | draft |
| Leadership | [meeting-notes-to-actions](prompts/leadership/meeting-notes-to-actions.md) | Turn notes or transcripts into decisions, actions, open questions | low | draft |
| Leadership | [solution-proposal](prompts/leadership/solution-proposal.md) | Bring new, honestly evaluated solutions to the table | high | draft |
| Leadership | [stakeholder-management](prompts/leadership/stakeholder-management.md) | Map stakeholders and plan communication | medium | draft |
| Leadership | [team-building](prompts/leadership/team-building.md) | Close skill gaps; split work between people and agents | medium | draft |
| Leadership | [vp-engineering-direction](prompts/leadership/vp-engineering-direction.md) | Cascade direction to director, tech leads, engineers and agents | high | draft |
| Thinking | [back-of-envelope](prompts/thinking/back-of-envelope.md) | Fast, defensible estimates with ranges | medium | draft |
| Thinking | [critical-problem-solving](prompts/thinking/critical-problem-solving.md) | Frame and solve hard, messy problems | high | draft |
| Thinking | [first-principles](prompts/thinking/first-principles.md) | Rebuild a solution from fundamentals | high | draft |
| Thinking | [game-theory-analysis](prompts/thinking/game-theory-analysis.md) | Choose strategy when others respond | high | draft |
| Thinking | [pre-mortem-risk-study](prompts/thinking/pre-mortem-risk-study.md) | Find how a project fails before it starts | high | draft |
| Thinking | [root-cause-analysis](prompts/thinking/root-cause-analysis.md) | Blameless RCA with evidence and ranked actions | high | draft |
| Thinking | [second-order-thinking](prompts/thinking/second-order-thinking.md) | Trace consequences beyond the obvious | high | draft |
| Thinking | [swot-analysis](prompts/thinking/swot-analysis.md) | SWOT that ends in TOWS strategies | medium | draft |
| Engineering | [database-schema-design](prompts/engineering/database-schema-design.md) | Schema from access patterns, with DDL and migrations | high | draft |
| Engineering | [devops-pipeline](prompts/engineering/devops-pipeline.md) | CI/CD, SLOs, rollback, observability | high | draft |
| Engineering | [engineering-design-doc](prompts/engineering/engineering-design-doc.md) | HLD/LLD with alternatives and failure modes | high | draft |
| Engineering | [prd-writer](prompts/engineering/prd-writer.md) | PRD with scenarios, edge cases and diagrams | high | draft |
| Engineering | [project-build-plan](prompts/engineering/project-build-plan.md) | Agent-ready task plan with critical path | high | draft |
| Engineering | [research-plan](prompts/engineering/research-plan.md) | ML research / new-model plan with gates and compute budget | high | draft |
| Engineering | [showcase-site-builder](prompts/engineering/showcase-site-builder.md) | Build a public repo and GitHub Pages site that showcases a body of work | high | draft |
| Engineering | [signature-website-builder](prompts/engineering/signature-website-builder.md) | Design and build an immersive, mobile-first website with an invitation moment, a 3D world, composed sound, a gentle narrated tour and a share kit | high | draft |
| Security | [ai-redteam-planner](prompts/security/ai-redteam-planner.md) | Authorised red-team plan for an AI system | high | draft |
| Security | [blue-team-defense-plan](prompts/security/blue-team-defense-plan.md) | Layered defence, detection and incident response | high | draft |
| Documents and SOPs | [ai-agent-guardrails](prompts/docs/ai-agent-guardrails.md) | Hard restrictions and stop rules so agents stay on track | high | draft |
| Documents and SOPs | [document-writer](prompts/docs/document-writer.md) | Memos, reports, proposals: answer first | medium | draft |
| Documents and SOPs | [sop-writer](prompts/docs/sop-writer.md) | SOPs that people and agents can both follow | medium | draft |
| Library tools | [context-pack-update](prompts/meta/context-pack-update.md) | Keep the project context pack current | low | draft |
| Library tools | [output-evaluator](prompts/meta/output-evaluator.md) | Blind-score outputs for the output test | high | draft |
| Library tools | [prompt-builder](prompts/meta/prompt-builder.md) | Write new library prompts on the template | high | draft |
<!-- INDEX:END -->

## Repository layout

| Path | What it holds |
|---|---|
| `prompts/` | The prompts, one Markdown file each, grouped by area |
| `TEMPLATE.md` | The fifteen-part template and the evidence for each part |
| `EVAL-GATE.md` | The five checks a prompt passes before it is called tested |
| `results/` | Recorded test results, one JSON file per test; the website shows only these |
| `context/` | The context-pack template and this project's own pack |
| `runs/` | Filled-in prompts used for real work, kept as examples |
| `fde/` | Forward-deployed engineering case studies |
| `research/` | Research documents I and II (PDF) |
| `site/` | Website assets and page content; pages themselves are generated |
| `tools/` | `lint_prompts.py` (structure check), `build_site.py` (site and README index), `check_links.py` |

## Build the website locally

```bash
python -m pip install -r requirements.txt
python tools/lint_prompts.py
python tools/build_site.py --write-readme
python tools/check_links.py
python -m http.server -d _site 8000   # open http://localhost:8000
```

## Add or change a prompt

Use [`prompts/meta/prompt-builder.md`](prompts/meta/prompt-builder.md) to draft it on the template, run the checks above, bump the version in its header, and add a line to `CHANGELOG.md`. Record any test in `results/`. Rules for Claude when maintaining the library are in [CLAUDE.md](CLAUDE.md).

## Licence

Not yet chosen. Until a licence is added, all rights are reserved by the author.

## Author

Sanket Toraskar · [GitHub](https://github.com/sankettheinventor)
