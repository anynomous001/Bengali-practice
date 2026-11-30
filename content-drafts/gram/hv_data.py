"""Forms and sentence frames for the helper verbs lesson (শেখার সঙ্গী ক্রিয়া: পারা, পাওয়া, চাওয়া, হওয়া ...), shared by the lesson and its question bank.

The helper changes for person and tense; the main verb does not. Five person columns, like the rest of the grammar: আমি, তুই, তুমি, আপনি / তিনি, সে."""
from lib import *

def row(*pairs): return [c(b, r) for b, r in pairs]

# helper -> tense -> 5 forms (আমি, তুই, তুমি, আপনি / তিনি, সে)
HELP = {
 "para": dict(bn="পারা", ro="para", en="can, be able to",
   pres=row(("পারি", "pari"), ("পারিস", "paris"), ("পারো", "paro"), ("পারেন", "paren"), ("পারে", "pare")),
   cont=row(("পারছি", "parchhi"), ("পারছিস", "parchhis"), ("পারছ", "parchho"), ("পারছেন", "parchhen"), ("পারছে", "parchhe")),
   fut=row(("পারব", "parbo"), ("পারবি", "parbi"), ("পারবে", "parbe"), ("পারবেন", "parben"), ("পারবে", "parbe")),
   past=row(("পারলাম", "parlam"), ("পারলি", "parli"), ("পারলে", "parle"), ("পারলেন", "parlen"), ("পারল", "parlo"))),
 "paoa": dict(bn="পাওয়া", ro="paoa", en="can (see, hear), get",
   pres=row(("পাই", "pai"), ("পাস", "pas"), ("পাও", "pao"), ("পান", "pan"), ("পায়", "pay")),
   cont=row(("পাচ্ছি", "pachchhi"), ("পাচ্ছিস", "pachchhis"), ("পাচ্ছ", "pachchho"), ("পাচ্ছেন", "pachchhen"), ("পাচ্ছে", "pachchhe")),
   fut=row(("পাব", "pabo"), ("পাবি", "pabi"), ("পাবে", "pabe"), ("পাবেন", "paben"), ("পাবে", "pabe")),
   past=row(("পেলাম", "pelam"), ("পেলি", "peli"), ("পেলে", "pele"), ("পেলেন", "pelen"), ("পেল", "pelo"))),
 "chaoa": dict(bn="চাওয়া", ro="chaoa", en="want",
   pres=row(("চাই", "chai"), ("চাস", "chas"), ("চাও", "chao"), ("চান", "chan"), ("চায়", "chay")),
   cont=row(("চাইছি", "chaichhi"), ("চাইছিস", "chaichhis"), ("চাইছ", "chaichho"), ("চাইছেন", "chaichhen"), ("চাইছে", "chaichhe")),
   fut=row(("চাইব", "chaibo"), ("চাইবি", "chaibi"), ("চাইবে", "chaibe"), ("চাইবেন", "chaiben"), ("চাইবে", "chaibe"))),
}
# the main verb, in its two forms: -তে (to do) and -এ (having done)
MAIN = {  # key: (bn, ro, English, te form, e form)
 "bola": ("বলা", "bola", "say, speak", ("বলতে", "bolte"), ("বলে", "bole")), "kora": ("করা", "kora", "do", ("করতে", "korte"), ("করে", "kore")),
 "khaoya": ("খাওয়া", "khaoya", "eat", ("খেতে", "khete"), ("খেয়ে", "kheye")), "jaoya": ("যাওয়া", "jaoya", "go", ("যেতে", "jete"), ("গিয়ে", "giye")),
 "dekha": ("দেখা", "dekha", "see, watch", ("দেখতে", "dekhte"), ("দেখে", "dekhe")), "shona": ("শোনা", "shona", "hear, listen", ("শুনতে", "shunte"), ("শুনে", "shune")),
 "asha": ("আসা", "asha", "come", ("আসতে", "aste"), ("এসে", "eshe")), "lekha": ("লেখা", "lekha", "write", ("লিখতে", "likhte"), ("লিখে", "likhe")),
 "pora": ("পড়া", "pora", "read", ("পড়তে", "porte"), ("পড়ে", "pore")), "bujha": ("বোঝা", "bojha", "understand", ("বুঝতে", "bujhte"), ("বুঝে", "bujhe")),
 "kena": ("কেনা", "kena", "buy", ("কিনতে", "kinte"), ("কিনে", "kine")), "ghora": ("ঘোরা", "ghora", "look around, roam", ("ঘুরতে", "ghurte"), ("ঘুরে", "ghure")),
 "chalano": ("চালানো", "chalano", "drive", ("চালাতে", "chalate"), ("চালিয়ে", "chaliye")), "bhola": ("ভোলা", "bhola", "forget", ("ভুলতে", "bhulte"), ("ভুলে", "bhule")),
 "neoya": ("নেওয়া", "neoya", "take", ("নিতে", "nite"), ("নিয়ে", "niye")), "deoya": ("দেওয়া", "deoya", "give", ("দিতে", "dite"), ("দিয়ে", "diye")),
}
# a thing to do: (main verb key, Bengali object parts, English phrase after "can / want to / have to")
DOES = [
 ("bola", [BANGLA], "speak Bengali"), ("khaoya", [BHAT], "eat rice"), ("pora", [BOI], "read a book"), ("lekha", [CHITHI], "write a letter"),
 ("dekha", [("ছবি", "chhobi")], "watch a film"), ("shona", [GAN], "listen to a song"), ("jaoya", [BAJARE], "go to the market"), ("asha", [("এখানে", "ekhane")], "come here"),
 ("kena", [("বই", "boi")], "buy a book"), ("chalano", [("গাড়ি", "gari")], "drive a car"), ("ghora", [("আগরতলা", "agartala")], "look around Agartala"), ("kora", [("কাজ", "kaj")], "do the work"),
]
EN_SUBJ = {0: ("I", "can", "want to", "have to"), 1: ("you", "can", "want to", "have to"), 2: ("you", "can", "want to", "have to"), 3: ("you", "can", "want to", "have to"), 4: ("he / she", "can", "want(s) to", "has to")}
SUBJ_KEY = {0: "ami", 1: "tui", 2: "tumi", 3: "apni", 4: "se"}
KE = {0: ("আমাকে", "amake"), 1: ("তোকে", "toke"), 2: ("তোমাকে", "tomake"), 3: ("আপনাকে", "apnake"), 4: ("তাকে", "take")}

