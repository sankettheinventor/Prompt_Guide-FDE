# Master prompt template v1.0

Every library prompt uses these 15 parts, in this order. Each part exists because research I or research II found it changes results. Leave a part empty only if the gate review agrees it doesn't apply.

## Part map

| # | Part | Where | Why it exists (evidence) |
|---|---|---|---|
| 0 | Header (YAML) | Library only, not sent | Version, tested model, budgets, eval link. Best format differs by model (Sclar 2024), so record the model |
| 1 | `<role>` | Cached | One line: the job and who reads the output. Titles alone don't raise accuracy (Wharton report 4), so keep it short |
| 2 | `<expert_profile>` | Cached | The skillset: frameworks, first moves, heuristics, quality bar, novice traps, ethics/scope. This is where the expertise lives |
| 3 | `<goal>` | Cached | Outcome plus why. Reasons let Claude generalise rules (Anthropic) |
| 4 | `<success_criteria>` | Cached | Checkable definition of done. Criteria come before prompting (Anthropic) |
| 5 | `<constraints>` | Cached | Hard rules, each with its reason, phrased positively. No CAPS or MUST |
| 6 | `<method>` | Cached | Thinking lenses in order of use, not a rigid script. Goals beat step scripts on strong models |
| 7 | `<examples>` | Cached | 1-2 short examples of output shape. Strongest format signal |
| 8 | `<output_format>` | Cached | Exact sections, tables, diagram type, length cap. Controls cost and parsing |
| 9 | `<uncertainty>` | Cached | What to do when facts are missing: pick, label `[ASSUMPTION]`, continue, list the question |
| 10 | `<self_check>` | Cached | Check the draft against the success criteria before finishing; report anything unmet |
| -- | `=== CACHE BOUNDARY ===` | | Everything above stays byte-identical across runs, so the API caches it (hits at 5-10% of input price) |
| 11 | `<context_pack>` | Variable | The project's context pack (optional). Replaces "summarise our previous chat" |
| 12 | `<documents>` | Variable | Run-specific sources, each tagged with source and date. Trimmed |
| 13 | `<task>` | Variable | This run's request |
| 14 | Recap | Variable | 2-3 lines restating the key constraints and format. End of context gets the most attention (lost in the middle) |

### Why the order differs from research I

Research I put documents near the top. v1 puts all stable instruction parts first so they can be cached, then the variable material, then the task and a recap. The recap at the end covers what the documents might push into the middle. Under the token budget below, documents are rarely long enough for this order to cost quality. If a run carries more than about 20k tokens of documents, move `<documents>` up to just after `<role>` for that run.

## Token budget (default; tune per prompt)

| Slot | Share of input |
|---|---|
| Parts 1-10 (stable) | 15-25% |
| Context pack | 5-10% |
| Documents | 50-70% |
| Task + recap | under 5% |
| Output | capped in `<output_format>` |

## Effort setting

Each header names a recommended thinking effort: `low` for formatting and summarising, `medium` for most analysis, `high` for decisions, security and design. Don't write "think step by step"; set the effort instead (Wharton report 2).

## Banned patterns

- "You are a world-class / elite / 10x ..." (no measured gain)
- Tips, threats, emotional pressure (no measured gain)
- CAPS, "you MUST", "CRITICAL" (over-triggering on new models)
- Rules with no reason attached
- Unbounded goals ("find ALL", "be exhaustive") with no way to check them

## Skeleton

```markdown
---
name:
version: 0.1.0
category:
tested_on: not yet tested
effort: medium
token_budget: input <= __k, output <= __k
eval: bottom of this file
changelog: 0.1.0 first draft
---

<role></role>

<expert_profile>
- Frameworks:
- First moves:
- Heuristics:
- Quality bar:
- Novice traps:
- Scope and ethics:
</expert_profile>

<goal></goal>

<success_criteria></success_criteria>

<constraints></constraints>

<method></method>

<examples></examples>

<output_format></output_format>

<uncertainty></uncertainty>

<self_check>
Before finishing, check the draft against each success criterion. Fix what
you can. End with "Unmet criteria:" and list any you could not meet and why,
or "none".
</self_check>

=== CACHE BOUNDARY ===

<context_pack>{{optional: project context pack}}</context_pack>

<documents>
<document><source>{{source}} | {{date}}</source>
<document_content>{{content}}</document_content></document>
</documents>

<task>{{this run's request}}</task>

Recap: {{2-3 lines}}
```
