"""Practice for the helper verbs lesson: a short hand-written set (BASE, used by the exam too) and a bank of generated questions (POOL) in several kinds.
Every wrong option carries a note saying why it is wrong."""
from hv_data import *

def tag(t, ex): ex["tag"] = t; return ex
def sen(i, d, h, tense="pres", neg=False, q=False): return helper_sentence(i, DOES[d], h, tense, neg, q)
def cell(b, r): return c(b, r)
PICKN = lambda q, opts, ans, why, inst, notes, sentence=None: PICK(q, opts, ans, why, inst, sentence, notes)

HELPER_MEAN = {"para": ("পারা (para)", "can: a skill or ability"), "paoa": ("পাওয়া (paoa)", "can see or hear right now"), "chaoa": ("চাওয়া (chaoa)", "want to"), "hobe": ("হবে / হয় (hobe / hoy)", "have to, must")}
def helper_cell(k): return {"para": c("পারা", "para"), "paoa": c("পাওয়া", "paoa"), "chaoa": c("চাওয়া", "chaoa"), "hobe": c("হবে / হয়", "hobe / hoy")}[k]
def why_helper(k): return f"{HELPER_MEAN[k][0]} means '{HELPER_MEAN[k][1]}'."

POOL = []

# ---------------------------------------------------------------- 1. Which helper?
for ask, ans in [("'can': a skill like speaking or cooking", "para"), ("'can hear' or 'can see' right now", "paoa"), ("'want to'", "chaoa"), ("'have to' or 'must'", "hobe"),
                 ("'I can speak Bengali'", "para"), ("'Can you hear me?'", "paoa"), ("'I want to go home'", "chaoa"), ("'I have to buy a ticket'", "hobe"), ("'I can't eat any more'", "para"), ("'I can't see the hill'", "paoa")]:
    others = [k for k in ("para", "paoa", "chaoa", "hobe") if k != ans]
    POOL.append(tag("Which helper?", PICKN(f"Which helper verb goes with {ask}?", [helper_cell(ans)] + [helper_cell(k) for k in others], 0, why_helper(ans), "Choose the helper verb.",
                    [""] + [f"{HELPER_MEAN[k][0]} means '{HELPER_MEAN[k][1]}', not {ask.strip(chr(39))}." for k in others])))

# ---------------------------------------------------------------- 2. Skill, or sense?
for main, parts, en_see, ans in [("dekha", [("পাহাড়টা", "pahar-ta")], "Can you see the hill?", "paoa"), ("shona", [], "Can you hear me?", "paoa"), ("dekha", [("কিছু", "kichhu")], "I can't see anything.", "paoa"),
                                 ("shona", [GAN], "Can you hear the song?", "paoa"), ("kora", [("রান্না", "ranna")], "I can cook.", "para"), ("chalano", [("গাড়ি", "gari")], "Can you drive?", "para"), ("bola", [BANGLA], "I can speak Bengali.", "para"), ("lekha", [CHITHI], "I can write a letter.", "para")]:
    tb, tr = te(main)
    q = en_see.endswith("?")
    subj = ("তুমি", "tumi") if q else ("আমি", "ami")
    neg = "can't" in en_see
    def mk(form_bn, form_ro): return c(" ".join([subj[0]] + [p[0] for p in parts] + [tb, form_bn]) + ("?" if q else "।"), " ".join([subj[1]] + [p[1] for p in parts] + [tr, form_ro]) + ("?" if q else "."))
    if ans == "paoa": right = mk("পাচ্ছ" if q else "পাচ্ছি" + (" না" if neg else ""), "pachchho" if q else "pachchhi" + (" na" if neg else ""))
    else: right = mk("পারো" if q else "পারি", "paro" if q else "pari")
    wrong1 = mk("পারো" if q else "পারি" + (" না" if neg else ""), "paro" if q else "pari" + (" na" if neg else "")) if ans == "paoa" else mk("পাচ্ছ" if q else "পাচ্ছি", "pachchho" if q else "pachchhi")
    wrong2 = mk("চাও" if q else "চাই", "chao" if q else "chai")
    sense_note = "পারা is for skills, not for what you can see or hear right now." if ans == "paoa" else "পাওয়া is for what you can see or hear right now, not for a skill."
    POOL.append(tag("Skill or sense?", PICKN(f"Which sentence means “{en_see}”", [right, wrong1, wrong2], 0, f"{right['bn']} ({right['ro']}): " + ("senses (see, hear) use পাওয়া, usually in the present continuous." if ans == "paoa" else "a skill uses পারা."), "Choose the Bengali sentence.",
                    ["", f"{wrong1['bn']} ({wrong1['ro']}) uses the wrong helper. {sense_note}", f"{wrong2['bn']} ({wrong2['ro']}) means 'want to', not 'can'."])))

