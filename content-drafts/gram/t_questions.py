"""Making questions: yes/no questions with কি, every question word, word order, questions in every tense with demo answers, respect levels, ready-made questions.
Sentences come from the verb engine (SENT) wherever the verb is in it, so endings always agree with the person and the tense.
Hand-written sentences (verbs not in the engine, fixed phrases) are marked 'manual'. Every Bengali sentence here needs the teacher's review: see content-drafts/review-making-questions.md.
"""
from lib import *
import random

S = SENT

# ---------- words ----------
KI = ("কি", "ki")            # the yes/no word (short)
KII = ("কী", "kī")           # 'what' (long). The rest of the app writes both as "ki"; here they are told apart.
KOTHAY = ("কোথায়", "kothay"); KOKHON = ("কখন", "kokhon"); KOTAY = ("ক'টায়", "kotay"); KEMON = ("কেমন", "kemon"); KENO = ("কেন", "keno")
KON = ("কোন", "kon"); KOTO = ("কত", "koto"); KOBE = ("কবে", "kobe"); KIBHABE = ("কীভাবে", "kībhabe"); KAR = ("কার", "kar"); KAKE = ("কাকে", "kake")
KE = ("কে", "ke", 4)         # 'who' as the subject: the verb takes the he/she form
RANNA = ("রান্না", "ranna"); CHHOTOBELAY = ("ছোটবেলায়", "chhotobelay"); AGEI = ("আগেই", "agei"); TARAGE = ("তার আগে", "tar age")
SONDHYAY = ("সন্ধ্যায়", "shondhyay"); DUDHCHA = ("দুধ চা", "dudh cha"); GRAME = ("গ্রামে", "grame"); DIDIRBARI = ("দিদির বাড়ি", "didir bari")
KALSHONDHYAR = ("কাল সন্ধ্যার মধ্যে", "kal shondhyar moddhe")

def Q(subject, parts, verb, tense, en, neg=False): return S(subject, parts, verb, tense, en, neg=neg, q=True)
def A(subject, parts, verb, tense, en, neg=False): return S(subject, parts, verb, tense, en, neg=neg)
def M(bn, ro, en): return check_item((bn, ro, en))   # manual sentence

# ---------- the demo question-and-answer rows, by tense: (question word key, question, demo answer) ----------
ROWS = {}
YN = {}   # tense -> [(question, yes answer, no answer)]

ROWS["pres"] = [
    ("kii", Q("tumi", [ROJ, SHOKALE, KII], "khaoya", "pres", "What do you eat every morning?"), A("ami", [ROJ, SHOKALE, RUTI], "khaoya", "pres", "I eat roti every morning.")),
    ("kothay", Q("apni", [KOTHAY], "thaka", "pres", "Where do you live?"), A("ami", [KOLKATAY], "thaka", "pres", "I live in Kolkata.")),
    ("kokhon", Q("apni", [KOKHON, BAJARE], "jaoya", "pres", "When do you go to the market?"), A("ami", [BIKELE, BAJARE], "jaoya", "pres", "I go to the market in the evening.")),
    ("kotay", M("আপনি ক'টায় ওঠেন?", "apni kotay othen?", "What time do you get up?"), M("আমি সাতটায় উঠি।", "ami shattay uthi.", "I get up at seven.")),
    ("keno", Q("tumi", [KENO, CHA], "khaoya", "pres", "Why don't you drink tea?", neg=True), M("কারণ আমি কফি ভালোবাসি।", "karon ami kophi bhalobashi.", "Because I love coffee.")),
    ("ke", Q(KE, [RANNA], "kora", "pres", "Who cooks?"), A(MA, [RANNA], "kora", "pres", "Mother cooks.")),
    ("kon", Q("apni", [KON, CHA], "khaoya", "pres", "Which tea do you drink?"), A("ami", [DUDHCHA], "khaoya", "pres", "I drink milk tea.")),
    ("koto", M("এটার দাম কত?", "etar dam koto?", "How much is this?"), M("এটার দাম পঞ্চাশ টাকা।", "etar dam ponchash taka.", "It costs fifty rupees.")),
    ("kemon", M("আপনি কেমন আছেন?", "apni kemon achhen?", "How are you?"), M("আমি ভালো আছি।", "ami bhalo achhi.", "I am well.")),
]
YN["pres"] = [
    (Q("apni", [KI, CHA], "khaoya", "pres", "Do you drink tea?"), M("হ্যাঁ, খাই।", "hyan, khai.", "Yes, I do."), M("না, খাই না।", "na, khai na.", "No, I don't.")),
    (Q("tumi", [KI, BANGLA], "bola", "pres", "Do you speak Bengali?"), M("হ্যাঁ, বলি।", "hyan, boli.", "Yes, I do."), M("না, বলি না।", "na, boli na.", "No, I don't.")),
    (Q("tumi", [KI, ROJ, SKULE], "jaoya", "pres", "Do you go to school every day?"), M("হ্যাঁ, যাই।", "hyan, jai.", "Yes, I do."), M("না, যাই না।", "na, jai na.", "No, I don't.")),
]

ROWS["cont"] = [
    ("kii", Q("tumi", [EKHON, KII], "kora", "cont", "What are you doing now?"), A("ami", [RANNA], "kora", "cont", "I am cooking.")),
    ("kothay", Q("apni", [KOTHAY], "jaoya", "cont", "Where are you going?"), A("ami", [BAJARE], "jaoya", "cont", "I am going to the market.")),
    ("ke", Q(KE, [RANNA], "kora", "cont", "Who is cooking?"), A(MA, [RANNA], "kora", "cont", "Mother is cooking.")),
    ("keno", M("আপনি কেন বাংলা শিখছেন?", "apni keno bangla shikhchhen?", "Why are you learning Bengali?"), M("কারণ আমি আমার শ্বশুরের সঙ্গে বাংলায় কথা বলতে চাই।", "karon ami amar shoshurer shonge banglay kotha bolte chai.", "Because I want to talk to my father-in-law in Bengali.")),
    ("kon", Q("tumi", [KON, BOI], "pora", "cont", "Which book are you reading?"), A("ami", [("এই বইটা", "ei boita")], "pora", "cont", "I am reading this book.")),
    ("kar", Q("tumi", [("কার সঙ্গে", "kar shonge"), ("কথা", "kotha")], "bola", "cont", "Who are you talking with?"), A("ami", [("দাদুর সঙ্গে", "dadur shonge"), ("কথা", "kotha")], "bola", "cont", "I am talking with Dadu.")),
    ("kemon", M("খাবারটা কেমন লাগছে?", "khabarta kemon lagchhe?", "How does the food taste?"), M("খুব ভালো লাগছে।", "khub bhalo lagchhe.", "It tastes very good.")),
]
YN["cont"] = [
    (M("তুমি কি বাংলা শিখছ?", "tumi ki bangla shikhchho?", "Are you learning Bengali?"), M("হ্যাঁ, শিখছি।", "hyan, shikhchhi.", "Yes, I am."), M("না, শিখছি না।", "na, shikhchhi na.", "No, I am not.")),
    (Q("apni", [KI], "khaoya", "cont", "Are you eating?"), M("হ্যাঁ, খাচ্ছি।", "hyan, khachchhi.", "Yes, I am."), M("না, খাচ্ছি না।", "na, khachchhi na.", "No, I am not.")),
    (Q("apni", [KI, EKHON, BOI], "pora", "cont", "Are you reading a book now?"), M("হ্যাঁ, পড়ছি।", "hyan, porchhi.", "Yes, I am."), M("না, পড়ছি না।", "na, porchhi na.", "No, I am not.")),
]

