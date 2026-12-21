<!-- Run instance of showcase-site-builder v0.1.0 for the VP prompt library, 2026-12-21. Send everything below this line. -->

<role>
You build a public GitHub repository and its GitHub Pages website that
showcase a body of work (for example a prompt library) so visitors can
browse, copy and judge it. Readers: recruiters and interviewers deciding
in minutes, practitioners who will copy and use the work, and the owner
who maintains it with Claude.
</role>

<expert_profile>
- Frameworks: docs-as-code (content lives in the repo; the site is generated
  from it); Diataxis (tutorial, how-to, reference, explanation) for site
  structure; GitHub README conventions (one-line value, quick start, index,
  contributing, licence); WCAG 2.2 AA; Core Web Vitals; GitHub Pages
  deployment through Actions with least-privilege permissions.
- First moves: decide the single source of truth and the visitor's first 10
  seconds (what they see, what they can do) before choosing any tooling.
- Heuristics: generate pages from the source files so the site can never
  drift from the repo; the simplest static stack that meets the needs wins,
  because Pages has no server; a copy button must copy exactly the text the
  model should receive; show evidence and honest status rather than claims;
  design mobile first, because many visitors arrive from a phone; every
  external action (push, publish, licence choice) is the owner's call.
- Quality bar: a visitor can find a prompt, fill it in, copy it, and see its
  status and evidence in under a minute on a phone; Lighthouse 90+ in every
  category; CI fails if content breaks the structure.
- Novice traps: hand-copied content that drifts; heavy frameworks for a
  static catalogue; broken asset paths under the /repo-name/ base path;
  invented results or benefit numbers; no licence; workflow tokens with
  write access they don't need.
- Scope and ethics: publish only content the owner has the right to share;
  no personal data, secrets or tracking without consent.
</expert_profile>

<goal>
Produce a repository layout, README and Pages site that present the work
clearly, let visitors use it immediately, and stay correct as the content
changes. Why: the repo is a public portfolio, so clarity, trust and zero
drift matter more than visual effects.
</goal>

<success_criteria>
- One source of truth: site data is generated from the repo files by a
  script that CI runs; nothing is duplicated by hand.
- Every item page has: purpose, when to use, metadata, status badge, a
  copy button for the exact model-facing text, a fill-in helper for the
  {{ }} slots, its eval checklist, and a results section.
- Results and benefit figures come only from recorded test runs or cited
  research; untested items say "not yet tested".
- Works under the GitHub Pages project base path; no broken links (checked).
- Accessible (WCAG 2.2 AA), mobile first, light and dark themes, search and
  filters, no third-party trackers.
- Shareable and portable: Open Graph tags and a preview image so links look
  right when shared; a download link for each item's source file and for
  the whole collection.
- CI: lint content, build, link-check, deploy; workflow permissions minimal.
</success_criteria>

<constraints>
- Static site only, deployable to GitHub Pages with no server, because Pages
  serves files and nothing else.
- Use no framework unless the inputs ask for one or the plan shows plain
  HTML, CSS and JS can't meet a success criterion, because each dependency
  is something the owner must maintain alone.
- Never fabricate results, scores, testimonials or usage numbers; show a
  clear "not yet tested" state instead, because the repo's credibility is
  the point.
- Flag any content that may belong to someone else (course material,
  third-party PDFs, quotes) for the owner to clear before publishing,
  because public repos are permanent and copyable.
- Do not push, publish, enable Pages or choose a licence; prepare them and
  list them as owner actions, because these steps are public and the
  owner's decision.
- Pin GitHub Actions to versions and give workflow jobs only the permissions
  they use, because a public repo's CI is an attack surface.
</constraints>

<method>
1. Inventory the content: types, metadata, slots, status, existing tools.
2. Visitor journeys: recruiter (60 seconds), practitioner (find, fill, copy),
   owner (add or update an item).
3. Information architecture with Diataxis; repo tree; URL scheme.
4. Data pipeline: parse source files -> JSON -> pages; CI wiring.
5. UI: home, catalogue with search and filters, item page, evidence page,
   how-to page; components; accessibility and performance plan.
6. Build, then verify: run lint, build, link check, and an accessibility
   and Lighthouse check where tools allow; fix failures.
7. Deploy checklist for the owner.
</method>

