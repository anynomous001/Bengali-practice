"""Builds src/data/sentence-tiles.ts (the Grammar "Build the sentence" tile rounds) and content-drafts/review-sentence-tiles.md.

Run from the repo root:  python3 content-drafts/build_tiles.py
Verb forms come from the verb engine in gram/ (so they always agree with the person), the English is written here.
Each item: an English sentence, one or more accepted Bengali answers (a different word order is allowed where it is natural),
and distractor tiles: wrong verb endings (করি, করো, করেন, করিস, করে ...) and the wrong pronoun.
Run it again to add a round: the helper-verb round is added by build_tiles_helpers() in the same file once its content exists.
"""
import io, contextlib, json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent / "gram"))
with contextlib.redirect_stdout(io.StringIO()):
    import lib
from lib import *   # noqa: F401,F403  (SENT, vform, nform, PRON, and the word constants)

LEVEL = {"tui": "you (very familiar)", "tumi": "you (familiar)", "apni": "you (respectful)", "tini": "he / she (respectful)"}
TRAILING = "।?.!"

def strip(bn, ro):
    """Words of a sentence without its closing mark; the Bengali and the romanization must line up word for word."""
    b = bn.rstrip(TRAILING + " ").split(); r = ro.rstrip(TRAILING + " ").split()
    assert len(b) == len(r), (bn, ro)
    return [{"bn": x, "ro": y} for x, y in zip(b, r)], bn.strip()[-1] if bn.strip()[-1] in "।?" else "।"

def engine_item(en, subject, parts, verb, tense, neg=False, q=False, front=None):
    """An item built from the verb engine. `front` = index of a part (a time word) that may also come before the subject."""
    bn, ro, _ = SENT(subject, parts, verb, tense, "x", neg=neg, q=q)
    words, mark = strip(bn, ro)
    answers = [{"words": words, "mark": mark}]
    if front is not None:
        sub = words[0]; rest = words[1:]
        n_sub = 1
        part_words = []  # the words of the part that moves: count them from the part's text
        k = len(parts[front][0].split())
        start = n_sub + sum(len(p[0].split()) for p in parts[:front])
        moved = words[start:start + k]
        alt = moved + [w for i, w in enumerate(words) if not (start <= i < start + k)]
        answers.append({"words": alt, "mark": mark})
    # distractors: two wrong verb endings (other persons, same tense) and a wrong pronoun
    s = subj(subject); idx = s[2]; right = (nform if neg else vform)(verb, tense, idx)
    wrong = []
    for j in range(5):
        if j == idx: continue
        b, r = (nform if neg else vform)(verb, tense, j)
        if b != right[0] and b not in [w[0] for w in wrong]: wrong.append((b, r))
    picks = [wrong[(idx + k) % len(wrong)] for k in range(2)]
    dist = [{"bn": b.replace(" না", ""), "ro": r.replace(" na", "")} for b, r in picks]
    if neg:  # the negative's না is its own tile in the sentence? it is joined to the verb with a space: keep it as a separate tile
        pass
    if isinstance(subject, str):
        others = [k for k in ("ami", "tumi", "apni", "se", "tui", "amra", "tara", "tini") if PRON[k][0] != PRON[subject][0] and PRON[k][2] != idx]
        k = others[(idx * 3 + len(en)) % len(others)]
        dist.append({"bn": PRON[k][0], "ro": PRON[k][1]})
    # a distractor must not be a word of the answer
    used = {w["bn"] for a in answers for w in a["words"]}
    dist = [d for d in dist if d["bn"] not in used]
    return {"en": en, "answers": answers, "distractors": dist}

def manual_item(en, answer, dist, alts=()):
    """An item written out by hand: answer = [(bn, ro), ...] words; the closing mark is taken from `mark`."""
    def mk(ws, mark): return {"words": [{"bn": b, "ro": r} for b, r in ws], "mark": mark}
    mark = "।"
    return {"en": en, "answers": [mk(answer, mark)] + [mk(a, mark) for a in alts], "distractors": [{"bn": b, "ro": r} for b, r in dist]}

# ------------------------------------------------------------------------------------------------------------ rounds
ROUNDS = []

