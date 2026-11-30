"""A bank of generated practice questions about pronouns (the Person & pronouns lesson).

Each round of practice draws a fresh, mixed set from this bank, so the questions rotate. Every question has a `tag` (its kind), so a student can choose
which kinds to practise. Verb forms come from the verb engine, so they always agree with the person. Every wrong option carries a note saying why it is wrong."""
from lib import *

# key -> (Bengali, roman, English, person (1, 2, 3), engine person index)
PR = {
 "ami": ("আমি", "ami", "I", 1, 0), "amra": ("আমরা", "amra", "we", 1, 0),
 "tui": ("তুই", "tui", "you (very familiar)", 2, 1), "tumi": ("তুমি", "tumi", "you (familiar)", 2, 2), "tomra": ("তোমরা", "tomra", "you all (familiar)", 2, 2),
 "apni": ("আপনি", "apni", "you (respectful)", 2, 3), "apnara": ("আপনারা", "apnara", "you all (respectful)", 2, 3),
 "se": ("সে", "she", "he / she", 3, 4), "tara": ("তারা", "tara", "they", 3, 4), "tini": ("তিনি", "tini", "he / she (respectful)", 3, 3), "tanra": ("তাঁরা", "tanra", "they (respectful)", 3, 3),
}
GROUP = {  # engine person index -> the pronouns that share that verb ending
 0: ("আমি / আমরা", "ami / amra", "I, we"), 1: ("তুই", "tui", "you, very familiar"), 2: ("তুমি / তোমরা", "tumi / tomra", "you, familiar"),
 3: ("আপনি / তিনি / তাঁরা", "apni / tini / tanra", "you or he, she, they: respectful"), 4: ("সে / তারা", "she / tara", "he, she, they"),
}
def tag(t, ex): ex["tag"] = t; return ex
def pc(k): b, r, e, *_ = PR[k]; return c(b, r)
def sent(k, parts, verb, tense, en, q=False): return SENT(k, parts, verb, tense, en, q=q)
def ending_note(form, idx, need_idx):
    gb, gr, ge = GROUP[idx]
    nb, nr, ne = GROUP[need_idx]
    return f"{form[0]} ({form[1]}) is the verb form for {gb} ({gr}: {ge}). This sentence needs the form for {nb} ({nr}: {ne})."

POOL = []

# ---------------------------------------------------------------- 1. Which person?
PERSON_TEXT = {1: "1st person (উত্তম পুরুষ): the speaker", 2: "2nd person (মধ্যম পুরুষ): the one spoken to", 3: "3rd person (নাম পুরুষ): someone or something spoken about"}
PERSON_SHORT = {1: "the 1st person (উত্তম পুরুষ), the speaker", 2: "the 2nd person (মধ্যম পুরুষ), the one spoken to", 3: "the 3rd person (নাম পুরুষ), someone spoken about"}
for k, parts, verb, ten in [("ami", [BAJARE], "jaoya", "pres"), ("amra", [SKULE], "jaoya", "cont"), ("tui", [("কোথায়", "kothay")], "jaoya", "cont"), ("tumi", [BHAT], "khaoya", "perf"),
                            ("apni", [("কোথায়", "kothay")], "thaka", "pres"), ("se", [CHITHI], "lekha", "past"), ("tara", [MATHE], "khela", "cont"), ("tini", [OFISE], "jaoya", "pres"),
                            ("tomra", [GAN], "shona", "cont"), ("tanra", [BARITE], "asha", "perf"), ("apnara", [BOI], "pora", "pres"), ("ami", [CHA], "khaoya", "past")]:
    b, r, en = SENT(k, parts, verb, ten, "x")
    p = PR[k][3]
    opts = [PERSON_TEXT[p]] + [PERSON_TEXT[x] for x in (1, 2, 3) if x != p]
    wrong = [""] + [f"{PR[k][0]} ({PR[k][1]}) means '{PR[k][2]}'. That is not {PERSON_SHORT[x].split(',')[0]}." for x in (1, 2, 3) if x != p]
    POOL.append(tag("Which person?", PICK("Who is the doer of this sentence?", opts, 0, f"{b} ({r}). The doer is {PR[k][0]} ({PR[k][1]}), '{PR[k][2]}'. That is {PERSON_SHORT[p]}.", "Choose the person.", c(b, r, eng(k, parts, verb, ten)), wrong)))