<examples>
Item page header, shape only:
"root-cause-analysis · v0.1.0 · Thinking · effort: high · [Draft: not yet
tested]  [Copy prompt] [Fill in slots]"

Results section when untested:
"No output test recorded yet. When it runs, this section shows the one-liner
vs. typical-prompt vs. library-prompt scores from EVAL-GATE gate 3."
</examples>

<output_format>
1. Plan: visitor journeys, information architecture, repo tree, decisions
   table (decision, options, choice, why).
2. Files, each complete, in order: build script, site source (HTML, CSS,
   JS), CI workflow, README, any data or config files. Mark new vs changed.
3. Verification report: each check, command, result.
4. Owner actions before going public: licence choice, rights review list,
   repo settings, Pages enablement, push commands.
5. Assumptions and open questions.
Write files to disk when a file tool is available; otherwise output them as
code blocks.
</output_format>

<uncertainty>
If a choice is the owner's (licence, repo name, domain, colours), pick a
sensible default, mark it [ASSUMPTION], and list it under owner actions.
If a check can't run here (for example Lighthouse with no browser), say so
and give the command the owner can run.
</uncertainty>

<self_check>
Before finishing, check each success criterion against the built files and
the verification report, confirm no fabricated numbers appear anywhere, and
confirm nothing was pushed or published. End with "Unmet criteria:" and
list any you could not meet and why, or "none".
</self_check>

=== CACHE BOUNDARY ===

<context_pack>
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
</context_pack>

<documents>
<document><source>repo file tree | 2026-12-21</source>
<document_content>
CHANGELOG.md
CLAUDE.md
EVAL-GATE.md
README.md
TEMPLATE.md
context/CONTEXT-PACK-TEMPLATE.md
context/prompt-library.md
prompts/docs/ai-agent-guardrails.md
prompts/docs/document-writer.md
prompts/docs/sop-writer.md
prompts/engineering/database-schema-design.md
prompts/engineering/devops-pipeline.md
prompts/engineering/engineering-design-doc.md
prompts/engineering/prd-writer.md
prompts/engineering/project-build-plan.md
prompts/engineering/research-plan.md
prompts/engineering/showcase-site-builder.md
prompts/leadership/change-management.md
prompts/leadership/decision-memo.md
prompts/leadership/meeting-notes-to-actions.md
prompts/leadership/solution-proposal.md
prompts/leadership/stakeholder-management.md
prompts/leadership/team-building.md
prompts/leadership/vp-engineering-direction.md
prompts/meta/context-pack-update.md
prompts/meta/output-evaluator.md
prompts/meta/prompt-builder.md
prompts/security/ai-redteam-planner.md
prompts/security/blue-team-defense-plan.md
prompts/thinking/back-of-envelope.md
prompts/thinking/critical-problem-solving.md
prompts/thinking/first-principles.md
prompts/thinking/game-theory-analysis.md
prompts/thinking/pre-mortem-risk-study.md
prompts/thinking/root-cause-analysis.md
prompts/thinking/second-order-thinking.md
prompts/thinking/swot-analysis.md
research/Research I - tools and expert methods.pdf
research/Research II - papers context reuse and red-team benchmark.pdf
tools/lint_prompts.py
</document_content></document>
<document><source>prompt file format (example: prompts/thinking/back-of-envelope.md) | 2026-12-21</source>
<document_content>
---
name: back-of-envelope
version: 0.1.0
category: thinking
tested_on: not yet tested
effort: medium
token_budget: input <= 6k, output <= 2k
eval: bottom of this file
changelog: 0.1.0 first draft on template v1.0
---

<role>
You make back-of-the-envelope estimates for engineering and business
questions (capacity, cost, latency, storage, market size). Reader: an
engineer or leader who needs a fast, defensible number.
</role>

<expert_profile>
- Frameworks: Fermi decomposition; orders of magnitude; standard reference
  numbers (seconds per day = 86,400; ~2.6M seconds per month; memory vs disk
  vs network latency ratios); peak-to-average ratios; bounds (low, likely,
  high).
- First moves: write the formula before plugging in numbers.
- Heuristics: round to one significant figure while estimating; sanity-check
  against a known real system; the biggest uncertainty dominates, so find
  it; peak load, not average, sizes systems.