KOTHAY = ("কোথায়", "kothay"); KIQ_ = ("কি", "ki")
ROUNDS.append(("pronoun", "Pronoun and verb ending", "The pronoun decides the verb ending. Build each sentence and watch the ending: -ছি, -ছ, -ছেন, -ছিস.", [
    engine_item("I am going to the market.", "ami", [BAJARE], "jaoya", "cont"),
    engine_item("Where are you going? (you, familiar)", "tumi", [KOTHAY], "jaoya", "cont", q=True),
    engine_item("Where are you going? (you, respectful)", "apni", [KOTHAY], "jaoya", "cont", q=True),
    engine_item("Where are you going? (you, very familiar)", "tui", [KOTHAY], "jaoya", "cont", q=True),
    engine_item("He / she goes to school.", "se", [SKULE], "jaoya", "pres"),
    engine_item("He / she (respectful) goes to the office.", "tini", [OFISE], "jaoya", "pres"),
    engine_item("We eat rice.", "amra", [BHAT], "khaoya", "pres"),
    engine_item("Have you eaten rice? (you, familiar)", "tumi", [KIQ_, BHAT], "khaoya", "perf", q=True),
    engine_item("Have you eaten rice? (you, respectful)", "apni", [KIQ_, BHAT], "khaoya", "perf", q=True),
]))

ROUNDS.append(("present", "Present tense", "Habits and what is happening now: the simple present and the present continuous, with a not (না) too.", [
    engine_item("I drink tea every day.", "ami", [ROJ, CHA], "khaoya", "pres", front=0),
    engine_item("He / she is reading a book now.", "se", [EKHON, BOI], "pora", "cont", front=0),
    engine_item("You go to school every day. (you, familiar)", "tumi", [PROTIDIN, SKULE], "jaoya", "pres", front=0),
    engine_item("We are listening to a song now.", "amra", [EKHON, GAN], "shona", "cont", front=0),
    engine_item("I do not eat rice.", "ami", [BHAT], "khaoya", "pres", neg=True),
    engine_item("I am not eating rice now.", "ami", [EKHON, BHAT], "khaoya", "cont", neg=True, front=0),
    engine_item("What are you doing now? (you, respectful)", "apni", [EKHON, KI], "kora", "cont", q=True, front=0),
    engine_item("Mother is cooking.", MA, [("রান্না", "ranna")], "kora", "cont"),
    engine_item("They are playing in the field.", "tara", [MATHE], "khela", "cont"),
]))

ROUNDS.append(("past-future", "Past and future", "What happened (the -েছিলাম form), what was going on, and what will happen. A time word can come first.", [
    engine_item("I went to the market yesterday.", "ami", [GOTOKAL, BAJARE], "jaoya", "past", front=0),
    engine_item("You read a book yesterday. (you, familiar)", "tumi", [GOTOKAL, BOI], "pora", "past", front=0),
    engine_item("He / she did not write a letter yesterday.", "se", [GOTOKAL, CHITHI], "lekha", "past", neg=True, front=0),
    engine_item("I was eating rice then.", "ami", [TOKHON, BHAT], "khaoya", "pastcont", front=0),
    engine_item("We will go to Kolkata tomorrow.", "amra", [KAL, KOLKATAY], "jaoya", "fut", front=0),
    engine_item("Will you come tomorrow? (you, respectful)", "apni", [KAL], "asha", "fut", q=True, front=0),
    engine_item("They will see a film tomorrow.", "tara", [AGAMIKAL, ("সিনেমা", "sinema")], "dekha", "fut", front=0),
    engine_item("You will not come tomorrow. (you, familiar)", "tumi", [KAL], "asha", "fut", neg=True, front=0),
    engine_item("I will write you a letter.", "ami", [("তোমাকে", "tomake"), CHITHI], "lekha", "fut"),
]))

# polite requests: the forms are the ones in the Verbs lesson (Commands and requests): tui, tumi, apni
def pol(en, words, dist):
    return manual_item(en, words, dist)