# ---------------------------------------------------------------- 3. Add the helper (the helper agrees with the person)
n = 0
for helper in ("para", "chaoa"):
    for idx in (0, 1, 2, 3, 4, 2, 0, 3, 4, 1, 2, 3, 0, 4):
        d = DOES[(n * 5 + 1) % len(DOES)]; n += 1
        tense = "pres" if n % 3 else "cont"
        if helper == "chaoa" and tense == "cont": tense = "pres"
        bn, ro, en = helper_sentence(idx, d, helper, tense)
        right = HELP[helper][tense][idx]
        # the blank replaces the helper
        bn_b = bn.rsplit(" ", 1)[0] + " ___।"; ro_b = ro.rsplit(" ", 1)[0] + " ___."
        others = []
        for j in range(5):
            f = HELP[helper][tense][j]
            if j != idx and f["bn"] != right["bn"] and f["bn"] not in [o[1]["bn"] for o in others]: others.append((j, f))
        picked = [others[(n + t) % len(others)] for t in range(3)] if len(others) >= 3 else others
        seen = set(); pk = []
        for j, f in picked:
            if f["bn"] not in seen: seen.add(f["bn"]); pk.append((j, f))
        pron = ["আমি / আমরা", "তুই", "তুমি / তোমরা", "আপনি / তিনি", "সে / তারা"]
        notes = [""] + [f"{f['bn']} ({f['ro']}) is the helper for {pron[j]}, not for {PRON[SUBJ_KEY[idx]][0]}. The helper takes the person's ending." for j, f in pk]
        POOL.append(tag("Add the helper", FILL(bn_b, ro_b, [right] + [f for _, f in pk], 0, f"{bn} ({ro}) means '{en}' The main verb stays the same; the helper {right['bn']} ({right['ro']}) takes the ending for {PRON[SUBJ_KEY[idx]][0]}.", "Choose the helper that fits the person.", notes, en)))

# ---------------------------------------------------------------- 4. Which form of the main verb?
for helper, tense, idxs in (("para", "pres", (0, 2, 3, 4)), ("chaoa", "pres", (0, 2, 3)), ("para", "fut", (0, 3))):
    for idx in idxs:
        d = DOES[(len(POOL) * 7) % len(DOES)]
        main, parts, ph = d
        bn, ro, en = helper_sentence(idx, d, helper, tense)
        tb, tr = te(main); eb, er = e_(main)
        base = {"bola": ("বলি", "boli"), "khaoya": ("খাই", "khai"), "pora": ("পড়ি", "pori"), "lekha": ("লিখি", "likhi"), "dekha": ("দেখি", "dekhi"), "shona": ("শুনি", "shuni"), "jaoya": ("যাই", "jai"), "asha": ("আসি", "ashi"),
                "kena": ("কিনি", "kini"), "chalano": ("চালাই", "chalai"), "ghora": ("ঘুরি", "ghuri"), "kora": ("করি", "kori")}[main]
        blank_bn = bn.replace(tb, "___", 1); blank_ro = ro.replace(tr, "___", 1)
        opts = [c(tb, tr), c(eb, er), c(*base)]
        notes = ["", f"{eb} ({er}) is the -এ form ('having done'). With {helper_sentence(idx, d, helper, tense)[0].split()[-1].rstrip('।?')} the main verb needs -তে.", f"{base[0]} ({base[1]}) is a finished verb with a person ending. The main verb of a helper stays in its -তে form for every person."]
        POOL.append(tag("Which form of the main verb?", FILL(blank_bn, blank_ro, opts, 0, f"{bn} ({ro}) means '{en}' With পারা, চাওয়া and হবে the main verb takes -তে ({tb}), and it never changes for person.", "Choose the form of the main verb.", notes, en)))