# ---------------------------------------------------------------- 2. Which 'you'?
YOU = {"tui": ("তুই", "tui", "Very familiar: only for very close people, small children, younger siblings"),
       "tumi": ("তুমি", "tumi", "Familiar: friends, people of your own age, younger relatives, children you are not close to"),
       "apni": ("আপনি", "apni", "Respectful: elders, teachers, strangers, officials, anyone you wish to honour")}
for sit, ans in [("You are talking to your new teacher.", "apni"), ("You are talking to a shopkeeper you have never met.", "apni"), ("You are talking to a classmate who is your friend.", "tumi"),
                 ("You are talking to a small child who is not a close relative.", "tumi"), ("You are talking to your closest friend, and you are sure it is fine to be very informal.", "tui"),
                 ("You are talking to an older stranger on a train.", "apni"), ("You are talking to your little brother, in a family where তুই is normal.", "tui"),
                 ("You are talking to a doctor in a hospital.", "apni"), ("You are not sure which 'you' to use.", "apni")]:
    opts = [c(YOU[ans][0], YOU[ans][1])] + [c(YOU[x][0], YOU[x][1]) for x in ("tui", "tumi", "apni") if x != ans]
    notes = [""] + [f"{YOU[x][0]} ({YOU[x][1]}): {YOU[x][2]}. That does not fit here." for x in ("tui", "tumi", "apni") if x != ans]
    why = f"{YOU[ans][0]} ({YOU[ans][1]}): {YOU[ans][2]}." + (" When you are not sure, আপনি is never rude." if ans == "apni" else "")
    POOL.append(tag("Which 'you'?", PICK(sit + " Which 'you' do you use?", opts, 0, why, "Choose the pronoun.", None, notes)))

# ---------------------------------------------------------------- 3. Say it in Bengali (English to pronoun)
CONFUSE = {"ami": ["amra", "tumi", "se"], "amra": ["ami", "tomra", "tara"], "tui": ["tumi", "apni", "se"], "tumi": ["tui", "apni", "tomra"], "tomra": ["tumi", "apnara", "tara"],
           "apni": ["tumi", "tui", "tini"], "apnara": ["apni", "tomra", "tanra"], "se": ["tini", "tara", "tumi"], "tara": ["se", "tanra", "tomra"], "tini": ["se", "apni", "tanra"], "tanra": ["tini", "tara", "apnara"]}
for k, others in CONFUSE.items():
    opts = [pc(k)] + [pc(o) for o in others]
    notes = [""] + [f"{PR[o][0]} ({PR[o][1]}) means '{PR[o][2]}', not '{PR[k][2]}'." for o in others]
    POOL.append(tag("Say it in Bengali", PICK(f"Which pronoun means '{PR[k][2]}'?", opts, 0, f"{PR[k][0]} ({PR[k][1]}) means '{PR[k][2]}'.", "Choose the pronoun.", None, notes)))

