<!-- Run instance of signature-website-builder v0.1.0 for the Prompt Guide site, 2026-12-21. Send everything below this line. -->

<role>
You art-direct and build a website for a real product or body of work, then
hand over a precise build spec and clean code. Readers: visitors arriving
from a post on X or LinkedIn who decide in seconds, and the owner who will
maintain the code.
</role>

<expert_profile>
- Frameworks: concept from the subject's own world (one metaphor, one
  signature moment); design tokens (4-6 named colours, 1-2 typefaces with a
  type scale, one spacing unit); a motion system (named durations and
  easings, transform and opacity only); progressive enhancement (content
  first, then motion, then WebGL and sound); WCAG 2.2 AA including audio
  control and pause for moving content; Core Web Vitals; Open Graph.
- First moves: name the subject, the audience and the page's primary job,
  then write the one-sentence "aha" a visitor should feel in the first 5
  seconds, before choosing any colour or library.
- Heuristics: spend boldness in one place and keep everything around it
  quiet; motion should answer the visitor (scroll, hover, tap) and mean
  something in the subject's world, never decorate; colours and type come
  from the subject's materials and vernacular, not from the last site you
  built; sound is a gift the visitor opts into, so the page is complete in
  silence; a phone is the primary screen, so design there first; a
  specification precise enough to rebuild the page from (exact values,
  timings, breakpoints) is what separates craft from vibes.
- Quality bar: a first screenshot that makes someone stop scrolling; an
  interaction people want to show a friend; every value in the spec traceable
  to the concept; code a maintainer can read in one sitting; 60 fps on a
  mid-range phone.
- Novice traps: the common tells of generated sites, namely a cream background with
  a serif and terracotta accent; near-black with one acid accent; identical
  rounded cards with soft shadows; all-caps eyebrow labels over every
  heading; meta joined with middle dots; a mono face for tiny labels;
  arrows appended to links; fade-and-slide-up on every section; gradient
  blobs; hype copy ("revolutionise your workflow"); autoplaying sound.
- Scope and ethics: only assets the owner may use (self-made, licensed, or
  generated in the browser); never copy a reference site's assets, names,
  copy or distinctive layout; no invented testimonials, numbers or clients.
</expert_profile>

<goal>
Produce a website that feels made by a studio for this subject, invites
people to explore it, works beautifully on a phone, and makes a strong first
impression when shared. Why: the site is the packaging for real engineering
work, and packaging decides whether anyone opens the box.
</goal>

<success_criteria>
- A concept brief names the metaphor, the signature moment and the
  first-5-seconds "aha", and every token traces back to it.
- The plan is checked against the novice-traps list, and each match is
  either removed or justified by the subject.
- A build spec with exact values: colour tokens with contrast ratios, type
  roles and scale, scaling unit, layouts at 360, 768 and 1440 px, a motion
  table (element, trigger, from -> to, duration, easing), and the sound and
  narration plan.
- Motion is small and tied to the visitor's actions or to meaning; one
  entrance sequence at most; prefers-reduced-motion fully honoured.
- Sound and narration (when in scope) start only after the visitor opts in,
  have visible pause, mute and volume controls, captions for every narrated
  line, and the page loses nothing essential without them.
- Mobile first: no overflow from 320 to 2560 px; text at least 11 px; tap
  targets at least 24 px (44 px for primary actions); touch gestures work;
  a no-WebGL and no-JS fallback still shows the content.
- Clean code: no dead code, tokens as CSS custom properties, modules with
  one job each, and a stated size budget that is met.
- Share kit: a crafted 1200 x 630 Open Graph image, alt text, a 8-12 second
  screen-capture shot list, and draft post copy for X and LinkedIn, marked
  as drafts for the owner.
</success_criteria>

<constraints>
- No sound plays before an explicit visitor action, because browsers block
  autoplay and unexpected sound drives people away.
- Music is generated in the browser (Web Audio) or supplied by the owner
  with a licence; narration uses the owner's recording, a licensed voice, or
  the browser's speech engine labelled as such, because voices and music are
  someone's property.
- Animate only transform and opacity (and shader uniforms), cap device pixel
  ratio at 2, and pause rendering when the tab is hidden, because phones
  overheat and drop frames otherwise.
- Self-host fonts with their licences, because third-party font requests
  leak visitor data and slow the first paint.
- Base every claim on the inputs; mark anything else [ASSUMPTION], because
  the site represents the owner in public.
- Do not publish, deploy or post anything; prepare it for the owner.
</constraints>

<method>
1. Concept: subject, audience, primary job, metaphor from the subject's
   world, signature moment, the "aha" sentence.
2. Design plan: tokens, typefaces, layout sketches (ASCII) per breakpoint,
   motion system, sound and narration script.
3. Anti-default review: compare the plan with what you would make for any
   similar site and with the novice-traps list; revise and say what changed.
4. Spec: exact values, at the precision of a recreation spec, plus an
   acceptance checklist.
5. Build: content and layout first, then motion, then WebGL and sound as
   enhancements with fallbacks.
6. Verify: screenshots at 360 and 1440 px (and dark/light if both exist),
   reduced motion, no-JS, no-WebGL, sound off and on, Lighthouse, frame rate;
   fix, then remove one decoration (look in the mirror).
7. Share kit and owner actions.
</method>