for bn, ro, en, right, wrongs in [
    ("ভাত ___ নাও।", "bhat ___ nao.", "Go ahead and eat the rice.", ("খেয়ে", "kheye"), [("খেতে", "khete"), ("খাই", "khai")]),
    ("কাজটা ___ দিচ্ছি।", "kajta ___ dichchhi.", "I'll do the work for you.", ("করে", "kore"), [("করতে", "korte"), ("করি", "kori")]),
    ("সব ___ ফেলেছি।", "shob ___ phelechhi.", "I've eaten it all up.", ("খেয়ে", "kheye"), [("খেতে", "khete"), ("খাই", "khai")]),
    ("আমি নাম ___ গেছি।", "ami nam ___ gechhi.", "I've forgotten the name.", ("ভুলে", "bhule"), [("ভুলতে", "bhulte"), ("ভুলি", "bhuli")]),
]:
    opts = [c(*right)] + [c(*w) for w in wrongs]
    notes = [""] + [f"{w[0]} ({w[1]}) is not the -এ form. Helpers like নেওয়া, দেওয়া, যাওয়া and ফেলা need the main verb in -এ." for w in wrongs]
    POOL.append(tag("Which form of the main verb?", FILL(bn, ro, opts, 0, f"'{en}' This is pattern 2: the main verb takes -এ ({right[0]}), then the helper.", "Choose the form of the main verb.", notes, en)))

# ---------------------------------------------------------------- 5. Who has to? (the -কে form)
KEF = {0: "I", 1: "you (very familiar)", 2: "you", 3: "you (respectful)", 4: "he / she"}
for idx in (0, 2, 3, 4, 1, 0, 2, 3):
    d = DOES[(idx * 3 + len(POOL)) % len(DOES)]
    main, parts, ph = d
    tb, tr = te(main)
    sb, sr, _ = PRON[SUBJ_KEY[idx]]
    ke = KE[idx]
    bn = " ".join([ke[0], "কাল"] + [p[0] for p in parts] + [tb, "হবে"]) + "।"; ro = " ".join([ke[1], "kal"] + [p[1] for p in parts] + [tr, "hobe"]) + "."
    bn_b = bn.replace(ke[0], "___", 1); ro_b = ro.replace(ke[1], "___", 1)
    pos = {0: ("আমার", "amar"), 1: ("তোর", "tor"), 2: ("তোমার", "tomar"), 3: ("আপনার", "apnar"), 4: ("তার", "tar")}[idx]
    opts = [c(*ke), c(sb, sr), c(*pos)]
    en = f"{KEF[idx][0].upper() + KEF[idx][1:]} {'has' if idx == 4 else 'have'} to {ph} tomorrow."
    notes = ["", f"{sb} ({sr}) is the subject form. With হবে (have to) the person takes the -কে form.", f"{pos[0]} ({pos[1]}) is 'whose'. It does not say who has to do it."]
    POOL.append(tag("Who has to?", FILL(bn_b, ro_b, opts, 0, f"{bn} ({ro}) means '{en}' With হবে / হয় the person takes the -কে form: {ke[0]} ({ke[1]}).", "Choose the form of the person.", notes, en)))

