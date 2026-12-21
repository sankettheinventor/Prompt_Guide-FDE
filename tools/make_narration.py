"""The narrator's script for the hall's full tour, and the recordings made from it.

Writes site/hall/js/narration.js (keys, spoken text, caption text) and renders each
line to site/hall/narration/<key>.mp3 with the Kokoro voice af_heart, chosen by the owner.
Only lines whose text changed are rendered again.

Needs: pip install kokoro-onnx soundfile, ffmpeg, and the model files
kokoro-v1.0.int8.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx releases).
Run:   python tools/make_narration.py --models /path/to/model/folder
"""
import hashlib
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HALL = ROOT / "site" / "hall"
VOICE, SPEED = "af_heart", 0.86
SOFTEN = ("highpass=f=90,lowpass=f=7200,deesser=i=0.4,acompressor=threshold=-22dB:ratio=2.2:attack=15:release=180,"
          "aecho=0.8:0.35:60|140:0.18|0.10,apad=pad_dur=0.25,loudnorm=I=-20:TP=-3:LRA=7")

# key: (spoken text, caption). Spoken text spells out letters the voice would misread.
INTRO = {
    "intro-01": ("Come in. The lamps were lit for you.", None),
    "intro-02": ("This is a hall of manuscripts. Each one holds a single prompt.", None),
    "intro-03": ("Let us walk it together, from the first manuscript to the last.", None),
    "intro-04": ("Touch one, and its letters wake.", None),
    "intro-05": ("Every manuscript is written in fifteen parts, and every rule carries its reason.", None),
    "verse-01": ("The verses on these walls come from the Mahabharata.", None),
    "verse-02": ("They ask for the work itself, not its reward.", None),
    "test-01": ("This one was weighed against the way real experts work.", None),
    "test-02": ("None of them is called tested until it wins a blind trial.", None),
    "test-03": ("So today, every manuscript here is an honest draft.", None),
    "end-01": ("Open any one. Take the words you need.", None),
    "end-02": ("They will return to the page for the next reader.", None),
    "end-03": ("The hall is yours.", None),
}
AREAS = {
    "area-leadership": ("First, leadership. Setting direction, and bringing people with you.", None),
    "area-thinking": ("Next, thinking. Ways to see a problem clearly before you act.", None),
    "area-engineering": ("Now, engineering. Designs, schemas, pipelines and plans.", None),
    "area-security": ("Here, security. Attack, defend, and know where the walls are.", None),
    "area-docs": ("Then, documents and S O P s. Writing that people, and agents, can follow.",
                  "Then, documents and SOPs. Writing that people, and agents, can follow."),
    "area-meta": ("And last, the library's own tools. Prompts that keep the others honest.", None),
}
PROMPTS = {
    "change-management": ("Change management. Roll out a new way of working that sticks.", None),
    "decision-memo": ("Decision memo. Record a decision, with its reasoning and the triggers to review it.", None),
    "meeting-notes-to-actions": ("Meeting notes to actions. Turn notes into decisions, actions and open questions.", None),
    "solution-proposal": ("Solution proposal. Bring new, honestly weighed solutions to the table.", None),
    "stakeholder-management": ("Stakeholder management. Map who matters, and plan how you will talk to them.", None),
    "team-building": ("Team building. Close skill gaps, and split the work between people and agents.", None),
    "vp-engineering-direction": ("V P engineering direction. Carry one direction down to directors, tech leads, engineers and agents.",
                                 "VP engineering direction. Carry one direction down to directors, tech leads, engineers and agents."),
    "back-of-envelope": ("Back of the envelope. Fast, defensible estimates, with honest ranges.", None),
    "critical-problem-solving": ("Critical problem solving. Frame and solve hard, messy problems.", None),
    "first-principles": ("First principles. Rebuild a solution from its fundamentals.", None),
    "game-theory-analysis": ("Game theory analysis. Choose a strategy when others will respond.", None),
    "pre-mortem-risk-study": ("Pre-mortem risk study. Find how a project fails, before it starts.", None),
    "root-cause-analysis": ("Root cause analysis. A blameless look at what happened, with evidence and ranked actions.", None),
    "second-order-thinking": ("Second order thinking. Trace the consequences beyond the obvious.", None),
    "swot-analysis": ("SWOT analysis. Strengths, weaknesses, opportunities and threats, turned into strategy.", None),
    "database-schema-design": ("Database schema design. A schema shaped by how the data is used, with its migrations.", None),
    "devops-pipeline": ("DevOps pipeline. Build, release, roll back, and watch it run.", None),
    "engineering-design-doc": ("Engineering design doc. High and low level design, with alternatives and failure modes.", None),
    "prd-writer": ("P R D writer. A product requirements document, with scenarios, edge cases and diagrams.",
                   "PRD writer. A product requirements document, with scenarios, edge cases and diagrams."),
    "project-build-plan": ("Project build plan. A task plan agents can follow, with its critical path.", None),
    "research-plan": ("Research plan. A plan for new models, with gates and a compute budget.", None),
    "showcase-site-builder": ("Showcase site builder. A public repository and website that shows a body of work.", None),
    "signature-website-builder": ("Signature website builder. The manuscript that built this hall.", None),
    "ai-redteam-planner": ("A I red-team planner. An authorised plan to attack an A I system, before anyone else does.",
                           "AI red-team planner. An authorised plan to attack an AI system, before anyone else does."),
    "blue-team-defense-plan": ("Blue team defence plan. Layered defence, detection, and incident response.", None),
    "ai-agent-guardrails": ("A I agent guardrails. Hard limits and stop rules that keep agents on track.",
                            "AI agent guardrails. Hard limits and stop rules that keep agents on track."),
    "document-writer": ("Document writer. Memos, reports and proposals, with the answer first.", None),
    "sop-writer": ("S O P writer. Procedures that people and agents can both follow.",
                   "SOP writer. Procedures that people and agents can both follow."),
    "context-pack-update": ("Context pack update. Keep a project's context pack current.", None),
    "output-evaluator": ("Output evaluator. Score answers blind, for the output test.", None),
    "prompt-builder": ("Prompt builder. Write new prompts for this library, on the same template.", None),
}
# phonemes for words the voice gets wrong
PHONEMES = {"verse-01": "ðə vˈɜːsᵻz ˌɔn ðiːz wˈɔːlz kˈʌm fɹʌm ðə məhˌɑːbˈɑːɹətə."}