ROWS["perf"] = [
    ("kii", Q("apni", [AJ, KII], "khaoya", "perf", "What have you eaten today?"), A("ami", [("ভাত আর মাছ", "bhat ar mach")], "khaoya", "perf", "I have eaten rice and fish.")),
    ("kothay", Q("tara", [KOTHAY], "jaoya", "perf", "Where have they gone?"), A("tara", [BAJARE], "jaoya", "perf", "They have gone to the market.")),
    ("kokhon", Q("apni", [KOKHON], "asha", "perf", "When did you get here?"), A("ami", [SHOKALE], "asha", "perf", "I got here in the morning.")),
    ("ke", Q(KE, [], "asha", "perf", "Who has come?"), A(DADU, [], "asha", "perf", "Dadu has come.")),
    ("keno", Q("tumi", [KENO], "asha", "perf", "Why haven't you come?", neg=True), M("কারণ আমার শরীর ভালো নেই।", "karon amar shorir bhalo nei.", "Because I am not well.")),
    ("koto", M("আপনি কতগুলো আম কিনেছেন?", "apni kotogulo am kinechhen?", "How many mangoes have you bought?"), M("আমি পাঁচটা আম কিনেছি।", "ami panchta am kinechhi.", "I have bought five mangoes.")),
    ("kon", Q("tumi", [KON, GAN], "shona", "perf", "Which song have you heard?"), A("ami", [("এই গানটা", "ei ganta")], "shona", "perf", "I have heard this song.")),
]
YN["perf"] = [
    (Q("apni", [KI], "khaoya", "perf", "Have you eaten?"), M("হ্যাঁ, খেয়েছি।", "hyan, kheyechhi.", "Yes, I have."), M("না, এখনও খাইনি।", "na, ekhono khaini.", "No, not yet.")),
    (Q("tumi", [KI, CHITHI], "lekha", "perf", "Have you written the letter?"), M("হ্যাঁ, লিখেছি।", "hyan, likhechhi.", "Yes, I have."), M("না, এখনও লিখিনি।", "na, ekhono likhini.", "No, not yet.")),
    (Q("tumi", [KI, KHOBOR], "shona", "perf", "Have you heard the news?"), M("হ্যাঁ, শুনেছি।", "hyan, shunechhi.", "Yes, I have."), M("না, শুনিনি।", "na, shunini.", "No, I haven't.")),
]

ROWS["past"] = [
    ("kii", Q("apni", [GOTOKAL, KII], "kora", "past", "What did you do yesterday?"), A("ami", [GOTOKAL, BAJARE], "jaoya", "past", "Yesterday I went to the market.")),
    ("kothay", Q("tumi", [GOTOKAL, KOTHAY], "jaoya", "past", "Where did you go yesterday?"), A("ami", [DIDIRBARI], "jaoya", "past", "I went to my sister's house.")),
    ("kokhon", M("আপনি কখন বাড়ি ফিরেছিলেন?", "apni kokhon bari phirechhilen?", "When did you get back home?"), M("আমি রাত আটটায় ফিরেছিলাম।", "ami rat attay phirechhilam.", "I got back at eight at night.")),
    ("keno", Q("tumi", [GOTOKAL, KENO, OFISE], "jaoya", "past", "Why didn't you go to the office yesterday?", neg=True), M("কারণ আমার জ্বর হয়েছিল।", "karon amar jor hoyechhilo.", "Because I had a fever.")),
    ("ke", Q(KE, [GOTOKAL], "asha", "past", "Who came yesterday?"), A(MAMA, [GOTOKAL], "asha", "past", "Uncle came yesterday.")),
    ("kemon", M("আপনার ভ্রমণ কেমন ছিল?", "apnar bhromon kemon chhilo?", "How was your trip?"), M("খুব ভালো ছিল।", "khub bhalo chhilo.", "It was very good.")),
    ("koto", M("বইটা কত টাকায় কিনেছিলে?", "boita koto takay kinechhile?", "For how much did you buy the book?"), M("দুশো টাকায় কিনেছিলাম।", "dusho takay kinechhilam.", "I bought it for two hundred rupees.")),
    ("kon", Q("tumi", [KON, GAN], "shona", "past", "Which song did you hear?"), A("ami", [("এই গানটা", "ei ganta")], "shona", "past", "I heard this song.")),
]
YN["past"] = [
    (Q("apni", [KI, GOTOKAL, OFISE], "jaoya", "past", "Did you go to the office yesterday?"), M("হ্যাঁ, গিয়েছিলাম।", "hyan, giyechhilam.", "Yes, I did."), M("না, যাইনি।", "na, jaini.", "No, I didn't.")),
    (M("তুমি কি রসগোল্লা খেয়েছিলে?", "tumi ki roshogolla kheyechhile?", "Did you eat rasgulla?"), M("হ্যাঁ, খেয়েছিলাম।", "hyan, kheyechhilam.", "Yes, I did."), M("না, খাইনি।", "na, khaini.", "No, I didn't.")),
    (Q("apni", [KI, GOTOKAL], "asha", "past", "Did you come yesterday?"), M("হ্যাঁ, এসেছিলাম।", "hyan, eshechhilam.", "Yes, I did."), M("না, আসিনি।", "na, ashini.", "No, I didn't.")),
]

ROWS["pastcont"] = [
    ("kii", Q("tumi", [TOKHON, KII], "kora", "pastcont", "What were you doing then?"), A("ami", [TOKHON, ("টিভি", "tibhi")], "dekha", "pastcont", "I was watching TV then.")),
    ("kothay", Q("apni", [TOKHON, KOTHAY], "jaoya", "pastcont", "Where were you going then?"), A("ami", [HASPATALE], "jaoya", "pastcont", "I was going to the hospital.")),
    ("ke", Q(KE, [TOKHON, RANNA], "kora", "pastcont", "Who was cooking then?"), A(DIDI, [TOKHON, RANNA], "kora", "pastcont", "Didi was cooking then.")),
    ("keno", M("তুমি তখন কেন কাঁদছিলে?", "tumi tokhon keno kandchhile?", "Why were you crying then?"), M("কারণ আমি খুব ভয় পেয়েছিলাম।", "karon ami khub bhoy peyechhilam.", "Because I was very scared.")),
    ("kon", Q("apni", [TOKHON, KON, BOI], "pora", "pastcont", "Which book were you reading then?"), A("ami", [TOKHON, ("গল্পের বইটা", "golper boita")], "pora", "pastcont", "I was reading the storybook then.")),
]
YN["pastcont"] = [
    (Q("tumi", [KI, TOKHON, BOI], "pora", "pastcont", "Were you reading a book then?"), M("হ্যাঁ, পড়ছিলাম।", "hyan, porchhilam.", "Yes, I was."), M("না, পড়ছিলাম না।", "na, porchhilam na.", "No, I wasn't.")),
    (Q("apni", [KI, TOKHON], "ghumano", "pastcont", "Were you sleeping then?"), M("হ্যাঁ, ঘুমাচ্ছিলাম।", "hyan, ghumachchhilam.", "Yes, I was."), M("না, ঘুমাচ্ছিলাম না।", "na, ghumachchhilam na.", "No, I wasn't.")),
]

ROWS["pastperf"] = [
    ("kii", Q("apni", [TARAGE, KII], "khaoya", "pastperf", "What had you eaten before that?"), A("ami", [TARAGE, RUTI], "khaoya", "pastperf", "I had eaten roti before that.")),
    ("kothay", Q("tumi", [TARAGE, KOTHAY], "jaoya", "pastperf", "Where had you gone before that?"), A("ami", [AGEI, BAJARE], "jaoya", "pastperf", "I had already gone to the market.")),
    ("ke", M("আমি আসার আগে কে এসেছিল?", "ami ashar age ke eshechhilo?", "Who had come before I came?"), A(MAMA, [AGEI], "asha", "pastperf", "Uncle had already come.")),
]
YN["pastperf"] = [
    (Q("tumi", [KI, AGEI, BHAT], "khaoya", "pastperf", "Had you already eaten rice?"), M("হ্যাঁ, আগেই খেয়েছিলাম।", "hyan, agei kheyechhilam.", "Yes, I had already eaten."), M("না, আগে খাইনি।", "na, age khaini.", "No, I hadn't eaten before.")),
    (Q("apni", [KI, AGE, KOLKATAY], "jaoya", "pastperf", "Had you been to Kolkata before?"), M("হ্যাঁ, আগে গিয়েছিলাম।", "hyan, age giyechhilam.", "Yes, I had been before."), M("না, আগে যাইনি।", "na, age jaini.", "No, I had not been before.")),
]

ROWS["habit"] = [
    ("kii", Q("tumi", [CHHOTOBELAY, KII], "khela", "habit", "What did you use to play as a child?"), A("ami", [CHHOTOBELAY, ("ক্রিকেট", "kriket")], "khela", "habit", "I used to play cricket as a child.")),
    ("kothay", Q("tumi", [CHHOTOBELAY, KOTHAY], "thaka", "habit", "Where did you use to live as a child?"), A("ami", [CHHOTOBELAY, GRAME], "thaka", "habit", "I used to live in a village as a child.")),
    ("kokhon", Q("apni", [ROJ, KOKHON], "ghumano", "habit", "What time did you use to sleep every day?"), A("ami", [ROJ, ("রাত দশটায়", "rat doshtay")], "ghumano", "habit", "I used to sleep at ten every night.")),
    ("ke", Q(KE, [ROJ, RANNA], "kora", "habit", "Who used to cook every day?"), A(THAKUMA, [ROJ, RANNA], "kora", "habit", "Grandmother used to cook every day.")),
    ("keno", M("তুমি কেন রোজ দেরি করতে?", "tumi keno roj deri korte?", "Why did you use to be late every day?"), M("কারণ বাস দেরিতে আসত।", "karon bas derite ashto.", "Because the bus used to come late.")),
]
YN["habit"] = [
    (M("তুমি কি ছোটবেলায় মাঠে খেলতে?", "tumi ki chhotobelay mathe khelte?", "Did you use to play in the field as a child?"), M("হ্যাঁ, খেলতাম।", "hyan, kheltam.", "Yes, I did."), M("না, খেলতাম না।", "na, kheltam na.", "No, I didn't.")),
    (Q("apni", [KI, AGE, ROJ, CHA], "khaoya", "habit", "Did you use to drink tea every day?"), M("হ্যাঁ, খেতাম।", "hyan, khetam.", "Yes, I did."), M("না, খেতাম না।", "na, khetam na.", "No, I didn't.")),
]