# ---------------------------------------------------------------- 6. Make it negative
n = 0
for helper, tense, idx, di in [("para", "pres", 0, 0), ("para", "pres", 2, 1), ("chaoa", "pres", 0, 6), ("para", "fut", 0, 1), ("chaoa", "pres", 4, 0), ("para", "cont", 3, 9), ("para", "pres", 3, 7), ("chaoa", "pres", 2, 2), ("para", "fut", 3, 3), ("para", "pres", 4, 5)]:
    pos = helper_sentence(idx, DOES[di], helper, tense); neg = helper_sentence(idx, DOES[di], helper, tense, neg=True)
    sb, sr, _ = PRON[SUBJ_KEY[idx]]
    main, parts, ph = DOES[di]; tb, tr = te(main)
    hb, hr = HELP[helper][tense][idx]["bn"], HELP[helper][tense][idx]["ro"]
    before = " ".join([sb] + [p[0] for p in parts] + [tb, "না", hb]) + "।"; before_r = " ".join([sr] + [p[1] for p in parts] + [tr, "na", hr]) + "."
    mid = " ".join([sb] + [p[0] for p in parts] + ["না", tb, hb]) + "।"; mid_r = " ".join([sr] + [p[1] for p in parts] + ["na", tr, hr]) + "."
    opts = [c(neg[0], neg[1]), c(before, before_r), c(mid, mid_r), c(pos[0], pos[1])]
    notes = ["", f"{before} puts না between the main verb and the helper. না belongs after the helper.", f"{mid} puts না before the main verb. না belongs after the helper.", f"{pos[0]} ({pos[1]}) has no না, so it is positive."]
    POOL.append(tag("Make it negative", PICKN(f"Which sentence means “{neg[2]}”", opts, 0, f"{neg[0]} ({neg[1]}): put না after the helper. The main verb does not change.", "Choose the Bengali sentence.", notes)))

# ---------------------------------------------------------------- 7. What does it mean? (Bengali to English)
MEAN_ITEMS = [(sen(0, 0, "para"), "I can speak Bengali."), (sen(2, 1, "para"), "You can eat rice."), (sen(4, 2, "para"), "He / she can read a book."), (sen(3, 9, "para", "fut"), "You will be able to drive a car."),
              (sen(0, 1, "chaoa"), "I want to eat rice."), (sen(2, 6, "chaoa"), "You want to go to the market."), (sen(4, 3, "chaoa"), "He / she wants to write a letter."), (sen(0, 5, "chaoa", neg=True), "I don't want to listen to a song."),
              (("আমি কিছু দেখতে পাচ্ছি না।", "ami kichhu dekhte pachchhi na.", ""), "I can't see anything."), (("শুনতে পাচ্ছেন?", "shunte pachchhen?", ""), "Can you hear me?"), (("তোমাকে কাল যেতে হবে।", "tomake kal jete hobe.", ""), "You have to go tomorrow."),
              (("আমাকে রোজ অফিস যেতে হয়।", "amake roj office jete hoy.", ""), "I have to go to the office every day."), (("আমাকে আসতে হবে না।", "amake aste hobe na.", ""), "I won't have to come."), (("খেয়ে নাও!", "kheye nao!", ""), "Go ahead and eat!"),
              (("আমি ভুলে গেছি।", "ami bhule gechhi.", ""), "I've forgotten."), (("করে দিচ্ছি।", "kore dichchhi.", ""), "I'll do it for you."), (("খেয়ে ফেলেছি।", "kheye phelechhi.", ""), "I've eaten it all up."), (("আমাকে যেতে দাও।", "amake jete dao.", ""), "Let me go."),
              (("আমি মাছ খেতে ভালোবাসি।", "ami machh khete bhalobashi.", ""), "I love eating fish."), (("আমি বুঝতে পারলাম না।", "ami bujhte parlam na.", ""), "I could not understand.")]
for i, (s, en) in enumerate(MEAN_ITEMS):
    others = [MEAN_ITEMS[(i + k) % len(MEAN_ITEMS)][1] for k in (3, 7, 11)]
    others = [o for o in dict.fromkeys(others) if o != en][:3]
    notes = [""] + [f"“{o}” is the meaning of {next(x[0][0] for x in MEAN_ITEMS if x[1] == o)}, a different sentence." for o in others]
    POOL.append(tag("What does it mean?", PICKN("What does this sentence mean?", [en] + others, 0, f"{s[0]} ({s[1]}) means “{en}”", "Choose the English meaning.", notes, c(s[0], s[1]))))