def te(main): return MAIN[main][3]
def e_(main): return MAIN[main][4]

def helper_sentence(idx, does, helper, tense="pres", neg=False, q=False):
    """(bn, ro, en) for e.g. আমি ভাত খেতে পারি। Persons 0-4; `helper` is para or chaoa (the subject is nominative)."""
    main, parts, ph = does
    sk = SUBJ_KEY[idx]
    sb, sr, _ = PRON[sk]
    form = HELP[helper][tense][idx]
    tb, tr = te(main)
    bn = " ".join([sb] + [p[0] for p in parts] + [tb, form["bn"]] + (["না"] if neg else [])) + ("?" if q else "।")
    ro = " ".join([sr] + [p[1] for p in parts] + [tr, form["ro"]] + (["na"] if neg else [])) + ("?" if q else ".")
    subj_en, can, want, have = EN_SUBJ[idx]
    verb = ph
    if helper == "para":
        if tense == "fut": core = f"{subj_en} will {'not ' if neg else ''}be able to {verb}"
        elif tense == "cont": core = f"{subj_en} {'am not' if idx == 0 else 'is not' if idx == 4 else 'are not'} able to {verb}" if neg else f"{subj_en} {'am' if idx == 0 else 'is' if idx == 4 else 'are'} able to {verb}"
        else: core = f"{subj_en} {'cannot' if neg else 'can'} {verb}"
    else:
        core = f"{subj_en} {'do not' if idx != 4 else 'does not'} want to {verb}" if neg else f"{subj_en} {want} {verb}"
    en = core[0].upper() + core[1:] + ("?" if q else ".")
    if q:
        en = {"para": f"Can {subj_en} {verb}?", "chaoa": f"Do{'es' if idx == 4 else ''} {subj_en} want to {verb}?"}[helper]
    return bn, ro, en