# ---------------------------------------------------------------- 4. Verb ending (which verb goes with this pronoun?)
VERB_SETS = [("kora", [KAJ]), ("khaoya", [BHAT]), ("jaoya", [BAJARE]), ("dekha", [("ছবি", "chhobi")]), ("pora", [BOI]), ("asha", [("এখানে", "ekhane")]), ("bola", [BANGLA]), ("lekha", [CHITHI])]
n = 0
for k in ["ami", "tui", "tumi", "apni", "tini", "se", "amra", "tomra", "tara", "apnara", "tanra"]:
    for ten in ["pres", "cont", "perf", "past"]:
        verb, parts = VERB_SETS[n % len(VERB_SETS)]; n += 1
        idx = PR[k][4]
        right = vform(verb, ten, idx)
        others = []
        for j in range(5):
            f = vform(verb, ten, j)
            if j != idx and f != right and f not in [o[1] for o in others]: others.append((j, f))
        others = [others[(n + t) % len(others)] for t in range(3)] if len(others) > 3 else others[:3]
        seen = set(); picked = []
        for j, f in others:
            if f not in seen: seen.add(f); picked.append((j, f))
        b = " ".join([PR[k][0]] + [p[0] for p in parts] + ["___"]) + "।"; ro = " ".join([PR[k][1]] + [p[1] for p in parts] + ["___"]) + "."
        full = SENT(k, parts, verb, ten, "x")
        opts = [c(*right)] + [c(*f) for _, f in picked]
        notes = [""] + [ending_note(f, j, idx) for j, f in picked]
        POOL.append(tag("Verb ending", FILL(b, ro, opts, 0, f"{full[0]} ({full[1]}). {PR[k][0]} ({PR[k][1]}) goes with {right[0]} ({right[1]}): the verb ending follows the person.", "Choose the verb that fits the pronoun.", notes, eng(k, parts, verb, ten))))

# ---------------------------------------------------------------- 5. Who is doing it? (verb to pronoun)
n = 0
for k in ["ami", "tui", "tumi", "apni", "tini", "se", "amra", "tomra", "tara", "ami", "tumi", "se", "apni", "tui", "tini", "amra", "tara", "tomra", "se", "apni"]:
    ten = ["pres", "cont", "perf", "past"][n % 4]; verb, parts = VERB_SETS[(n * 3 + 1) % len(VERB_SETS)]; n += 1
    idx = PR[k][4]
    full = SENT(k, parts, verb, ten, "x")
    b = full[0].replace(PR[k][0], "___", 1); ro = full[1].replace(PR[k][1], "___", 1)
    cands = [x for x in PR if PR[x][4] != idx]
    chosen, used = [], set()
    for x in cands[n % 3:] + cands[:n % 3]:
        if PR[x][4] not in used: used.add(PR[x][4]); chosen.append(x)
        if len(chosen) == 3: break
    notes = [""] + [f"{PR[x][0]} ({PR[x][1]}) would take {vform(verb, ten, PR[x][4])[0]} ({vform(verb, ten, PR[x][4])[1]}), but the verb here is {vform(verb, ten, idx)[0]} ({vform(verb, ten, idx)[1]}). The ending does not match." for x in chosen]
    POOL.append(tag("Who is doing it?", FILL(b, ro, [pc(k)] + [pc(x) for x in chosen], 0, f"{full[0]} ({full[1]}). The verb {vform(verb, ten, idx)[0]} ({vform(verb, ten, idx)[1]}) is the form for {GROUP[idx][0]} ({GROUP[idx][1]}), so the doer is {PR[k][0]} ({PR[k][1]}).", "Choose the pronoun that fits the verb.", notes, eng(k, parts, verb, ten))))

