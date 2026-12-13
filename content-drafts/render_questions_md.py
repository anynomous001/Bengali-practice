"""Writes content-drafts/review-making-questions.md: every Bengali sentence in the Making questions lesson, for the teacher to check.
Run from the repo root after build_grammar.py:  python3 content-drafts/render_questions_md.py"""
import json
from pathlib import Path
T = next(t for t in json.load(open("content-drafts/grammar.json")) if t["id"] == "questions")
out = ["# Making questions (প্রশ্ন বানানো): review copy", "",
       "Every Bengali sentence below was written for this app and needs a native speaker's check. Spellings follow the app: **কি (ki)** is the yes/no word and **কী (kī)** means 'what'.", ""]
def cell(c): return c if isinstance(c, str) else f"{c['bn']} ({c['ro']})" + (f" - {c['en']}" if c.get("en") else "")
for s in T["sections"]:
    out += [f"## {s['title']}", ""]
    for b in s["blocks"]:
        t = b["t"]
        if t in ("p", "note"): out += [("> " if t == "note" else "") + b["text"], ""]
        elif t == "h": out += [f"### {b['text']}", ""]
        elif t == "list": out += [(b["title"] + ":" if b.get("title") else ""), *[f"- {i}" for i in b["items"]], ""]
        elif t in ("ex", "rule"):
            out += [f"**{b.get('title') or ''}**" if b.get("title") else "", *[f"- {i[0]} ({i[1]}) - {i[2]}" for i in b["items"]], ""]
        elif t == "mistakes": out += [f"**{b['title']}**", *[f"- WRONG {i[0]} ({i[1]}) -> RIGHT {i[2]} ({i[3]}): {i[4]}" for i in b["items"]], ""]
        elif t == "table":
            out += [f"**{b.get('title') or ''}**" if b.get("title") else "", "| " + " | ".join(b["head"]) + " |", "|" + "---|" * len(b["head"])]
            out += ["| " + " | ".join(cell(x).replace("|", "/") for x in r) + " |" for r in b["rows"]] + [""]
out += ["## Exercises (the hand-picked set shown first, then the pool)", ""]
for q in T["exercises"] + T["pool"]:
    sen = f" [{q['sentence']['bn']} ({q['sentence']['ro']})]" if q.get("sentence") else ""
    out += [f"- ({q.get('tag', 'Mixed review')}) {q['q']}{sen}", *[f"    - {'RIGHT' if i == q['answer'] else 'wrong'}: {cell(o)}" for i, o in enumerate(q["options"])]]
Path("content-drafts/review-making-questions.md").write_text("\n".join(out) + "\n")
print(len(out), "lines")