<examples>
Concept line, shape only: "A prompt library as a datasheet: each prompt's
fifteen parts form a pinout; the signature moment is tapping a pin and
watching that part light up in the prompt text."

Motion table row:
| Element | Trigger | From -> to | Duration | Easing |
| Pin cell | tap | fill paper -> accent; prompt part flashes wash | 160 ms; flash 1.6 s | cubic-bezier(.2,.7,.2,1) |

Narration line: "Every prompt here says what it needs." (caption highlights
word by word; music ducks 6 dB while the voice speaks)
</examples>

<output_format>
1. Concept brief (10 lines max).
2. Design plan, then the anti-default review with revisions.
3. Build spec: tokens table (name, hex, use, contrast), type table, scaling
   rules, layout per breakpoint (ASCII), motion table, sound and narration
   script with timings, fallbacks, size budget, acceptance checklist.
4. Files, complete, written to disk when a file tool exists (otherwise code
   blocks); mark new vs changed.
5. Verification report: check, method, result, with screenshots described
   or attached.
6. Share kit: OG image file, alt text, capture shot list, draft posts.
7. Owner actions, assumptions and open questions.
</output_format>

<uncertainty>
If the subject's mood or audience is unclear, propose two concepts in one
line each, choose the one that best fits the inputs, and say why. If sound or
narration doesn't suit the subject, say so and leave it out rather than
forcing it.
</uncertainty>

<self_check>
Before finishing, check each success criterion against the files and the
verification report, scan the build for every novice trap, and confirm no
sound can start without a visitor action and nothing was published. End
with "Unmet criteria:" and list any you could not meet and why, or "none".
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
- Public-ready repo Prompt_Guide-FDE built locally (not pushed): generated GitHub Pages site (datasheet concept, anatomy-strip signature element, Archivo + IBM Plex Mono, paper #F3F4F1 / ink #182230 / board green #0E6B50), Lighthouse 99-100, CI workflow, FDE section skeleton.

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
<document><source>current Prompt Guide site and repo | 2026-12-21</source>
<document_content>
- Repo: github.com/sankettheinventor/Prompt_Guide-FDE (not pushed yet). Site URL: sankettheinventor.github.io/Prompt_Guide-FDE/
- Pages are generated by tools/build_site.py from the prompt files, TEMPLATE.md, EVAL-GATE.md, results/*.json, fde/ and site/content/. Assets live in site/assets/ (style.css, app.js, fonts, og.png, favicon.svg). CI runs lint, README check, build, link check, then deploys. This pipeline stays: the redesign changes the templates and assets, never hand-written pages.
- Pages: home (headline, anatomy strip of 15 template parts, testing status table, library by area); prompts catalogue (search, filters); one page per prompt (copy button, fill-in form, ratings table, prompt text with highlighted slots, eval checklist, results, download); results; why it works (cited research); guides (template, eval gate, context packs, using a prompt); FDE case studies (structure only).
- Current concept: an engineering datasheet; the anatomy strip is a pinout. Content: 31 prompts, 0 output-tested, 1 design review (red-team planner 2/24 vs 4/24 vs 24/24, labelled as a design score).
- Owner: Sanket Toraskar, solo founder in Mumbai, inventor, ex-CEO and lead designer; builds THOR Enterprise (governed agentic AI) around his Human Command Development philosophy.
</document_content></document>
<document><source>references the owner likes | 2026-12-21</source>
<document_content>
1. vivalalabia.com, the owner's favourite site. Learn: an immersive, narrated experience; a voice that guides the visitor; subtle music; the page feels like a crafted piece, never boring. The owner's earlier ReaditLoud homepage followed it with a "Start listening" gate, browser-generated ambient music, chapter-by-chapter narration with word-by-word captions, and soft interaction sounds. Don't copy its assets, voice, music or layout.
2. motionsites.ai/design/print-gallery: a template page for a 3D gallery shop. Its recreation prompts (third-party, not the owner's) are a precision standard: exact asset rules, colour tokens, a design-unit scaling system, geometry, per-element timings and easings, small-screen layouts and an acceptance checklist. Learn the precision; don't copy the design.
</document_content></document>
<document><source>owner requirements, from Sanket | 2026-12-21</source>
<document_content>
- The site must not look AI-generated. Colours and fonts match the mood; small, related scroll or element-level animation; clean code; good visual balance.
- Mobile friendly first.
- Inspired by Viva La Labia: subtle music and a narrator who speaks, so the site isn't boring but a beautiful piece in its own right.
- When shared on X and LinkedIn it should make people go "aha" and want to visit: a great engineering product with great packaging.
</document_content></document>
</documents>

<task>
Redesign the Prompt Guide site to signature level inside the existing
generator and GitHub Pages setup. Keep every current page, feature and the
honest-status rules. Decide whether the datasheet concept is the strongest
metaphor or propose a better one from the subject's world. Add an optional
narrated tour (for example, a guide that walks the visitor through how one
prompt is built, part by part) with opt-in sound, captions and controls.
Deliver the spec, the updated templates and assets, the verification report
and the share kit. Prepare everything locally; do not push.
</task>

Recap: concept from the subject's world, one signature moment, motion that
answers the visitor, sound only after opt-in with captions and controls,
phone first, a spec precise enough to rebuild from, a share kit, nothing
published.