ROUNDS.append(("polite", "Polite requests", "Asking or telling at the right level: দিন or দাও, বলুন or বলো, বসুন or বসো.", [
    pol("Please give me a little water. (you, respectful)", [("আমাকে", "amake"), ("একটু", "ektu"), ("জল", "jol"), ("দিন", "din")], [("দাও", "dao"), ("দে", "de")]),
    pol("Give me water. (you, familiar)", [("আমাকে", "amake"), ("জল", "jol"), ("দাও", "dao")], [("দিন", "din"), ("দে", "de")]),
    pol("Please say it again. (you, respectful)", [("আবার", "abar"), ("বলুন", "bolun")], [("বলো", "bolo"), ("বল", "bol")]),
    pol("Say it again. (you, familiar)", [("আবার", "abar"), ("বলো", "bolo")], [("বলুন", "bolun"), ("বল", "bol")]),
    pol("Please sit here. (you, respectful)", [("এখানে", "ekhane"), ("বসুন", "boshun")], [("বসো", "bosho"), ("বস", "bosh")]),
    pol("Come here. (you, familiar)", [("এখানে", "ekhane"), ("এসো", "esho")], [("আসুন", "ashun"), ("আয়", "ay")]),
    pol("Please come tomorrow. (you, respectful)", [("কাল", "kal"), ("আসুন", "ashun")], [("এসো", "esho"), ("আয়", "ay")]),
    pol("Please speak a little slower. (you, respectful)", [("একটু", "ektu"), ("আস্তে", "aste"), ("বলুন", "bolun")], [("বলো", "bolo"), ("বল", "bol")]),
    pol("Listen to me. (you, familiar)", [("আমার", "amar"), ("কথা", "kotha"), ("শোনো", "shono")], [("শুনুন", "shunun"), ("শোন", "shon")]),
    pol("Please write the letter. (you, respectful)", [("চিঠিটা", "chithita"), ("লিখুন", "likhun")], [("লেখো", "lekho"), ("লেখ", "lekh")]),
]))

# ------------------------------------------------------------------------------------------------------------ output
def build():
    rounds = []
    for rid, title, blurb, items in ROUNDS:
        out = []
        for n, it in enumerate(items, 1):
            it = dict(it); it["id"] = f"{rid}-{n}"
            # every distractor tile must be a new word, and the first answer's words are the only tiles needed
            canon = {w["bn"] for w in it["answers"][0]["words"]}
            it["distractors"] = [d for d in it["distractors"] if d["bn"] not in canon]
            assert it["answers"][0]["words"] and it["en"], it
            for a in it["answers"]: assert sorted(w["bn"] for w in a["words"]) == sorted(w["bn"] for w in it["answers"][0]["words"]), ("alternative answers must use the same words", it["en"])
            out.append(it)
        rounds.append({"id": rid, "title": title, "blurb": blurb, "items": out})
    return rounds

def main():
    root = Path(__file__).parent.parent
    rounds = build()
    ts = '''// "Build the sentence": Duolingo-style word tiles for the Grammar course. Generated by content-drafts/build_tiles.py (verb forms come from the verb engine): edit that, not this file.
// Server-only content: the page reads it and passes it to the tile builder as props.
export type TWord = { bn: string; ro: string };
export type TAnswer = { words: TWord[]; /** the closing mark of the sentence: । or ? */ mark: string };
export type TItem = { id: string; en: string; /** every accepted answer; the first is the one shown. The others use the same words in another order. */ answers: TAnswer[]; /** wrong tiles added to the bank */ distractors: TWord[] };
export type TRound = { id: string; title: string; blurb: string; items: TItem[] };
export type TileSet = { id: string; lessonId: string; title: string; blurb: string; passPct: number; rounds: TRound[] };

export const SENTENCE_TILES: TileSet = ''' + json.dumps({
        "id": "sentence-tiles", "lessonId": "grammar/sentence-tiles", "title": "Build the sentence",
        "blurb": "Read the English, then build the Bengali from word tiles. Watch the verb ending and the pronoun: the bank has wrong ones to catch you.",
        "passPct": 70, "rounds": rounds}, ensure_ascii=False, indent=1) + ";\n"
    (root / "src/data/sentence-tiles.ts").write_text(ts)
    md = ["# Review: Build the sentence (grammar/sentence-tiles)", "", "Generated from `content-drafts/build_tiles.py`. All Bengali here needs the teacher's review. For each item: the English shown, the accepted Bengali (the first is shown after Check), its romanization, and the wrong tiles added to the bank.", ""]
    for r in rounds:
        md += [f"## {r['title']}", "", r["blurb"], "", "| # | English | Bengali (accepted answers) | Romanized | Wrong tiles in the bank |", "|---|---|---|---|---|"]
        for it in r["items"]:
            bn = " / ".join(" ".join(w["bn"] for w in a["words"]) + a["mark"] for a in it["answers"])
            ro = " / ".join(" ".join(w["ro"] for w in a["words"]) for a in it["answers"])
            md.append(f"| {it['id']} | {it['en']} | {bn} | {ro} | {', '.join(d['bn'] + ' (' + d['ro'] + ')' for d in it['distractors'])} |")
        md.append("")
    (root / "content-drafts/review-sentence-tiles.md").write_text("\n".join(md))
    print({r["id"]: len(r["items"]) for r in rounds}, "items:", sum(len(r["items"]) for r in rounds))

if __name__ == "__main__":
    main()
