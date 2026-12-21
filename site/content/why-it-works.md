# Why these prompts are built this way

Every part of the template answers a finding from published research or vendor testing. This page lists the findings and where they come from. Full write-ups are in the two research PDFs in the repo.

## What you give the model matters more than how you address it

| Finding | Source | What the template does |
|---|---|---|
| Expert personas ("You are a world-class X") did not reliably improve accuracy across six models; when they mattered, they more often hurt | [Wharton Prompting Science Report 4](https://arxiv.org/abs/2512.05858) | A one-line role, plus an **expert profile**: the frameworks, first moves, heuristics and traps that an expert actually uses |
| Tipping or threatening the model had no significant effect on benchmark performance | [Wharton Prompting Science Report 3](https://arxiv.org/abs/2508.00614) | No tips, threats or pressure anywhere in the library |
| Asking for chain of thought gives little or no gain on reasoning models, at real time and token cost | [Wharton Prompting Science Report 2](https://papers.ssrn.com/abstract=5285532) | No "think step by step"; each prompt names a thinking effort instead |
| Meaning-preserving format changes moved accuracy by up to 76 points on an open model | [Sclar et al., ICLR 2024](https://arxiv.org/abs/2310.11324) | Each prompt records the model it was tested on and is retested when the model changes |
| Clear success criteria, reasons for rules, examples and explicit output formats are the core advice of every major vendor | [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [Google](https://services.google.com/fh/files/misc/promptengineeringwhitepaper.pdf), [OpenAI](https://developers.openai.com/api/docs/guides/prompt-guidance.md) | Success criteria, constraints with reasons, examples and an output format in every prompt |
| Newer Claude models over-react to aggressive wording such as capitals and "MUST" | [Anthropic best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) | Rules are calm statements with a reason; the checker rejects shouting |

## Models don't read long inputs evenly

| Finding | Source | What the template does |
|---|---|---|
| Models use information at the start and end of a long input best and the middle worst | [Lost in the Middle, Liu et al.](https://arxiv.org/abs/2307.03172v3) | The task and a short recap come last |
| All 18 models tested got less reliable as input length grew, even on simple tasks | [Chroma, Context Rot](https://research.trychroma.com/context-rot) | Token budgets per prompt; documents trimmed; context packs capped at 1,500 words |
| Putting long documents above the question improved answers by up to 30% in Anthropic's tests | [Anthropic best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) | Documents sit below the instructions and above the task |

## Cost

| Finding | Source | What the template does |
|---|---|---|
| A cached prompt prefix is billed at a fraction of the normal input price | [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | All stable parts sit above a marked cache boundary, so they stay identical between runs |
| Clearing stale context and keeping memory in files cut token use by 84% in Anthropic's 100-turn evaluation | [Anthropic context management](https://www.anthropic.com/news/context-management) | Context packs replace "summarise our previous chat" |
| Long-running agents keep their place across fresh context windows with a progress file | [Anthropic, long-running agents](https://www.anthropic.com/news/effective-harnesses-for-long-running-agents) | A context-pack template and an update prompt |

## Quality has to be shown, not claimed

A prompt can help on one question and hurt on another ([Wharton Report 3](https://arxiv.org/abs/2508.00614)), so no prompt here is called proven until it passes a blind output test against a one-line prompt and a typical persona prompt. Until then it is marked **draft** and its results section says "not yet tested". See the [results](../results/) page and the [evaluation gate](../guides/eval-gate/).

## Research documents

- [Research I: tools and expert methods (PDF)](../downloads/research/Research%20I%20-%20tools%20and%20expert%20methods.pdf)
- [Research II: papers, context reuse and a red-team benchmark (PDF)](../downloads/research/Research%20II%20-%20papers%20context%20reuse%20and%20red-team%20benchmark.pdf)