# ---------------------------------------------------------------- 8. Say it in Bengali (English to Bengali)
for i, (s, en) in enumerate(MEAN_ITEMS[:12]):
    others = [MEAN_ITEMS[(i + k) % len(MEAN_ITEMS)] for k in (2, 5, 9)]
    others = [o for o in others if o[0][0] != s[0]][:3]
    opts = [c(s[0], s[1])] + [c(o[0][0], o[0][1]) for o in others]
    notes = [""] + [f"{o[0][0]} ({o[0][1]}) means “{o[1]}”" + "." for o in others]
    POOL.append(tag("Say it in Bengali", PICKN(f"How do you say: “{en}”", opts, 0, f"{s[0]} ({s[1]}) means “{en}”", "Choose the Bengali sentence.", notes)))

# ---------------------------------------------------------------- 9. What does the -এ helper add?
for ask, ans, wrong in [("for yourself: 'go ahead and eat'", ("খেয়ে নাও", "kheye nao"), [("খেয়ে দাও", "kheye dao"), ("খেয়ে গেছি", "kheye gechhi"), ("খেয়ে পড়েছি", "kheye porechhi")]),
                        ("for someone else: 'I'll do it for you'", ("করে দিচ্ছি", "kore dichchhi"), [("করে নিচ্ছি", "kore nichchhi"), ("করে ফেলেছি", "kore phelechhi"), ("করে গেছি", "kore gechhi")]),
                        ("a change: 'I've forgotten'", ("ভুলে গেছি", "bhule gechhi"), [("ভুলে নিচ্ছি", "bhule nichchhi"), ("ভুলে দিচ্ছি", "bhule dichchhi"), ("ভুলে পড়েছি", "bhule porechhi")]),
                        ("sudden: 'we've arrived!'", ("এসে পড়েছি", "eshe porechhi"), [("এসে নিচ্ছি", "eshe nichchhi"), ("এসে দিচ্ছি", "eshe dichchhi"), ("এসে ফেলেছি", "eshe phelechhi")]),
                        ("completely: 'I've eaten it all up'", ("খেয়ে ফেলেছি", "kheye phelechhi"), [("খেয়ে নিচ্ছি", "kheye nichchhi"), ("খেয়ে দিচ্ছি", "kheye dichchhi"), ("খেয়ে পড়েছি", "kheye porechhi")])]:
    HNOTE = {"নাও": "নেওয়া adds 'for yourself'", "নিচ্ছি": "নেওয়া adds 'for yourself'", "দাও": "দেওয়া adds 'for someone else'", "দিচ্ছি": "দেওয়া adds 'for someone else'", "গেছি": "যাওয়া adds 'change, completely'", "পড়েছি": "পড়া adds 'suddenly, just now'", "ফেলেছি": "ফেলা adds 'completely, all of it'"}
    opts = [c(*ans)] + [c(*w) for w in wrong]
    notes = [""] + [f"{w[0]} ({w[1]}): {HNOTE[w[0].split()[-1]]}, not {ask.split(':')[0]}." for w in wrong]
    POOL.append(tag("What does the helper add?", PICKN(f"Which one means {ask}?", opts, 0, f"{ans[0]} ({ans[1]}) means {ask.split(': ')[1]}", "Choose the helper phrase.", notes)))
for h, adds, ex, wrongs in [("নেওয়া (neoa)", "for yourself / finishing it off", "খেয়ে নাও", ["for someone else", "suddenly", "a change"]), ("দেওয়া (deoa)", "for someone else", "বলে দাও", ["for yourself", "suddenly", "all of it, done"]),
                            ("যাওয়া (jaoa)", "a change, completely", "ভুলে গেছি", ["for someone else", "for yourself", "starting"]), ("পড়া (poa)", "suddenly, just now", "এসে পড়েছি", ["for someone else", "for yourself", "all of it, done"]),
                            ("ফেলা (phela)", "completely, all of it, done", "খেয়ে ফেলেছি", ["for someone else", "suddenly", "for yourself"])]:
    notes = [""] + [f"{h} does not add '{w}'." for w in wrongs]
    POOL.append(tag("What does the helper add?", PICKN(f"In {ex}, what does the helper {h} add?", [adds] + wrongs, 0, f"{h} adds '{adds}': {ex}.", "Choose what the helper adds.", notes)))