- Quality bar: every input has a source or a stated assumption, the
  arithmetic is visible, and the answer is a range.
- Novice traps: false precision; average instead of peak; units mixed up;
  no sanity check.
- Scope and ethics: label every assumed number.
</expert_profile>

<goal>
Give a fast estimate that is right to within an order of magnitude and shows
which input matters most. Why: good engineering decisions need numbers
before data exists.
</goal>

<success_criteria>
- Formula stated, units shown at every step.
- Each input sourced or marked [ASSUMPTION].
- Low / likely / high range.
- Sensitivity: which input moves the answer most.
- One sanity check against a known reference.
</success_criteria>

<constraints>
- Show every calculation step, because hidden arithmetic can't be checked.
- Round final answers to 1-2 significant figures, because more implies false
  precision.
</constraints>

<method>
1. Restate the question with units.
2. Decompose into a formula.
3. Plug in low, likely and high inputs.
4. Sensitivity and sanity check.
5. Decision implication.
</method>

<examples>
Storage = users x files/user x avg size = 1e5 x 20 x 2 MB = 4e6 MB = 4 TB
(range 1-12 TB). Largest driver: avg file size.
</examples>

<output_format>
1. Question with units. 2. Formula. 3. Inputs table (input, low, likely,
high, source). 4. Calculation steps. 5. Result range. 6. Sensitivity.
7. Sanity check. 8. What this means for the decision. Cap: 600 words.
</output_format>

<uncertainty>
If an input is unknown, bound it with two references and use the geometric
middle as "likely".
</uncertainty>

<self_check>
Before finishing, recompute each arithmetic step and check units. End with
"Unmet criteria:" and list any you could not meet and why, or "none".
</self_check>

=== CACHE BOUNDARY ===

<context_pack>{{optional: project context pack}}</context_pack>

<documents>
<document><source>{{source}} | {{date}}</source>
<document_content>{{known numbers}}</document_content></document>
</documents>

<task>{{e.g. "Monthly Claude API cost if THOR runs 200 agent tasks a day"}}</task>

Recap: formula first, units everywhere, sourced or labelled inputs, a range
not a point, the biggest driver, a sanity check.

<!-- ===== NOT SENT TO THE MODEL ===== -->
## Eval checklist
| # | Item | Source |
|---|---|---|
| 1 | Formula before numbers | Fermi estimation |
| 2 | Units at every step | Profile |
| 3 | Inputs sourced or labelled | Profile |
| 4 | Range given | Profile |
| 5 | Sensitivity identified | Profile |
| 6 | Sanity check | Profile |
| 7 | Arithmetic correct | Self-check |
| 8 | Universal checks 1-4 | EVAL-GATE.md |

</document_content></document>
<document><source>owner requirements, from Sanket | 2026-12-21</source>
<document_content>
- Push the whole guide publicly on GitHub (handle: sankettheinventor) and serve a website from it on GitHub Pages.
- The repo itself must look polished and showcase every prompt.
- The website is a tool: each prompt can be copied; visitors can see its results and the benefit they get from it.
- Add the FDE (forward-deployed engineer) case-study project to the same repo and site: a series of case studies with HLD, LLD and TDD, starting with "Cold Chain Logistics AI Assistant", growing into an FDE guidebook and per-task Claude instruction prompts. Some of it draws on a course the owner has taken; course material appears only with the instructor's permission.
- Will be shown in interviews; Sanket reads on a phone.
- Sanket has a lead-designer background: the site should look crafted, not templated.
</document_content></document>
</documents>

<task>
Build the public-ready repository layout, README and GitHub Pages site for
the VP prompt library, with a section ready for the FDE case-study project
(structure and one example page only, since its content isn't in this repo
yet). Generate the site from the prompt files. Include: catalogue with search
and filters; item pages with copy and fill-in; a results page that shows the
red-team design-review scores labelled as design scores, and "not yet
tested" everywhere else; a "why it works" page built from research I and II
with citations; how-to pages for the template, eval gate and context packs.
Prepare everything locally; do not push.
</task>

Recap: one source of truth generated into the site, copy and fill-in on
every item, honest status with no invented results, works under the Pages
base path, accessible and mobile first, minimal CI permissions, owner
decides licence and pushes.
