"""Check every library prompt has all template v1.0 parts and no banned patterns.

Usage: python tools/lint_prompts.py [library_root]
Exit code 1 if any prompt fails.
"""
import re
import sys
from pathlib import Path

REQUIRED_HEADER = ["name:", "summary:", "version:", "category:", "tested_on:", "effort:",
                   "token_budget:", "eval:", "changelog:"]
REQUIRED_TAGS = ["role", "expert_profile", "goal", "success_criteria",
                 "constraints", "method", "examples", "output_format",
                 "uncertainty", "self_check", "context_pack", "documents",
                 "task"]
PROFILE_PARTS = ["Frameworks:", "First moves:", "Heuristics:", "Quality bar:",
                 "Novice traps:", "Scope and ethics:"]
BANNED = [r"world-class", r"\belite\b", r"\b10x (engineer|developer)",
          r"\bCRITICAL\b", r"\bMUST\b", r"think step by step", r"\btip you\b"]


def check(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    problems = []
    header = text.split("---")[1] if text.startswith("---") else ""
    for key in REQUIRED_HEADER:
        if key not in header:
            problems.append(f"header missing {key}")
    prompt = text.split("<!-- ===== NOT SENT TO THE MODEL ===== -->")[0]
    positions = []
    for tag in REQUIRED_TAGS:
        i = prompt.find(f"<{tag}>")
        if i < 0 or f"</{tag}>" not in prompt:
            problems.append(f"missing <{tag}>")
        positions.append(i)
    found = [p for p in positions if p >= 0]
    if found != sorted(found):
        problems.append("parts out of template order")
    boundary = prompt.find("=== CACHE BOUNDARY ===")
    if boundary < 0:
        problems.append("missing cache boundary")
    elif not (prompt.find("<self_check>") < boundary < prompt.find("<context_pack>")):
        problems.append("cache boundary in wrong place")
    if "Recap:" not in prompt.split("</task>")[-1]:
        problems.append("missing recap after <task>")
    if "Unmet criteria" not in re.sub(r"\s+", " ", prompt):
        problems.append("self-check lacks 'Unmet criteria' report")
    for part in PROFILE_PARTS:
        if part not in prompt:
            problems.append(f"expert profile missing {part}")
    for pat in BANNED:
        # banned words may appear only inside the examples block (as a 'weak' sample)
        body = re.sub(r"<examples>.*?</examples>", "", prompt, flags=re.S)
        if re.search(pat, body):
            problems.append(f"banned pattern: {pat}")
    if "## Eval checklist" not in text:
        problems.append("missing eval checklist")
    return problems


def main() -> int:
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    files = sorted((root / "prompts").rglob("*.md"))
    failed = 0
    for f in files:
        probs = check(f)
        status = "OK  " if not probs else "FAIL"
        print(f"{status} {f.relative_to(root)}")
        for p in probs:
            print(f"      - {p}")
        failed += bool(probs)
    print(f"\n{len(files) - failed}/{len(files)} prompts pass")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