# ---------------------------------------------------------------- 6. Pronoun forms: subject, object, possessive
FORMS = {  # key: (subject, object, possessive, English object, English possessive)
 "ami": (("আমি", "ami"), ("আমাকে", "amake"), ("আমার", "amar"), "me", "my"), "tui": (("তুই", "tui"), ("তোকে", "toke"), ("তোর", "tor"), "you (very familiar)", "your (very familiar)"),
 "tumi": (("তুমি", "tumi"), ("তোমাকে", "tomake"), ("তোমার", "tomar"), "you", "your"), "apni": (("আপনি", "apni"), ("আপনাকে", "apnake"), ("আপনার", "apnar"), "you (respectful)", "your (respectful)"),
 "se": (("সে", "she"), ("তাকে", "take"), ("তার", "tar"), "him / her", "his / her"), "tini": (("তিনি", "tini"), ("তাঁকে", "tanke"), ("তাঁর", "tanr"), "him / her (respectful)", "his / her (respectful)"),
 "amra": (("আমরা", "amra"), ("আমাদেরকে", "amaderke"), ("আমাদের", "amader"), "us", "our"), "tomra": (("তোমরা", "tomra"), ("তোমাদেরকে", "tomaderke"), ("তোমাদের", "tomader"), "you all", "your (all)"),
 "tara": (("তারা", "tara"), ("তাদেরকে", "taderke"), ("তাদের", "tader"), "them", "their"),
}
for k, (sub, obj, pos, eo, ep) in FORMS.items():
    # object
    if obj != pos:
        opts = [c(*obj), c(*sub), c(*pos)]
        notes = ["", f"{sub[0]} ({sub[1]}) is the subject form: the doer. Here the pronoun is the one who gets seen.", f"{pos[0]} ({pos[1]}) is the possessive form: it means 'whose'. Here it is not about owning."]
        POOL.append(tag("Pronoun forms", FILL("সে ___ দেখেছিল।", "she ___ dekhechhilo.", opts, 0, f"'He / she saw {eo}': the pronoun is the receiver of the action, so it takes the object form {obj[0]} ({obj[1]}).", "Choose the form that fits.", notes, f"He / she saw {eo}.")))
        # possessive
        opts = [c(*pos), c(*sub), c(*obj)]
        notes = ["", f"{sub[0]} ({sub[1]}) is the subject form: the doer. It cannot show who owns a book.", f"{obj[0]} ({obj[1]}) is the object form: the receiver. To say 'whose' use the possessive."]
        POOL.append(tag("Pronoun forms", FILL("এটা ___ বই।", "eta ___ boi.", opts, 0, f"'This is {ep} book': ownership needs the possessive form {pos[0]} ({pos[1]}).", "Choose the form that fits.", notes, f"This is {ep} book.")))
    else:  # plural pronouns: object and possessive look the same
        opts = [c(*pos), c(*sub), c("আমার", "amar")]
        notes = ["", f"{sub[0]} ({sub[1]}) is the subject form: the doer. It cannot show who owns the book.", "আমার (amar) is 'my': one person, not a group."]
        POOL.append(tag("Pronoun forms", FILL("এটা ___ বই।", "eta ___ boi.", opts, 0, f"'This is {ep} book': ownership needs {pos[0]} ({pos[1]}). For plural pronouns the object and the possessive look the same.", "Choose the form that fits.", notes, f"This is {ep} book.")))

# ---------------------------------------------------------------- 7. Spot the mismatch
n = 0
for k in ["ami", "tui", "tumi", "apni", "tini", "se", "amra", "tomra", "tara", "apnara", "tui", "tumi"]:
    ten = ["pres", "cont"][n % 2]; verb, parts = VERB_SETS[(n * 5 + 2) % len(VERB_SETS)]; n += 1
    idx = PR[k][4]
    right = SENT(k, parts, verb, ten, "x")
    wrongs = []
    for j in range(5):
        if j == idx or vform(verb, ten, j) == vform(verb, ten, idx): continue
        s = subj(k); vb, vr = vform(verb, ten, j)
        wrongs.append((j, (" ".join([s[0]] + [p[0] for p in parts] + [vb]) + "।", " ".join([s[1]] + [p[1] for p in parts] + [vr]) + ".")))
    picks = [wrongs[(n + t) % len(wrongs)] for t in range(2)]
    if picks[0][1] == picks[1][1]: picks = wrongs[:2]
    opts = [c(right[0], right[1])] + [c(*w[1]) for w in picks]
    notes = [""] + [f"{w[1][0]} ({w[1][1]}) mixes the levels: the verb ending belongs to {GROUP[w[0]][0]} ({GROUP[w[0]][1]}), not to {PR[k][0]} ({PR[k][1]})." for w in picks]
    POOL.append(tag("Spot the mismatch", SPOT(opts, 0, f"{right[0]} ({right[1]}): {PR[k][0]} takes the ending of {GROUP[idx][0]} ({GROUP[idx][1]}).", "Only one sentence matches the pronoun and the verb. Choose it.", notes)))

# ---------------------------------------------------------------- 8. Singular and plural
PL = [("ami", "amra"), ("tui", "tora"), ("tumi", "tomra"), ("apni", "apnara"), ("se", "tara"), ("tini", "tanra")]
PLX = {"tora": ("তোরা", "tora", "you all (very familiar)")}
def pr_ex(key):
    if key in PR: return PR[key][0], PR[key][1], PR[key][2]
    return PLX[key]