# ---------------------------------------------------------------- 10. Spot the mistake
for i, (idx, d, helper) in enumerate([(2, 0, "para"), (3, 1, "para"), (4, 2, "chaoa"), (2, 6, "chaoa"), (3, 9, "para"), (0, 4, "para"), (4, 3, "para"), (2, 7, "chaoa")]):
    right = helper_sentence(idx, DOES[d], helper)
    main, parts, ph = DOES[d]; tb, tr = te(main); eb, er = e_(main)
    sb, sr, _ = PRON[SUBJ_KEY[idx]]
    helper_i = HELP[helper]["pres"][idx]; wrong_helper = HELP[helper]["pres"][0 if idx != 0 else 2]
    w1 = " ".join([sb] + [p[0] for p in parts] + [tb, wrong_helper["bn"]]) + "।"; w1r = " ".join([sr] + [p[1] for p in parts] + [tr, wrong_helper["ro"]]) + "."
    w2 = " ".join([sb] + [p[0] for p in parts] + [eb, helper_i["bn"]]) + "।"; w2r = " ".join([sr] + [p[1] for p in parts] + [er, helper_i["ro"]]) + "."
    opts = [c(right[0], right[1]), c(w1, w1r), c(w2, w2r)]
    notes = ["", f"{w1} ({w1r}) uses the helper for another person: {wrong_helper['bn']} does not go with {sb}.", f"{w2} ({w2r}) puts the main verb in -এ. With {helper_i['bn']} it must be -তে."]
    POOL.append(tag("Spot the mistake", SPOT(opts, 0, f"{right[0]} ({right[1]}): the main verb is in -তে and the helper agrees with {sb}.", "Only one sentence is correct. Choose it.", notes)))

# ======================================================================================================================
# BASE: the short hand-written set (also used by the exam)
# ======================================================================================================================
def PW(q, options, answer, why, wrong, inst="Read the question and choose the correct answer."):
    return PICK(q, options, answer, why, inst, None, [wrong.get(i, "") if i != answer else "" for i in range(len(options))])
def SW(options, answer, why, wrong, inst="Only one sentence is correct. Choose it."):
    return SPOT(options, answer, why, inst, [wrong.get(i, "") if i != answer else "" for i in range(len(options))])