ROWS["fut"] = [
    ("kii", Q("tumi", [KAL, KII], "kora", "fut", "What will you do tomorrow?"), A("ami", [KAL, BAJARE], "jaoya", "fut", "I will go to the market tomorrow.")),
    ("kothay", Q("apni", [KOTHAY], "jaoya", "fut", "Where will you go?"), A("ami", [DIDIRBARI], "jaoya", "fut", "I will go to my sister's house.")),
    ("kokhon", Q("apni", [KOKHON], "asha", "fut", "When will you come?"), A("ami", [SONDHYAY], "asha", "fut", "I will come in the evening.")),
    ("kotay", M("ট্রেন ক'টায় ছাড়বে?", "tren kotay chharbe?", "What time will the train leave?"), M("ট্রেন সাতটায় ছাড়বে।", "tren shattay chharbe.", "The train will leave at seven.")),
    ("ke", Q(KE, [KAL], "asha", "fut", "Who will come tomorrow?"), A(DADU, [KAL], "asha", "fut", "Dadu will come tomorrow.")),
    ("keno", Q("tumi", [KENO], "jaoya", "fut", "Why won't you go?", neg=True), M("কারণ আমার কাজ আছে।", "karon amar kaj achhe.", "Because I have work.")),
    ("kon", M("তুমি কোন বাসে যাবে?", "tumi kon base jabe?", "Which bus will you go by?"), M("আমি এই বাসে যাব।", "ami ei base jabo.", "I will go by this bus.")),
    ("koto", M("খরচ কত হবে?", "khoroch koto hobe?", "How much will it cost?"), M("পাঁচশো টাকা লাগবে।", "panchsho taka lagbe.", "It will cost five hundred rupees.")),
]
YN["fut"] = [
    (Q("tumi", [KI, KAL], "asha", "fut", "Will you come tomorrow?"), M("হ্যাঁ, আসব।", "hyan, ashbo.", "Yes, I will."), M("না, আসব না।", "na, ashbo na.", "No, I won't.")),
    (Q("apni", [KI, CHA], "khaoya", "fut", "Will you have tea?"), M("হ্যাঁ, খাব।", "hyan, khabo.", "Yes, I will."), M("না, খাব না।", "na, khabo na.", "No, I won't.")),
    (Q("tumi", [KI, KAL, SKULE], "jaoya", "fut", "Will you go to school tomorrow?"), M("হ্যাঁ, যাব।", "hyan, jabo.", "Yes, I will."), M("না, যাব না।", "na, jabo na.", "No, I won't.")),
]

ROWS["futcont"] = [
    ("kii", Q("tumi", [KAL, SHOKALE, KII], "kora", "futcont", "What will you be doing tomorrow morning?"), A("ami", [KAL, SHOKALE], "ghumano", "futcont", "I will be sleeping tomorrow morning.")),
    ("koto", M("তুমি কতক্ষণ পড়তে থাকবে?", "tumi kotokkhon porte thakbe?", "How long will you keep reading?"), A("ami", [("দুই ঘণ্টা", "dui ghonta")], "pora", "futcont", "I will keep reading for two hours.")),
]
YN["futcont"] = [
    (Q("tumi", [KI, KAL, BOI], "pora", "futcont", "Will you be reading tomorrow?"), M("হ্যাঁ, পড়তে থাকব।", "hyan, porte thakbo.", "Yes, I will."), M("না, পড়তে থাকব না।", "na, porte thakbo na.", "No, I won't.")),
]

ROWS["futperf"] = [
    ("kii", Q("tumi", [KALSHONDHYAR, KII], "kora", "futperf", "What will you have done by tomorrow evening?"), A("ami", [KALSHONDHYAR, ("সব কাজ", "shob kaj")], "kora", "futperf", "I will have done all the work by tomorrow evening.")),
]
YN["futperf"] = [
    (Q("tumi", [KI, KALSHONDHYAR, ("বইটা", "boita")], "pora", "futperf", "Will you have read the book by tomorrow evening?"), M("হ্যাঁ, পড়ে থাকব।", "hyan, pore thakbo.", "Yes, I will have."), M("না, পড়ে থাকব না।", "na, pore thakbo na.", "No, I won't have.")),
]

QW_DESC = {"kii": "what (a thing)", "kothay": "where (a place)", "kokhon": "when (a time)", "kotay": "at what clock time", "kemon": "how (what it is like)", "ke": "who (a person)",
           "keno": "why (a reason)", "koto": "how much or how many", "kon": "which (a choice)", "kar": "whose, or with whom"}
QW_CELL = {"kii": KII, "kothay": KOTHAY, "kokhon": KOKHON, "kotay": KOTAY, "kemon": KEMON, "ke": ("কে", "ke"), "keno": KENO, "koto": KOTO, "kon": KON, "kar": KAR}
ANS_ABOUT = {"kii": "a thing", "kothay": "a place", "kokhon": "a time", "kotay": "a clock time", "kemon": "how something is", "ke": "a person", "keno": "a reason", "koto": "an amount or a number", "kon": "a choice", "kar": "a person you do it with"}
TENSE_ORDER = ["pres", "cont", "perf", "past", "pastcont", "pastperf", "habit", "fut", "futcont", "futperf"]

def cell(t): return c(t[0], t[1], t[2])
def qa_table(tense, title):
    return TABLE(["Question", "Demo answer"], [[cell(q), cell(a)] for _, q, a in ROWS[tense]], title)
def yn_table(tense, title):
    return TABLE(["Question", "Yes", "No"], [[cell(q), cell(y), cell(n)] for q, y, n in YN[tense]], title)

# ---------- exercises, built from the same rows ----------
def tg(t, ex): ex["tag"] = t; return ex
def with_en(ex, en):
    if ex.get("sentence"): ex["sentence"]["en"] = en
    return ex
rng = random.Random(7)

ALL_ROWS = [(t, qw, q, a) for t in TENSE_ORDER for qw, q, a in ROWS[t]]

# 1. Statement -> yes/no question
STATEMENTS = [  # (statement subject, parts, verb, tense, English statement, English question)
    ("apni", [CHA], "khaoya", "pres", "You drink tea.", "Do you drink tea?"),
    ("tumi", [BANGLA], "bola", "pres", "You speak Bengali.", "Do you speak Bengali?"),
    ("tumi", [EKHON, BOI], "pora", "cont", "You are reading a book now.", "Are you reading a book now?"),
    ("apni", [EKHON], "khaoya", "cont", "You are eating now.", "Are you eating now?"),
    ("apni", [BHAT], "khaoya", "perf", "You have eaten rice.", "Have you eaten rice?"),
    ("tumi", [CHITHI], "lekha", "perf", "You have written the letter.", "Have you written the letter?"),
    ("apni", [GOTOKAL, OFISE], "jaoya", "past", "You went to the office yesterday.", "Did you go to the office yesterday?"),
    ("tumi", [TOKHON, BOI], "pora", "pastcont", "You were reading a book then.", "Were you reading a book then?"),
    ("tumi", [AGEI, BHAT], "khaoya", "pastperf", "You had already eaten rice.", "Had you already eaten rice?"),
    ("apni", [ROJ, CHA], "khaoya", "habit", "You used to drink tea every day.", "Did you use to drink tea every day?"),
    ("tumi", [KAL], "asha", "fut", "You will come tomorrow.", "Will you come tomorrow?"),
    ("apni", [CHA], "khaoya", "pres", "You do not drink tea.", "Don't you drink tea?", True),
    ("tumi", [EKHON, BHAT], "khaoya", "cont", "You are not eating rice now.", "Aren't you eating rice now?", True),
    ("tumi", [KAL], "jaoya", "fut", "You will not go tomorrow.", "Won't you go tomorrow?", True),
]
TURNS = []
for st in STATEMENTS:
    neg = len(st) > 6 and st[6]
    subj_, parts, verb, tense, en_s, en_q = st[:6]
    sb, sr, _ = S(subj_, parts, verb, tense, en_s, neg=neg)
    pr = subj(subj_)
    right = S(subj_, [KI] + parts, verb, tense, en_q, neg=neg, q=True)
    w1 = S(subj_, [KII] + parts, verb, tense, "x", neg=neg, q=True)
    w2_bn = "কি " + sb[:-1] + "?"; w2_ro = "ki " + sr[:-1] + "?"
    opts_ = [c(right[0], right[1]), c(w1[0], w1[1]), c(w2_bn, w2_ro)]
    notes = ["", f"{w1[0]} ({w1[1]}) uses কী (kī), the word for 'what'. For a yes/no question the word is the short কি (ki).",
             f"{w2_bn} ({w2_ro}) puts কি at the very start. Put it after the subject: {right[0]}"]
    ex = TURN(sb, sr, opts_, 0, f"{right[0]} ({right[1]}) means '{en_q}' Add কি (ki) after the subject; the verb and the word order stay as they were.", "Turn the statement into a yes/no question.")
    ex["wrong"] = notes
    TURNS.append(tg("Statement → question", with_en(ex, en_s)))