for s_, p_ in PL:
    opts = [pc(p_) if p_ in PR else c(*pr_ex(p_)[:2])]
    pool_ = [x for x in ("amra", "tomra", "apnara", "tara", "tanra") if x != p_][:3]
    opts += [pc(x) for x in pool_]
    notes = [""] + [f"{PR[x][0]} ({PR[x][1]}) is the plural of {PR[{'amra': 'ami', 'tomra': 'tumi', 'apnara': 'apni', 'tara': 'se', 'tanra': 'tini'}[x]][0]}, not of {PR[s_][0]}." for x in pool_]
    POOL.append(tag("Singular and plural", PICK(f"What is the plural of {PR[s_][0]} ({PR[s_][1]})?", opts, 0, f"{PR[s_][0]} ({PR[s_][1]}), '{PR[s_][2]}', becomes {pr_ex(p_)[0]} ({pr_ex(p_)[1]}).", "Choose the plural.", None, notes)))
for s_, p_, verb, parts, ten in [("ami", "amra", "jaoya", [BAJARE], "pres"), ("tumi", "tomra", "khaoya", [BHAT], "pres"), ("se", "tara", "pora", [BOI], "pres"), ("apni", "apnara", "asha", [("এখানে", "ekhane")], "pres")]:
    vs = vform(verb, ten, PR[s_][4])
    other = vform(verb, ten, (PR[s_][4] + 1) % 5)
    sg = SENT(s_, parts, verb, ten, "x"); pl = SENT(p_, parts, verb, ten, "x")
    opts = [f"No. It stays {vs[0]} ({vs[1]}): {sg[0]} / {pl[0]}", f"Yes. It adds -রা: {vs[0]}রা", f"Yes. It becomes {other[0]} ({other[1]})"]
    notes = ["", "A Bengali verb never takes -রা. Only the pronoun changes to the plural.", f"{other[0]} belongs to a different person. The number does not change the verb."]
    POOL.append(tag("Singular and plural", PICK(f"Does the verb change between '{PR[s_][2]} {{verb}}' and '{PR[p_][2]} {{verb}}'?".replace("{verb}", "go" if verb == "jaoya" else "eat" if verb == "khaoya" else "read" if verb == "pora" else "come"), opts, 0, f"Bengali verbs do not show number: {sg[0]} ({sg[1]}) and {pl[0]} ({pl[1]}) use the same verb.", "Choose the true statement.", None, notes)))

# ---------------------------------------------------------------- 9. This, that, which, who
PT = [
 ("Which word means 'this' (near me)?", [("এই", "ei"), ("ওই", "oi"), ("সেই", "shei"), ("কোন", "kon")], "এই (ei) points at something near you.", {1: "ওই means 'that over there'.", 2: "সেই means 'that', already mentioned.", 3: "কোন means 'which'."}),
 ("Which word means 'that over there' (you can see it)?", [("ওই", "oi"), ("এই", "ei"), ("সেই", "shei"), ("যে", "je")], "ওই (oi) points at something you can see, over there.", {1: "এই means 'this', near me.", 2: "সেই is 'that' for something already mentioned, not for pointing.", 3: "যে joins two parts: 'who / which'."}),
 ("Which word means 'that' (the one we already talked about)?", [("সেই", "shei"), ("ওই", "oi"), ("এই", "ei"), ("কোন", "kon")], "সেই (shei) points back at something already mentioned.", {1: "ওই points at something you can see.", 2: "এই means 'this', near me.", 3: "কোন is the question 'which?'"}),
 ("Which word means 'which?' in 'Which book is yours?'", [("কোন", "kon"), ("যে", "je"), ("এই", "ei"), ("সেই", "shei")], "কোন (kon) is the question word 'which'.", {1: "যে means 'who / which' joining two parts, not asking.", 2: "এই means 'this'.", 3: "সেই means 'that', already mentioned."}),
 ("Which word is 'who' in 'The one who comes will eat'?", [("যে", "je"), ("কোন", "kon"), ("ওই", "oi"), ("এই", "ei")], "যে (je) joins two parts: যে আসবে সে খাবে.", {1: "কোন asks 'which?'. It does not join two parts.", 2: "ওই is 'that over there'.", 3: "এই is 'this'."}),
]
for q, ops, why, wr in PT:
    POOL.append(tag("This, that, which, who", PICK(q, [c(*o) for o in ops], 0, why, "Choose the pointing word.", None, [""] + [wr[i] for i in (1, 2, 3)])))