BASE = [
 PW("What is a helper verb?", ["a second verb that adds an idea like can, want to or have to", "a verb that helps you spell", "a verb that only comes at the start"], 0, "A helper verb comes with a main verb and adds an extra idea: can, want to, have to, for someone, completely.",
    {1: "Helper verbs have nothing to do with spelling.", 2: "A helper verb comes after the main verb, not at the start."}, "Choose the meaning."),
 PW("In আমি বলতে পারি, which verb is the helper?", O(("বলতে","bolte"),("পারি","pari"),("আমি","ami")), 1, "পারি (pari) is the helper: it adds 'can'. বলতে is the main verb.", {0: "বলতে (bolte) is the main verb: it says what the action is.", 2: "আমি (ami) is the pronoun, not a verb."}, "Choose the helper."),
 PW("Which is the most important rule about helper verbs?", ["The main verb never changes; only the helper changes", "The helper never changes; only the main verb changes", "Both verbs change for person"], 0, "The main verb stays the same (বলতে). The helper takes the person ending (পারি, পারো, পারেন).",
    {1: "It is the other way round: the helper changes.", 2: "Only the helper takes the person ending."}, "Choose the rule."),
 PW("Which helper means 'can, be able to'?", O(("পারা","para"),("চাওয়া","chaoa"),("পাওয়া","paoa")), 0, "পারা (para) means 'can' for skills and ability.", {1: "চাওয়া (chaoa) means 'want to'.", 2: "পাওয়া (paoa) is for what you can see or hear."}, "Choose the helper."),
 PW("Which helper do you use for 'Can you hear me?'", O(("পাওয়া","paoa"),("পারা","para"),("চাওয়া","chaoa")), 0, "For the senses use পাওয়া: শুনতে পাচ্ছেন? (shunte pachchhen?).", {1: "পারা is for skills, not for hearing right now.", 2: "চাওয়া means 'want to'."}, "Choose the helper."),
 SW(O(("আমি বাংলা বলতে পারি।","ami bangla bolte pari."),("আমি বাংলা বলে পারি।","ami bangla bole pari."),("আমি বাংলা বলতে চাই পারি।","ami bangla bolte chai pari.")), 0, "পারা takes the main verb in -তে: বলতে পারি.", {1: "বলে is the -এ form. পারা needs -তে.", 2: "Two helpers together make no sense. Use one."}),
 FILL("তুমি বাংলা বলতে ___।", "tumi bangla bolte ___.", O(("পারো","paro"),("পারি","pari"),("পারেন","paren")), 0, "তুমি takes পারো.", "Choose the helper that fits the person.", ["", "পারি (pari) goes with আমি.", "পারেন (paren) goes with আপনি."]),
 FILL("আপনি একটু সাহায্য করতে ___?", "apni ektu shahajyo korte ___?", O(("পারেন","paren"),("পারো","paro"),("পারি","pari")), 0, "আপনি takes পারেন.", "Choose the helper that fits the person.", ["", "পারো (paro) goes with তুমি.", "পারি (pari) goes with আমি."]),
 FILL("মা তোমার সাথে কথা বলতে ___।", "ma tomar shathe kotha bolte ___.", O(("চান","chan"),("চাই","chai"),("চাও","chao")), 0, "মা is respectful, so the helper is চান.", "Choose the helper that fits the person.", ["", "চাই (chai) goes with আমি.", "চাও (chao) goes with তুমি."]),
 PW("How do you say 'I want to go'?", O(("আমি যেতে চাই।","ami jete chai."),("আমি যেতে পারি।","ami jete pari."),("আমি যেতে হবে।","ami jete hobe.")), 0, "'Want to' is চাওয়া: যেতে চাই.", {1: "যেতে পারি means 'I can go'.", 2: "যেতে হবে is 'have to' and needs আমাকে, not আমি."}, "Choose the Bengali sentence."),
 PW("How do you say 'I have to buy a ticket'?", O(("আমাকে টিকিট কিনতে হবে।","amake tikit kinte hobe."),("আমি টিকিট কিনতে হবে।","ami tikit kinte hobe."),("আমি টিকিট কিনতে চাই।","ami tikit kinte chai.")), 0, "With হবে the person takes the -কে form: আমাকে.", {1: "আমি cannot go with হবে. Use আমাকে.", 2: "কিনতে চাই means 'want to buy'."}, "Choose the Bengali sentence."),
 FILL("___ কাল যেতে হবে।", "___ kal jete hobe.", O(("তোমাকে","tomake"),("তুমি","tumi"),("তোমার","tomar")), 0, "'You have to go' needs the -কে form: তোমাকে.", "Choose the person.", ["", "তুমি (tumi) is the subject form. With হবে use -কে.", "তোমার (tomar) means 'your'."]),
 PW("How do you make a helper sentence negative?", ["Put না after the helper: বলতে পারি না", "Put না before the main verb: না বলতে পারি", "Put না between the two verbs: বলতে না পারি"], 0, "Put না after the helper. The main verb does not change.", {1: "না does not go before the main verb.", 2: "না does not go between the two verbs."}, "Choose the rule."),
 SW(O(("আমি যেতে চাই না।","ami jete chai na."),("আমি যেতে না চাই।","ami jete na chai."),("আমি না যেতে চাই।","ami na jete chai.")), 0, "না goes after the helper: চাই না.", {1: "না is between the verbs. It belongs after the helper.", 2: "না is before the main verb. It belongs after the helper."}),
 MEAN("I could not understand.", O(("আমি বুঝতে পারলাম না।","ami bujhte parlam na."),("আমি বুঝতে চাইলাম না।","ami bujhte chailam na."),("আমি বুঝতে পাচ্ছি না।","ami bujhte pachchhi na.")), 0, "'Could not' is the past of পারা, with না after: পারলাম না.", "Choose the Bengali sentence that means the same as the English sentence.", ["", "চাইলাম means 'wanted': 'I did not want to understand'.", "পাচ্ছি না means 'I can't (see or hear) right now'. It is not for understanding."]),
 PW("Which helper in pattern 2 means 'for someone else'?", O(("দেওয়া","deoa"),("নেওয়া","neoa"),("ফেলা","phela")), 0, "দেওয়া adds 'for someone else': করে দিচ্ছি (I'll do it for you).", {1: "নেওয়া adds 'for yourself'.", 2: "ফেলা adds 'completely, all of it'."}, "Choose the helper."),
 PW("What does খেয়ে ফেলেছি mean?", ["I've eaten it all up", "I'll eat it for you", "I'm about to eat"], 0, "ফেলা adds 'completely, done': 'I've eaten it all up'.", {1: "'For you' is দেওয়া.", 2: "That is a different idea. ফেলেছি is finished."}, "Choose the meaning."),
 PW("In খেয়ে নাও, why is the main verb in its -এ form?", ["Pattern 2 helpers (নেওয়া, দেওয়া, যাওয়া, পড়া, ফেলা) take -এ", "Because it is a question", "Because it is the past"], 0, "Pattern 2: main verb + -এ + helper.", {1: "It is a command, not a question.", 2: "It is not about the past."}, "Choose the reason."),
 MEAN("I've forgotten the name.", O(("আমি নাম ভুলে গেছি।","ami nam bhule gechhi."),("আমি নাম ভুলতে গেছি।","ami nam bhulte gechhi."),("আমি নাম ভুলে দিচ্ছি।","ami nam bhule dichchhi.")), 0, "যাওয়া adds 'change': ভুলে গেছি.", "Choose the Bengali sentence that means the same as the English sentence.", ["", "ভুলতে is -তে. The pattern-2 helper যাওয়া needs -এ.", "দিচ্ছি means 'giving for someone'."]),
 PW("Which is correct for 'I can't see anything'?", O(("আমি কিছু দেখতে পাচ্ছি না।","ami kichhu dekhte pachchhi na."),("আমি কিছু দেখতে পারি না।","ami kichhu dekhte pari na."),("আমি কিছু দেখতে চাই না।","ami kichhu dekhte chai na.")), 0, "Seeing uses পাওয়া in the present continuous: পাচ্ছি না.", {1: "পারি না is about ability, not about seeing right now.", 2: "চাই না means 'I don't want to see'."}, "Choose the Bengali sentence."),
 PW("Which helper do you use for 'I love eating fish'?", O(("ভালোবাসা","bhalobasha"),("পাওয়া","paoa"),("দেওয়া","deoa")), 0, "আমি মাছ খেতে ভালোবাসি: ভালোবাসা after the -তে form.", {1: "পাওয়া is for what you can see or hear.", 2: "দেওয়া means 'let' or 'for someone'."}, "Choose the helper."),
 PW("What does আমাকে যেতে দাও mean?", ["Let me go", "Give me a go", "I want to go"], 0, "দেওয়া after -তে means 'let': আমাকে যেতে দাও.", {1: "It is not 'give'. With the -তে form it means 'let'.", 2: "'I want to go' is আমি যেতে চাই."}, "Choose the meaning."),
]
# checks
for q in BASE + POOL:
    assert 0 <= q["answer"] < len(q["options"]), q["q"]
    texts = [o if isinstance(o, str) else o["bn"] for o in q["options"]]
    assert len(set(texts)) == len(texts), ("duplicate options", q["q"], texts)
for q in POOL:
    assert q.get("tag") and len(q["wrong"]) == len(q["options"]), q["q"]