def main(argv):
    lines = {f"p-{k}": v for k, v in PROMPTS.items()}
    lines.update(INTRO); lines.update(AREAS)
    script = {k: {"say": s, "show": show or s} for k, (s, show) in lines.items()}
    (HALL / "js" / "narration.js").write_text(
        "// Generated by tools/make_narration.py: the narrator's lines. Edit the script there.\n"
        f"export const LINES = {json.dumps(script, ensure_ascii=False, indent=1)};\n", encoding="utf-8")
    out = HALL / "narration"; out.mkdir(exist_ok=True)
    stamp_file = out / "hashes.json"
    stamps = json.loads(stamp_file.read_text()) if stamp_file.exists() else {}
    todo = {k: v for k, v in script.items()
            if stamps.get(k) != hashlib.sha1((VOICE + str(SPEED) + v["say"] + PHONEMES.get(k, "")).encode()).hexdigest()
            or not (out / f"{k}.mp3").exists()}
    if todo:
        models = Path(argv[argv.index("--models") + 1]) if "--models" in argv else Path(".")
        import soundfile as sf
        from kokoro_onnx import Kokoro
        k = Kokoro(str(models / "kokoro-v1.0.int8.onnx"), str(models / "voices-v1.0.bin"))
        for key, v in todo.items():
            if key in PHONEMES:
                audio, sr = k.create(PHONEMES[key], voice=VOICE, speed=SPEED, lang="en-us", is_phonemes=True)
            else:
                audio, sr = k.create(v["say"], voice=VOICE, speed=SPEED, lang="en-us")
            with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
                sf.write(tmp.name, audio, sr)
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name, "-af", SOFTEN, "-ac", "1",
                                "-ar", "44100", "-b:a", "64k", str(out / f"{key}.mp3")], check=True)
            stamps[key] = hashlib.sha1((VOICE + str(SPEED) + v["say"] + PHONEMES.get(key, "")).encode()).hexdigest()
            print("rendered", key)
    for f in out.glob("*.mp3"):
        if f.stem not in script:
            f.unlink()
    stamp_file.write_text(json.dumps(stamps, indent=1, sort_keys=True))
    print(f"{len(script)} lines, {len(todo)} rendered")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
