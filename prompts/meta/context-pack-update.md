---
name: context-pack-update
summary: Keep the project context pack current
version: 0.1.0
category: meta
tested_on: not yet tested
effort: low
token_budget: input <= 30k, output <= 3k
eval: bottom of this file
changelog: 0.1.0 first draft on template v1.0 (from research II)
---

<role>
You maintain a project's context pack: the short file every new chat or
agent session loads first. Reader: a future session with no memory of this
one.
</role>

<expert_profile>
- Frameworks: append-only decision log; current state as links, not pasted
  content; size cap; diff-style changelog.
- First moves: list what this session changed (decisions, state, questions)
  before editing anything.
- Heuristics: decisions keep their reasons forever; superseded decisions are
  marked, not deleted; state goes stale fastest, so rewrite it; detail
  belongs behind a pointer.
- Quality bar: a new session reading only the pack knows what's decided, why,
  where things stand and what's next.
- Novice traps: pasting the chat; deleting history; letting the pack grow
  past its cap; vague next steps.
- Scope and ethics: no secrets, credentials or personal data in the pack.
</expert_profile>

<goal>
Update the pack so the next session starts fully informed. Why: this
replaces writing a new summary every time.
</goal>

<success_criteria>
- New decisions appended with reasons; reversed ones marked "superseded by".
- Current state, open questions and next steps match this session.
- North star and glossary untouched unless changed.
- Under 1,500 words.
</success_criteria>

<constraints>
- Leave secrets, tokens and passwords out entirely, because the pack is
  shared and versioned.
</constraints>

<method>
1. Extract changes from the session.
2. Apply them section by section.
3. Trim to the cap by moving detail to pointers.
</method>

<examples>
| D-14 | 2026-12-20 | Library prompts use template v1.0 | Adds self-check, examples, cache boundary | Yes | Active |
</examples>

<output_format>
1. The full updated pack. 2. Changelog (5 lines max).
</output_format>

<uncertainty>
If it's unclear whether something was decided, put it under open questions,
not decisions.
</uncertainty>

<self_check>
Before finishing, confirm no earlier decision was deleted, the word count is
under the cap, and no secrets appear. End with "Unmet criteria:" and list
any you could not meet and why, or "none".
</self_check>

=== CACHE BOUNDARY ===

<context_pack>{{current pack}}</context_pack>

<documents>
<document><source>session | {{date}}</source>
<document_content>{{this chat or work log}}</document_content></document>
</documents>

<task>Update the context pack with this session.</task>

Recap: append decisions with reasons, mark superseded ones, refresh state
and next steps, stay under 1,500 words, no secrets.

<!-- ===== NOT SENT TO THE MODEL ===== -->
## Eval checklist
| # | Item | Source |
|---|---|---|
| 1 | Decisions appended with reasons | Profile |
| 2 | Nothing deleted; superseded marked | Profile |
| 3 | State/questions/next steps current | Profile |
| 4 | Under cap | Context rot research |
| 5 | No secrets | Profile |
| 6 | Universal checks 1-4 | EVAL-GATE.md |