# 2. ki or kī?
KIKII = [  # (bn parts around the blank, ro parts, answer 'ki'|'kii', English meaning)
    ("আপনি ___ খাচ্ছেন?", "apni ___ khachchhen?", "ki", "Are you eating?"),
    ("আপনি ___ খাচ্ছেন?", "apni ___ khachchhen?", "kii", "What are you eating?"),
    ("তুমি ___ করছ?", "tumi ___ korchho?", "kii", "What are you doing?"),
    ("তুমি ___ বাংলা শিখছ?", "tumi ___ bangla shikhchho?", "ki", "Are you learning Bengali?"),
    ("আপনার নাম ___?", "apnar nam ___?", "kii", "What is your name?"),
    ("আপনি ___ চা খান?", "apni ___ cha khan?", "ki", "Do you drink tea?"),
    ("এটা ___?", "eta ___?", "kii", "What is this?"),
    ("তুমি ___ খেয়েছ?", "tumi ___ kheyechho?", "kii", "What have you eaten?"),
    ("আপনি ___ খেয়েছেন?", "apni ___ kheyechhen?", "ki", "Have you eaten?"),
    ("তুমি কাল ___ আসবে?", "tumi kal ___ ashbe?", "ki", "Will you come tomorrow?"),
    ("তুমি কাল ___ করবে?", "tumi kal ___ korbe?", "kii", "What will you do tomorrow?"),
    ("আপনি গতকাল ___ বলেছিলেন?", "apni gotokal ___ bolechhilen?", "kii", "What did you say yesterday?"),
    ("তুমি ___ ভাত খাও না?", "tumi ___ bhat khao na?", "ki", "Don't you eat rice?"),
    ("তুমি রোজ সকালে ___ খাও?", "tumi roj shokale ___ khao?", "kii", "What do you eat every morning?"),
]
KIKIIS = []
for bn, ro, ans, en in KIKII:
    opts_ = [c(*KI), c(*KII)] if ans == "ki" else [c(*KII), c(*KI)]
    full_b = bn.replace("___", KI[0] if ans == "ki" else KII[0]); full_r = ro.replace("___", KI[1] if ans == "ki" else KII[1])
    if ans == "ki":
        why = f"{full_b} ({full_r}) means '{en}' The short কি (ki) only turns a statement into a yes/no question. It has no meaning of its own."
        wrong = ["", "কী (kī) means 'what'. This question has no 'what' in it: the answer is yes or no."]
    else:
        why = f"{full_b} ({full_r}) means '{en}' The long কী (kī) means 'what' and stands where the answer would be."
        wrong = ["", "কি (ki) is the yes/no word. This question asks 'what', so it needs the long কী (kī)."]
    ex = FILL(bn, ro, opts_, 0, why, "Meaning: " + en.rstrip("?") + "? Choose কি (yes/no) or কী (what).", wrong, en)
    KIKIIS.append(tg("কি or কী?", ex))

# 3. Pick the question word (blank out the question word of a demo row)
QWORD_FILLS = []
for t, qw, q, a in ALL_ROWS:
    word = QW_CELL[qw]
    toks_b = q[0].rstrip("?").split(" "); toks_r = q[1].rstrip("?").split(" ")
    if word[0] not in toks_b or word[1] not in toks_r: continue
    bn = q[0].replace(word[0], "___", 1); ro = q[1].replace(word[1], "___", 1)
    if "___" not in bn or "___" not in ro: continue
    others = [k for k in ("kii", "kothay", "kokhon", "keno", "ke", "kemon", "kon", "koto") if k != qw]
    random.Random(len(QWORD_FILLS)).shuffle(others)
    picks = others[:3]
    opts_ = [c(*QW_CELL[qw])] + [c(*QW_CELL[k]) for k in picks]
    wrong = [""] + [f"{QW_CELL[k][0]} ({QW_CELL[k][1]}) asks {QW_DESC[k]}. This question asks {QW_DESC[qw]}." for k in picks]
    why = f"{q[0]} ({q[1]}) means '{q[2]}' {QW_CELL[qw][0]} ({QW_CELL[qw][1]}) asks {QW_DESC[qw]}, and it goes right before the verb."
    QWORD_FILLS.append(tg("Question word", FILL(bn, ro, opts_, 0, why, "Choose the question word that fits the meaning.", wrong, q[2])))
QWORD_FILLS = QWORD_FILLS[:]

# 4. Match question to answer
MATCHES = []
for i, (t, qw, q, a) in enumerate(ALL_ROWS):
    if a is None: continue
    cands = [r for r in ALL_ROWS if ANS_ABOUT.get(r[1]) != ANS_ABOUT.get(qw) and r[3][0] != a[0]]
    random.Random(100 + i).shuffle(cands)
    seen = []; picks = []
    for r in cands:
        if r[1] not in seen: seen.append(r[1]); picks.append(r)
        if len(picks) == 2: break
    opts_ = [c(a[0], a[1])] + [c(r[3][0], r[3][1]) for r in picks]
    wrong = [""] + [f"{r[3][0]} ({r[3][1]}) gives {ANS_ABOUT[r[1]]}. This question asks for {ANS_ABOUT[qw]}." for r in picks]
    why = f"{q[0]} ({q[1]}) means '{q[2]}' So the answer gives {ANS_ABOUT[qw]}: {a[0]} ({a[1]}), '{a[2]}'"
    ex = PICK("Which answer fits the question?", opts_, 0, why, "Read the question, then choose the answer that fits.", c(q[0], q[1], q[2]), wrong)
    MATCHES.append(tg("Match question to answer", ex))

# 5. Translate the question
TRANS_EN2BN = []; TRANS_BN2EN = []
for i, (t, qw, q, a) in enumerate(ALL_ROWS):
    if q[2].startswith("x"): continue
    # Bengali distractors: the same question in another tense or with another question word
    same = [r for r in ALL_ROWS if r[0] != t and r[1] == qw and r[2][0] != q[0]]
    diff = [r for r in ALL_ROWS if r[1] != qw and r[2][0] != q[0]]
    random.Random(200 + i).shuffle(same); random.Random(300 + i).shuffle(diff)
    others = same[:1] + diff
    d1 = others[0]; d2 = [r for r in others[1:] if r[2][0] != d1[2][0]][0]
    opts_ = [c(q[0], q[1]), c(d1[2][0], d1[2][1]), c(d2[2][0], d2[2][1])]
    wrong = ["", f"{d1[2][0]} ({d1[2][1]}) means '{d1[2][2]}'", f"{d2[2][0]} ({d2[2][1]}) means '{d2[2][2]}'"]
    TRANS_EN2BN.append(tg("Translate: English to Bengali", MEAN(q[2], opts_, 0, f"{q[0]} ({q[1]}) means '{q[2]}'", "Choose the Bengali question that means the same as the English.", wrong)))
    eopts = [q[2], d1[2][2], d2[2][2]]
    ewrong = ["", f"That is {d1[2][0]} ({d1[2][1]}), a different question.", f"That is {d2[2][0]} ({d2[2][1]}), a different question."]
    TRANS_BN2EN.append(tg("Translate: Bengali to English", PICK("What does the question mean?", eopts, 0, f"{q[0]} ({q[1]}) means '{q[2]}'", "Read the Bengali question and choose its meaning.", c(q[0], q[1]), ewrong)))

# 6. Respect switch
def build(pr, vidx, parts, verb, tense):
    p = PRON[pr]
    vb, vr = vform(verb, tense, vidx)
    return (" ".join([p[0]] + [x[0] for x in parts] + [vb]) + "?", " ".join([p[1]] + [x[1] for x in parts] + [vr]) + "?")
