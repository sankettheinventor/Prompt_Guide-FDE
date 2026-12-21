# Evaluation gate

A prompt is marked `production` only after it passes all five gates. Until then it is `draft`.

| Gate | What happens | Pass condition |
|---|---|---|
| 1. Expert baseline | Build the field's checklist from primary sources (standards, frameworks, post-mortems) | 8-12 checkable items, each with a source |
| 2. Design review | Check the prompt has all 15 template parts and requires every checklist item | Every item required; no banned patterns |
| 3. Output test | Run A (one-liner), B (typical persona mega-prompt) and C (library prompt) in fresh chats, 3 runs each, same inputs | C averages at least 80% of the max score and clearly beats B |
| 4. Adversarial review | A separate Claude instance that never saw the prompt asks what a top practitioner would say is missing | Each gap becomes a checklist item or a documented exclusion |
| 5. Record | Update the header: version, tested_on, scores, token counts, changelog | Header complete |

## Scoring

Each checklist item is scored 0 (missing), 1 (partial) or 2 (fully meets). Score blind: strip the A/B/C labels before scoring. Use `prompts/meta/output-evaluator.md` to score.

## Retest triggers

- The target model changes.
- A real use exposes a failure. Add it to the checklist first, then fix the prompt.
- Six months pass without a test.

## Universal checks (added to every prompt's checklist)

1. Claims tied to a source or labelled `[ASSUMPTION]`.
2. Follows the requested format and stays inside the length cap.
3. Ends with the self-check result ("Unmet criteria: ...").
4. A reader could act on it without coming back with questions the inputs could answer.