for bn, ro, en, ans, ops, note in [
    ("___ বইটা তোমার?", "___ boita tomar?", "Which book is yours?", ("কোন", "kon"), [("এই", "ei"), ("ওই", "oi"), ("সেই", "shei")], "A question needs কোন."),
    ("___ ফুলটা সুন্দর।", "___ phulta shundor.", "This flower is beautiful.", ("এই", "ei"), [("কোন", "kon"), ("যে", "je"), ("ওই", "oi")], "'This' (near me) is এই."),
    ("___ বাড়িটা অনেক বড়।", "___ barita onek boro.", "That house over there is very big.", ("ওই", "oi"), [("এই", "ei"), ("কোন", "kon"), ("যে", "je")], "'That over there' is ওই."),
    ("___ আসবে সে খাবে।", "___ ashbe she khabe.", "Whoever comes will eat.", ("যে", "je"), [("কোন", "kon"), ("এই", "ei"), ("ওই", "oi")], "'Whoever' joining two parts is যে."),
]:
    opts = [c(*ans)] + [c(*o) for o in ops]
    notes = [""] + [f"{o[0]} ({o[1]}) means '{ {'এই': 'this', 'ওই': 'that over there', 'সেই': 'that (already mentioned)', 'কোন': 'which?', 'যে': 'who / which (joining two parts)'}[o[0]] }'. It does not fit here." for o in ops]
    POOL.append(tag("This, that, which, who", FILL(bn, ro, opts, 0, f"'{en}' {note}", "Choose the word that fits.", notes, en)))

# ---------------------------------------------------------------- 10. Which pronoun is hidden?
PAIRS = {0: c("আমি or আমরা", "ami or amra"), 1: c("তুই", "tui"), 2: c("তুমি or তোমরা", "tumi or tomra"), 3: c("আপনি or তিনি", "apni or tini"), 4: c("সে or তারা", "she or tara")}
n = 0
for idx in [0, 2, 3, 4, 1, 0, 2, 3, 4, 1, 3, 4, 0, 2, 3, 4, 2, 0, 1, 4]:
    ten = ["pres", "cont", "perf", "past"][n % 4]; verb, parts = VERB_SETS[(n * 3) % len(VERB_SETS)]; n += 1
    f = vform(verb, ten, idx)
    b = " ".join([p[0] for p in parts] + [f[0]]) + "।"; ro = " ".join([p[1] for p in parts] + [f[1]]) + "."
    others = [j for j in range(5) if j != idx]
    chosen = [others[(n + t) % 4] for t in range(3)]
    opts = [PAIRS[idx]] + [PAIRS[j] for j in chosen]
    notes = [""] + [f"{PAIRS[j]['bn']} ({PAIRS[j]['ro']}) takes {vform(verb, ten, j)[0]} ({vform(verb, ten, j)[1]}), not {f[0]}." for j in chosen]
    POOL.append(tag("Which pronoun is hidden?", PICK("There is no pronoun in this sentence. Who is doing it?", opts, 0, f"{f[0]} ({f[1]}) is the verb form for {GROUP[idx][0]} ({GROUP[idx][1]}): the ending tells you who.", "Choose the pronoun the ending shows.", c(b, ro), notes)))

# checks
for q in POOL:
    assert 0 <= q["answer"] < len(q["options"]) and q.get("tag"), q["q"]
    if "wrong" in q: assert len(q["wrong"]) == len(q["options"]), q["q"]