SWITCH = [  # (parts, verb, tense, English for tumi, English for apni, direction)
    ([KOTHAY], "jaoya", "pres", "Where do you go?", "tumi→apni"), ([KOTHAY], "jaoya", "cont", "Where are you going?", "tumi→apni"), ([KII], "khaoya", "perf", "What have you eaten?", "tumi→apni"),
    ([GOTOKAL, KOTHAY], "jaoya", "past", "Where did you go yesterday?", "tumi→apni"), ([KAL, KOKHON], "asha", "fut", "When will you come tomorrow?", "tumi→apni"), ([KII], "bola", "pastcont", "What were you saying?", "tumi→apni"),
    ([KOTHAY], "thaka", "pres", "Where do you live?", "apni→tumi"), ([EKHON, KII], "kora", "cont", "What are you doing now?", "apni→tumi"), ([KOKHON], "khaoya", "perf", "When have you eaten?", "apni→tumi"),
    ([GOTOKAL, KII], "kora", "past", "What did you do yesterday?", "apni→tumi"), ([KAL, KENO], "jaoya", "fut", "Why will you go tomorrow?", "apni→tumi"), ([ROJ, KII], "khaoya", "habit", "What did you use to eat every day?", "apni→tumi"),
]
SWITCHES = []
for parts, verb, tense, en, d in SWITCH:
    frm, to = d.split("→")
    fi = 2 if frm == "tumi" else 3; ti = 2 if to == "tumi" else 3
    src = build(frm, fi, parts, verb, tense); right = build(to, ti, parts, verb, tense)
    w1 = build(to, fi, parts, verb, tense)      # new pronoun, old verb ending
    w2 = build(frm, ti, parts, verb, tense)     # old pronoun, new verb ending
    opts_ = [c(*right), c(*w1), c(*w2)]
    pn = {"tumi": "তুমি (tumi)", "apni": "আপনি (apni)"}
    wrong = ["", f"The pronoun is {pn[to]} but the verb still has the {pn[frm]} ending. Both must change together.",
             f"The verb has the {pn[to]} ending but the pronoun is still {pn[frm]}. Both must change together."]
    why = f"{right[0]} ({right[1]}) is the same question, {pn[to]} style. The pronoun and the verb ending change together; the question word and the rest stay as they are."
    inst = "Change this তুমি question into an আপনি question." if frm == "tumi" else "Change this আপনি question into a তুমি question."
    SWITCHES.append(tg("Respect switch", with_en(TURN(src[0], src[1], opts_, 0, why, inst), en)))
    SWITCHES[-1]["wrong"] = wrong

# 7. Spot the correct question
SPOTS = []
for subj_, parts, verb, tense, en_ in [("apni", [CHA], "khaoya", "pres", "Do you drink tea?"), ("tumi", [BANGLA], "bola", "pres", "Do you speak Bengali?"), ("apni", [GOTOKAL, OFISE], "jaoya", "past", "Did you go to the office yesterday?"),
                                        ("tumi", [KAL], "asha", "fut", "Will you come tomorrow?"), ("apni", [BHAT], "khaoya", "perf", "Have you eaten rice?"), ("tumi", [TOKHON, BOI], "pora", "pastcont", "Were you reading a book then?")]:
    right = S(subj_, [KI] + parts, verb, tense, en_, q=True)
    st = S(subj_, parts, verb, tense, en_)
    other = "apni" if subj_ == "tumi" else "tumi"
    mism = S(subj_, [KI] + parts, verb, tense, "x", q=True)
    mism_bn = mism[0]; mism_ro = mism[1]
    pr = subj(subj_); op = PRON[other]
    mix = (op[0] + mism_bn[len(pr[0]):], op[1] + mism_ro[len(pr[1]):])
    atstart = ("কি " + st[0][:-1] + "?", "ki " + st[1][:-1] + "?")
    opts_ = [c(right[0], right[1]), c(*mix), c(*atstart)]
    wrong = ["", f"The pronoun and the verb ending do not match: {pr[0]} and {op[0]} take different endings. Keep them together.", "কি (ki) does not go at the very start. Put it after the subject."]
    SPOTS.append(tg("Spot the correct question", SPOT(opts_, 0, f"{right[0]} ({right[1]}) means '{en_}' কি comes after the subject, and the verb ending matches the pronoun.", "Only one question is built correctly. Choose it.", wrong)))

POOL = TURNS + KIKIIS + QWORD_FILLS + MATCHES + TRANS_EN2BN + TRANS_BN2EN + SWITCHES + SPOTS

def pick_first(lst, n=1): return lst[:n]
BASE = []
for lst, idx in [(TURNS, 0), (KIKIIS, 1), (QWORD_FILLS, 0), (MATCHES, 0), (TRANS_EN2BN, 0), (TRANS_BN2EN, 3), (SWITCHES, 0), (SPOTS, 0)]:
    ex = dict(lst[idx]); ex.pop("tag", None); BASE.append(ex)
base_ids = {id(lst[idx]) for lst, idx in [(TURNS, 0), (KIKIIS, 1), (QWORD_FILLS, 0), (MATCHES, 0), (TRANS_EN2BN, 0), (TRANS_BN2EN, 3), (SWITCHES, 0), (SPOTS, 0)]}
POOL = [p for p in POOL if id(p) not in base_ids]

# ---------- the lesson ----------
def tense_row(subject, parts, verb, tense, en_s, en_q, neg=False):
    st = S(subject, parts, verb, tense, en_s, neg=neg)
    qq = S(subject, [KI] + parts, verb, tense, en_q, neg=neg, q=True)
    return [TENSE_EN[tense], cell(st), cell(qq)]

TOPICS = [finish(dict(id="questions", title=("প্রশ্ন বানানো", "Proshno banano", "Making questions"),
 blurb="Ask yes/no questions with কি, use every question word, and ask in every tense and at every level of respect, with demo answers.",
 sections=[
  dict(id="overview", title="Two kinds of question", blocks=[
   P("Bengali has two kinds of question, and both are easy because the sentence does not change shape. The word order stays the same as in a statement, and the verb keeps the same tense and the same person ending."),
   TABLE(["Kind", "How you make it", "Example", "Answer"], [
     ["Yes/no question", "Add কি (ki) after the subject, or just raise your voice at the end.", c("আপনি কি চা খান?", "apni ki cha khan?", "Do you drink tea?"), c("হ্যাঁ, খাই।", "hyan, khai.", "Yes, I do.")],
     ["Question-word question", "Put a question word in the place where the answer would go, usually just before the verb.", c("আপনি কোথায় যাচ্ছেন?", "apni kothay jachchhen?", "Where are you going?"), c("আমি বাজারে যাচ্ছি।", "ami bajare jachchhi.", "I am going to the market.")],
   ], "The two kinds"),
   LIST(["Start with the statement you already know: আপনি চা খান। (You drink tea.)",
         "For a yes/no question, add কি after the subject: আপনি কি চা খান?",
         "For a question word, swap it in for the missing piece: ask 'what' instead of naming the thing you eat (see the table below).",
         "Keep the verb exactly as it was. Match the verb ending to the person: তুমি খাও, আপনি খান."], ordered=True, title="The method in four steps"),
   NOTE("This lesson covers every tense. The tense never changes for a question: you use the same verb form you would use in the statement. You will find demo answers for each tense further down."),
  ]),

  dict(id="yesno", title="Yes/no questions with কি", blocks=[
   P("To ask a question that can be answered 'yes' or 'no', put কি (ki) after the subject. Nothing else in the sentence changes: not the word order and not the verb. In speech you can also use the statement as it is and raise your voice at the end."),
   RULE("Making a yes/no question", "Put কি after the subject. The word order and the verb stay the same.", [
     M("আপনি চা খান।", "apni cha khan.", "You drink tea. (statement)"), M("আপনি কি চা খান?", "apni ki cha khan?", "Do you drink tea? (question)")]),
   H("One example in each present tense"),
   TABLE(["Tense", "Statement", "Question"], [
     [TENSE_EN["pres"], c("আপনি চা খান।", "apni cha khan.", "You drink tea."), c("আপনি কি চা খান?", "apni ki cha khan?", "Do you drink tea?")],
     [TENSE_EN["cont"], c("তুমি বাংলা শিখছ।", "tumi bangla shikhchho.", "You are learning Bengali."), c("তুমি কি বাংলা শিখছ?", "tumi ki bangla shikhchho?", "Are you learning Bengali?")],
     [TENSE_EN["perf"], c("আপনি খেয়েছেন।", "apni kheyechhen.", "You have eaten."), c("আপনি কি খেয়েছেন?", "apni ki kheyechhen?", "Have you eaten?")],
     ["Present negative", c("আপনি চা খান না।", "apni cha khan na.", "You don't drink tea."), c("আপনি কি চা খান না?", "apni ki cha khan na?", "Don't you drink tea?")],
   ], "Present tenses"),
   H("The same rule in every tense"),
   TABLE(["Tense", "Statement", "Question"], [
     tense_row("apni", [ROJ, BHAT], "khaoya", "pres", "You eat rice every day.", "Do you eat rice every day?"),
     tense_row("apni", [EKHON, BHAT], "khaoya", "cont", "You are eating rice now.", "Are you eating rice now?"),
     tense_row("apni", [BHAT], "khaoya", "perf", "You have eaten rice.", "Have you eaten rice?"),
     tense_row("apni", [GOTOKAL, BHAT], "khaoya", "past", "You ate rice yesterday.", "Did you eat rice yesterday?"),
     tense_row("apni", [TOKHON, BHAT], "khaoya", "pastcont", "You were eating rice then.", "Were you eating rice then?"),
     tense_row("apni", [AGEI, BHAT], "khaoya", "pastperf", "You had already eaten rice.", "Had you already eaten rice?"),
     tense_row("apni", [ROJ, BHAT], "khaoya", "habit", "You used to eat rice every day.", "Did you use to eat rice every day?"),
     tense_row("apni", [KAL, BHAT], "khaoya", "fut", "You will eat rice tomorrow.", "Will you eat rice tomorrow?"),
     tense_row("apni", [KAL, BHAT], "khaoya", "futcont", "You will be eating rice tomorrow.", "Will you be eating rice tomorrow?"),
     tense_row("apni", [KALSHONDHYAR, BHAT], "khaoya", "futperf", "You will have eaten rice by tomorrow evening.", "Will you have eaten rice by tomorrow evening?"),
   ], "Every tense with কি"),
   H("Negative questions"),
   P("To ask a negative question ('Don't you …?'), keep the negative verb and add কি after the subject."),
   EXS([Q("apni", [KI, CHA], "khaoya", "pres", "Don't you drink tea?", neg=True), Q("tumi", [KI, EKHON, BHAT], "khaoya", "cont", "Aren't you eating rice now?", neg=True), Q("apni", [KI, BHAT], "khaoya", "perf", "Haven't you eaten rice?", neg=True),
        Q("tumi", [KI, GOTOKAL, SKULE], "jaoya", "past", "Didn't you go to school yesterday?", neg=True), Q("tumi", [KI, KAL], "asha", "fut", "Won't you come tomorrow?", neg=True), Q("apni", [KI, AGE, CHA], "khaoya", "habit", "Didn't you use to drink tea?", neg=True)], "Negative yes/no questions"),
   NOTE("The past negative -নি goes with the present form: খাইনি (khaini). It can mean 'did not eat', 'has not eaten' or 'had not eaten'. A time word like গতকাল, এখনও or আগে tells you which."),
   H("Questions with just your voice"),
   P("In everyday speech you can leave কি out. Say the statement and let your voice rise at the end. The written question mark is the only sign."),
   EXS([M("আপনি চা খান?", "apni cha khan?", "You drink tea? (rising voice)"), M("তুমি বাংলা শিখছ?", "tumi bangla shikhchho?", "You are learning Bengali? (rising voice)"), M("খেয়েছেন?", "kheyechhen?", "Have you eaten? (rising voice)"),
        M("চা খাবে?", "cha khabe?", "Will you have tea? (rising voice)")], "Rising voice"),
  ]),

  dict(id="kiki", title="কি or কী? Yes/no, or what?", blocks=[
   P("These two words are spelled almost the same, but they do different jobs. The only difference is the vowel mark on the last letter: a short mark or a long mark. In this lesson the short one is written ki and the long one kī, so you can tell them apart."),
   TABLE(["", "Short: ki", "Long: kī"], [
     ["Written", c("কি", "ki"), c("কী", "kī")],
     ["Sound", "short, light", "long, stressed"],
     ["Job", "marks a yes/no question", "means 'what'"],
     ["Answer", "yes or no", "a thing"],
     ["Position", "after the subject", "where the answer would go, before the verb"],
   ], "Short or long"),
   RULE("The minimal pair", "One mark makes a different question. Say the long one with a longer, stronger vowel.", [
     M("আপনি কি খাচ্ছেন?", "apni ki khachchhen?", "Are you eating? (yes/no)"), M("আপনি কী খাচ্ছেন?", "apni kī khachchhen?", "What are you eating?")]),
   EXS([M("তুমি কি চা খাও?", "tumi ki cha khao?", "Do you drink tea? (yes/no)"), M("তুমি কী খাও?", "tumi kī khao?", "What do you eat?"), M("আপনি কি করছেন?", "apni ki korchhen?", "Are you doing (it)? (yes/no)"), M("আপনি কী করছেন?", "apni kī korchhen?", "What are you doing?"),
        M("এটা কি বই?", "eta ki boi?", "Is this a book? (yes/no)"), M("এটা কী?", "eta kī?", "What is this?")], "Pairs to listen for"),
   NOTE("Many people write the short form for both in quick messages, and the rest of this app writes the romanization of both as 'ki'. In careful writing, and in a lesson on questions, keep them apart. In speech the context tells you which one you heard: a yes/no question, or a question that wants a thing as the answer."),
  ]),

  dict(id="qwords", title="Question words", blocks=[
   P("A question word stands in for the piece of information you want. It is called প্রশ্নবাচক শব্দ (proshnobachok shobdo). Learn these nine first, then the extra ones below."),
   TABLE(["Word", "Meaning", "Example question", "Demo answer"], [
     [c("কী", "kī", "what"), "what", c("আপনি কী করছেন?", "apni kī korchhen?", "What are you doing?"), c("আমি রান্না করছি।", "ami ranna korchhi.", "I am cooking.")],
     [c("কোথায়", "kothay", "where"), "where", c("আপনি কোথায় যাচ্ছেন?", "apni kothay jachchhen?", "Where are you going?"), c("আমি বাজারে যাচ্ছি।", "ami bajare jachchhi.", "I am going to the market.")],
     [c("কখন", "kokhon", "when"), "when (what time)", c("আপনি কখন বাজারে যান?", "apni kokhon bajare jan?", "When do you go to the market?"), c("আমি বিকেলে যাই।", "ami bikele jai.", "I go in the evening.")],
     [c("ক'টায়", "kotay", "at what time"), "at what time", c("আপনি ক'টায় ওঠেন?", "apni kotay othen?", "What time do you get up?"), c("আমি সাতটায় উঠি।", "ami shattay uthi.", "I get up at seven.")],
     [c("কেমন", "kemon", "how"), "how (what it is like)", c("আপনি কেমন আছেন?", "apni kemon achhen?", "How are you?"), c("আমি ভালো আছি।", "ami bhalo achhi.", "I am well.")],
     [c("কে", "ke", "who"), "who", c("কে রান্না করছে?", "ke ranna korchhe?", "Who is cooking?"), c("মা রান্না করছেন।", "ma ranna korchhen.", "Mother is cooking.")],
     [c("কেন", "keno", "why"), "why", c("আপনি কেন বাংলা শিখছেন?", "apni keno bangla shikhchhen?", "Why are you learning Bengali?"), c("কারণ আমি বাংলায় কথা বলতে চাই।", "karon ami banglay kotha bolte chai.", "Because I want to speak Bengali.")],
     [c("কত", "koto", "how much, how many"), "how much / how many", c("এটার দাম কত?", "etar dam koto?", "How much is this?"), c("এটার দাম পঞ্চাশ টাকা।", "etar dam ponchash taka.", "It costs fifty rupees.")],
     [c("কোন", "kon", "which"), "which", c("আপনি কোন চা খান?", "apni kon cha khan?", "Which tea do you drink?"), c("আমি দুধ চা খাই।", "ami dudh cha khai.", "I drink milk tea.")],
   ], "Nine question words"),
   H("More question words"),
   TABLE(["Word", "Meaning", "Example question", "Demo answer"], [
     [c("কবে", "kobe", "which day"), "when (which day)", c("আপনার জন্মদিন কবে?", "apnar jonmodin kobe?", "When is your birthday?"), c("আগামী সোমবার।", "agami shombar.", "Next Monday.")],
     [c("কীভাবে", "kībhabe", "how"), "how (in what way)", c("এটা কীভাবে করব?", "eta kībhabe korbo?", "How do I do this?"), c("এভাবে করুন।", "ebhabe korun.", "Do it like this.")],
     [c("কার", "kar", "whose"), "whose", c("এটা কার বই?", "eta kar boi?", "Whose book is this?"), c("এটা আমার বই।", "eta amar boi.", "It is my book.")],
     [c("কাকে", "kake", "whom"), "whom", c("আপনি কাকে ডাকছেন?", "apni kake dakchhen?", "Whom are you calling?"), c("আমি রামকে ডাকছি।", "ami ramke dakchhi.", "I am calling Ram.")],
     [c("কতক্ষণ", "kotokkhon", "how long"), "how long", c("কতক্ষণ লাগবে?", "kotokkhon lagbe?", "How long will it take?"), c("আধ ঘণ্টা লাগবে।", "adh ghonta lagbe.", "It will take half an hour.")],
     [c("কয়টা", "koyta", "how many"), "how many (things)", c("আপনার কয়টা ভাই আছে?", "apnar koyta bhai achhe?", "How many brothers do you have?"), c("আমার দুটো ভাই আছে।", "amar duto bhai achhe.", "I have two brothers.")],
   ], "Extra question words"),
   NOTE("কখন asks about a time of day or a general time. ক'টায় asks for the exact clock time. কবে asks for the day or date. Use ক'টায় when you expect an answer like 'at seven'."),
  ]),

  dict(id="order", title="Word order: the question word stays put", blocks=[
   P("In English the question word jumps to the front and the helper verb moves: 'Where are you going?' In Bengali nothing jumps. The question word goes where the answer would go, which is usually just before the verb. A word-for-word reading of the Bengali is 'You where going?', and it is a perfectly good question."),
   RULE("Swap test", "Take the statement. Replace the missing piece with the question word. That is the question.", [
     M("আপনি বাজারে যাচ্ছেন।", "apni bajare jachchhen.", "You are going to the market."), M("আপনি কোথায় যাচ্ছেন?", "apni kothay jachchhen?", "Where are you going?")]),
   TABLE(["English", "Subject", "Question word", "Verb", "Bengali question"], [
     ["Where are you going?", c("আপনি", "apni"), c("কোথায়", "kothay"), c("যাচ্ছেন", "jachchhen"), c("আপনি কোথায় যাচ্ছেন?", "apni kothay jachchhen?")],
     ["What do you eat?", c("আপনি", "apni"), c("কী", "kī"), c("খান", "khan"), c("আপনি কী খান?", "apni kī khan?")],
     ["When will you come?", c("আপনি", "apni"), c("কখন", "kokhon"), c("আসবেন", "asben"), c("আপনি কখন আসবেন?", "apni kokhon asben?")],
     ["Why are you crying?", c("তুমি", "tumi"), c("কেন", "keno"), c("কাঁদছ", "kandchho"), c("তুমি কেন কাঁদছ?", "tumi keno kandchho?")],
     ["Who is cooking?", "(who is the subject)", c("কে", "ke"), c("রান্না করছে", "ranna korchhe"), c("কে রান্না করছে?", "ke ranna korchhe?")],
     ["How did you come?", c("তুমি", "tumi"), c("কীভাবে", "kībhabe"), c("এলে", "ele"), c("তুমি কীভাবে এলে?", "tumi kībhabe ele?")],
   ], "English order and Bengali order, side by side"),
   EXS([M("আপনি রোজ ভাত খান।", "apni roj bhat khan.", "You eat rice every day."), M("আপনি রোজ কী খান?", "apni roj kī khan?", "What do you eat every day?"),
        M("তুমি কাল আসবে।", "tumi kal ashbe.", "You will come tomorrow."), M("তুমি কখন আসবে?", "tumi kokhon ashbe?", "When will you come?"),
        M("দাদু বাড়িতে আছেন।", "dadu barite achhen.", "Dadu is at home."), M("দাদু কোথায় আছেন?", "dadu kothay achhen?", "Where is Dadu?")], "Statement and question"),
   NOTE("When the question word is the subject, as in কে রান্না করছে?, there is no separate subject. The verb takes the he/she form: করছে, or the respectful করছেন when you know the person is an elder."),
  ]),

  dict(id="present", title="Questions in the present tenses", blocks=[
   P("Each tense below has a table of questions with demo answers, and a table of yes/no questions with a 'yes' and a 'no' answer. The question word always sits before the verb, and the verb has the same form as in a statement."),
   H("Simple present: habits and facts (-ই, -ও, -েন, -ে)"),
   qa_table("pres", "Simple present: questions and demo answers"), yn_table("pres", "Simple present: yes/no questions"),
   NOTE("The answer repeats the verb: খাই (I eat), not just 'yes'. A bare হ্যাঁ is fine, but হ্যাঁ, খাই is more natural."),
   H("Present continuous: happening now (-ছি, -ছ, -ছেন)"),
   qa_table("cont", "Present continuous: questions and demo answers"), yn_table("cont", "Present continuous: yes/no questions"),
   H("Present perfect: done, with a result now (-েছি, -েছ, -েছেন)"),
   qa_table("perf", "Present perfect: questions and demo answers"), yn_table("perf", "Present perfect: yes/no questions"),
   NOTE("To say 'not yet', add এখনও (ekhono) before the -নি verb: এখনও খাইনি (I have not eaten yet)."),
  ]),

  dict(id="past", title="Questions in the past tenses", blocks=[
   P("The past tenses use the same question words. The time word (গতকাল, তখন, আগে, ছোটবেলায়) usually appears in the question as well, and it helps the listener know which past tense you mean."),
   H("Simple past: finished (-েছিলাম)"),
   qa_table("past", "Simple past: questions and demo answers"), yn_table("past", "Simple past: yes/no questions"),
   H("Past continuous: in progress at that time (-ছিলাম)"),
   qa_table("pastcont", "Past continuous: questions and demo answers"), yn_table("pastcont", "Past continuous: yes/no questions"),
   H("Past perfect: finished before another past moment (-েছিলাম plus আগে or আগেই)"),
   qa_table("pastperf", "Past perfect: questions and demo answers"), yn_table("pastperf", "Past perfect: yes/no questions"),
   NOTE("The past perfect has the same verb form as the simple past. The word আগে or আগেই ('before', 'already') marks it. The negative is আগে plus the -নি verb."),
   H("Past habitual: used to (-তাম)"),
   qa_table("habit", "Past habitual: questions and demo answers"), yn_table("habit", "Past habitual: yes/no questions"),
  ]),

  dict(id="future", title="Questions in the future tenses", blocks=[
   P("Future questions use the -ব endings (আসব, আসবে, আসবেন). The question words stay the same."),
   H("Simple future: it will happen (-ব)"),
   qa_table("fut", "Simple future: questions and demo answers"), yn_table("fut", "Simple future: yes/no questions"),
   H("Future continuous: will be doing (-তে থাকব)"),
   qa_table("futcont", "Future continuous: questions and demo answers"), yn_table("futcont", "Future continuous: yes/no questions"),
   H("Future perfect: will have done (-ে থাকব)"),
   qa_table("futperf", "Future perfect: questions and demo answers"), yn_table("futperf", "Future perfect: yes/no questions"),
   NOTE("The future continuous and the future perfect are rare in everyday speech. People often use the simple future with a time word instead, for example আমি কাল সন্ধ্যার মধ্যে পড়ে ফেলব (I will finish reading by tomorrow evening)."),
  ]),

  dict(id="answers", title="How to answer", blocks=[
   P("A Bengali answer usually repeats the verb of the question, in the first person. You do not need a pronoun, and you often start with হ্যাঁ (yes) or না (no)."),
   TABLE(["Question", "Yes", "No"], [
     [c("আপনি কি চা খান?", "apni ki cha khan?", "Do you drink tea?"), c("হ্যাঁ, খাই।", "hyan, khai.", "Yes, I do."), c("না, খাই না।", "na, khai na.", "No, I don't.")],
     [c("আপনি কি খাচ্ছেন?", "apni ki khachchhen?", "Are you eating?"), c("হ্যাঁ, খাচ্ছি।", "hyan, khachchhi.", "Yes, I am."), c("না, খাচ্ছি না।", "na, khachchhi na.", "No, I am not.")],
     [c("আপনি কি খেয়েছেন?", "apni ki kheyechhen?", "Have you eaten?"), c("হ্যাঁ, খেয়েছি।", "hyan, kheyechhi.", "Yes, I have."), c("না, এখনও খাইনি।", "na, ekhono khaini.", "No, not yet.")],
     [c("আপনি কি কাল আসবেন?", "apni ki kal asben?", "Will you come tomorrow?"), c("হ্যাঁ, আসব।", "hyan, ashbo.", "Yes, I will."), c("না, আসব না।", "na, ashbo na.", "No, I won't.")],
   ], "Repeat the verb"),
   LIST(["Repeat the verb, with the first-person ending: খান → খাই, যাচ্ছেন → যাচ্ছি, খেয়েছেন → খেয়েছি.",
         "For 'no', add না after the verb, or use -নি for the past and the perfect.",
         "For a question word, answer with just the missing piece, or a short sentence: বাজারে। or আমি বাজারে যাচ্ছি।",
         "With an elder, start with জি (ji) to be polite: জি, খেয়েছি। (Yes, I have eaten.)"], ordered=False, title="Rules for answers"),
   H("Short and full answers"),
   TABLE(["Question", "Short answer", "Full answer"], [
     [c("আপনি কোথায় যাচ্ছেন?", "apni kothay jachchhen?", "Where are you going?"), c("বাজারে।", "bajare.", "To the market."), c("আমি বাজারে যাচ্ছি।", "ami bajare jachchhi.", "I am going to the market.")],
     [c("আপনি কখন আসবেন?", "apni kokhon asben?", "When will you come?"), c("সন্ধ্যায়।", "shondhyay.", "In the evening."), c("আমি সন্ধ্যায় আসব।", "ami shondhyay ashbo.", "I will come in the evening.")],
     [c("এটার দাম কত?", "etar dam koto?", "How much is this?"), c("পঞ্চাশ টাকা।", "ponchash taka.", "Fifty rupees."), c("এটার দাম পঞ্চাশ টাকা।", "etar dam ponchash taka.", "It costs fifty rupees.")],
   ], "Short or full"),
   H("Answering a negative question"),
   P("Bengali answers a negative question by the facts, not by agreeing or disagreeing with the question. If you do not drink tea, say না, খাই না. If you do, say হ্যাঁ, খাই. Students whose first language is English should be careful: 'Yes' in English can mean either."),
   TABLE(["Question", "If you do", "If you don't"], [
     [c("আপনি কি চা খান না?", "apni ki cha khan na?", "Don't you drink tea?"), c("হ্যাঁ, খাই।", "hyan, khai.", "Yes, I do."), c("না, খাই না।", "na, khai na.", "No, I don't.")],
   ]),
  ]),

  dict(id="respect", title="Respect levels in questions", blocks=[
   P("The pronoun and the verb ending carry the respect. When you change who you are talking to, change both. The question word and the rest of the sentence stay the same."),
   TABLE(["Question", "তুই (very familiar)", "তুমি (familiar)", "আপনি (respectful)"], [
     [TENSE_EN["pres"], c("তুই কোথায় যাস?", "tui kothay jas?", "Where do you go?"), c("তুমি কোথায় যাও?", "tumi kothay jao?", "Where do you go?"), c("আপনি কোথায় যান?", "apni kothay jan?", "Where do you go?")],
     [TENSE_EN["cont"], c("তুই কোথায় যাচ্ছিস?", "tui kothay jachchhis?", "Where are you going?"), c("তুমি কোথায় যাচ্ছ?", "tumi kothay jachchho?", "Where are you going?"), c("আপনি কোথায় যাচ্ছেন?", "apni kothay jachchhen?", "Where are you going?")],
     [TENSE_EN["perf"], c("তুই কি খেয়েছিস?", "tui ki kheyechhis?", "Have you eaten?"), c("তুমি কি খেয়েছ?", "tumi ki kheyechho?", "Have you eaten?"), c("আপনি কি খেয়েছেন?", "apni ki kheyechhen?", "Have you eaten?")],
     [TENSE_EN["past"], c("তুই কী করেছিলি?", "tui kī korechhili?", "What did you do?"), c("তুমি কী করেছিলে?", "tumi kī korechhile?", "What did you do?"), c("আপনি কী করেছিলেন?", "apni kī korechhilen?", "What did you do?")],
     [TENSE_EN["fut"], c("তুই কখন আসবি?", "tui kokhon ashbi?", "When will you come?"), c("তুমি কখন আসবে?", "tumi kokhon ashbe?", "When will you come?"), c("আপনি কখন আসবেন?", "apni kokhon asben?", "When will you come?")],
   ], "The same question at three levels"),
   H("Switching between তুমি and আপনি"),
   EXS([M("তুমি কোথায় যাচ্ছ?", "tumi kothay jachchho?", "Where are you going? (familiar)"), M("আপনি কোথায় যাচ্ছেন?", "apni kothay jachchhen?", "Where are you going? (respectful)"),
        M("তোমার নাম কী?", "tomar nam kī?", "What is your name? (familiar)"), M("আপনার নাম কী?", "apnar nam kī?", "What is your name? (respectful)"),
        M("তুমি কি খেয়েছ?", "tumi ki kheyechho?", "Have you eaten? (familiar)"), M("আপনি কি খেয়েছেন?", "apni ki kheyechhen?", "Have you eaten? (respectful)")], "Same question, two levels"),
   LIST(["Use আপনি with elders and with your in-laws, for example your father-in-law (শ্বশুর, shoshur) and mother-in-law (শাশুড়ি, shashuri), and with strangers, teachers and people you have just met.",
         "Use তুমি with your spouse, friends and people your age or younger whom you know well.",
         "Use তুই only with very close friends and younger family, and only when you are sure. If in doubt, do not use it.",
         "Also change your / yours: তোমার (tomar) becomes আপনার (apnar)."], ordered=False, title="Whom do I use which with?"),
   NOTE("If you are learning Bengali to talk to your in-laws, start with আপনি for every question to them. Your family will tell you if they would like you to use তুমি."),
  ]),

  dict(id="chunks", title="Ready-made questions to learn as whole phrases", blocks=[
   P("These six questions come up every day. Learn each one as a single chunk, with its answer, and you can start a conversation straight away."),
   TABLE(["Question", "Use it", "Demo answer"], [
     [c("কেমন আছেন?", "kemon achhen?", "How are you?"), "The standard greeting. Ask it first, always, when you meet your in-laws.", c("ভালো আছি। আপনি কেমন আছেন?", "bhalo achhi. apni kemon achhen?", "I am well. How are you?")],
     [c("খেয়েছেন?", "kheyechhen?", "Have you eaten?"), "A caring greeting in Bengali families, and a way to say 'I hope you are looked after'. Asking it is a way to show you care.", c("জি, খেয়েছি। আপনি খেয়েছেন?", "ji, kheyechhi. apni kheyechhen?", "Yes, I have. Have you eaten?")],
     [c("কী করছেন?", "kī korchhen?", "What are you doing?"), "A friendly way to start a chat. It does not mean you are checking up on them.", c("একটু বই পড়ছি।", "ektu boi porchhi.", "I am reading a book.")],
     [c("কোথায় যাচ্ছেন?", "kothay jachchhen?", "Where are you going?"), "A friendly question when you see someone leaving. It is not nosy.", c("বাজারে যাচ্ছি।", "bajare jachchhi.", "I am going to the market.")],
     [c("আপনার নাম কী?", "apnar nam kī?", "What is your name?"), "The question you ask somebody new.", c("আমার নাম অনিতা।", "amar nam anita.", "My name is Anita.")],
     [c("এটা কত?", "eta koto?", "How much is this?"), "For shopping. People also say এটার দাম কত?", c("পঞ্চাশ টাকা।", "ponchash taka.", "Fifty rupees.")],
   ], "Six questions for every day"),
   H("A few more"),
   EXS([M("বাড়ির সবাই কেমন আছেন?", "barir shobai kemon achhen?", "How is everyone at home?"), M("আপনার শরীর কেমন?", "apnar shorir kemon?", "How is your health?"), M("চা খাবেন?", "cha khaben?", "Will you have tea?"),
        M("আবার কবে আসবেন?", "abar kobe asben?", "When will you come again?"), M("বুঝতে পারলেন?", "bujhte parlen?", "Did you understand?"), M("আর কী খবর?", "ar kī khobor?", "What is the news? (How are things?)")], "Good questions to know"),
  ]),

  dict(id="mistakes", title="Mistakes to avoid", blocks=[
   MISTAKES([
     (M("আপনি কী চা খান?", "apni kī cha khan?", ""), M("আপনি কি চা খান?", "apni ki cha khan?", ""), "The long কী means 'what': this asks 'What tea do you drink?'. For yes/no, use the short কি."),
     (M("কি আপনি চা খান?", "ki apni cha khan?", ""), M("আপনি কি চা খান?", "apni ki cha khan?", ""), "কি comes after the subject, not at the very start."),
     (M("আপনি কি খাচ্ছ?", "apni ki khachchho?", ""), M("আপনি কি খাচ্ছেন?", "apni ki khachchhen?", ""), "আপনি needs the respectful ending -ছেন. Do not mix আপনি with a তুমি ending."),
     (M("তুমি কি খাচ্ছেন?", "tumi ki khachchhen?", ""), M("তুমি কি খাচ্ছ?", "tumi ki khachchho?", ""), "তুমি takes -ছ, not -ছেন. Match the pronoun and the verb."),
     (M("আপনি কি খেয়েছিস?", "apni ki kheyechhis?", ""), M("আপনি কি খেয়েছেন?", "apni ki kheyechhen?", ""), "-ছিস is for তুই only. For a respectful question, always use -ছেন."),
   ], title="Wrong and right"),
  ]),
 ],
 exercises=BASE, pool=POOL, draw=10))]
