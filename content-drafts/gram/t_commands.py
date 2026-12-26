"""New commands: action words (imperatives), household objects, object + action phrases, go-and-do phrases.
Written for a beginner (a young learner taught by a family teacher): short, concrete, act-it-out. Every Bengali sentence needs the teacher's review: see content-drafts/review-new-commands.md.
All forms here are the familiar (তুমি) command, with a small table for the very familiar and respectful forms.
"""
from lib import *
import random

rng = random.Random(11)
def M(bn, ro, en): return check_item((bn, ro, en))
def tg(t, ex): ex["tag"] = t; return ex

# ---------- words ----------
ACTIONS = [  # key: (bn, roman, english, very familiar bn, ro, polite bn, ro)
 ("ano",   ("আনো", "ano", "bring", "আন", "an", "আনুন", "anun")),
 ("poro",  ("পড়ো", "poro", "read", "পড়", "por", "পড়ুন", "porun")),
 ("kholo", ("খোলো", "kholo", "open", "খোল", "khol", "খুলুন", "khulun")),
 ("bondho",("বন্ধ করো", "bondho koro", "close", "বন্ধ কর", "bondho kor", "বন্ধ করুন", "bondho korun")),
 ("tolo",  ("তোলো", "tolo", "pick up", "তোল", "tol", "তুলুন", "tulun")),
 ("rakho", ("রাখো", "rakho", "put down", "রাখ", "rakh", "রাখুন", "rakhun")),
 ("dhoro", ("ধরো", "dhoro", "hold, catch", "ধর", "dhor", "ধরুন", "dhorun")),
 ("jalao", ("জ্বালাও", "jalao", "switch on", "জ্বালা", "jala", "জ্বালান", "jalan")),
 ("nebhao",("নেভাও", "nebhao", "switch off", "নেভা", "nebha", "নেভান", "nebhan")),
]
A = dict(ACTIONS)
EXTRA = [("দাও", "dao", "give"), ("বসো", "boso", "sit down"), ("ওঠো", "otho", "stand up"), ("দেখো", "dekho", "look"), ("শোনো", "shono", "listen")]
PORO_WEAR = ("পরো", "poro", "wear, put on")

OBJECTS = {  # key: (bn, roman, english)
 "boi": ("বই", "boi", "book"), "bol": ("বল", "bol", "ball"), "juto": ("জুতো", "juto", "shoes"), "glas": ("গ্লাস", "glas", "glass"),
 "chamoch": ("চামচ", "chamoch", "spoon"), "dorja": ("দরজা", "dorja", "door"), "janala": ("জানালা", "janala", "window"), "lait": ("লাইট", "lait", "light"),
 "balish": ("বালিশ", "balish", "pillow"), "pensil": ("পেন্সিল", "pensil", "pencil"),
}
COLOURS = [("লাল", "lal", "red"), ("নীল", "nil", "blue"), ("হলুদ", "holud", "yellow"), ("সবুজ", "shobuj", "green")]

PAIRS = [  # (object, action, English)
 ("boi", "ano", "Bring the book."), ("boi", "poro", "Read the book."), ("dorja", "kholo", "Open the door."), ("dorja", "bondho", "Close the door."),
 ("lait", "jalao", "Switch on the light."), ("lait", "nebhao", "Switch off the light."), ("bol", "tolo", "Pick up the ball."), ("bol", "dhoro", "Catch the ball."),
 ("juto", "rakho", "Put the shoes down."), ("glas", "ano", "Bring the glass."), ("janala", "kholo", "Open the window."), ("janala", "bondho", "Close the window."),
 ("pensil", "tolo", "Pick up the pencil."), ("chamoch", "ano", "Bring the spoon."), ("balish", "rakho", "Put the pillow down."), ("glas", "dhoro", "Hold the glass."),
]
GOES = [  # (verb with -তে, helper, English)
 (("ঘুমাতে", "ghumate"), ("যাও", "jao"), "Go to sleep."), (("খেলতে", "khelte"), ("যাও", "jao"), "Go and play."), (("পড়তে", "porte"), ("বসো", "boso"), "Sit down to study."),
 (("খেতে", "khete"), ("এসো", "esho"), "Come and eat."), (("হাত ধুতে", "hat dhute"), ("যাও", "jao"), "Go and wash your hands."),
]
HELPERS = [("যাও", "jao", "go"), ("বসো", "boso", "sit"), ("এসো", "esho", "come")]

def act_cell(k): a = A[k]; return c(a[0], a[1], a[2])
def obj_cell(k): o = OBJECTS[k]; return c(o[0], o[1], o[2])
def phrase(ok, ak): return (OBJECTS[ok][0] + " " + A[ak][0] + "।", OBJECTS[ok][1] + " " + A[ak][1] + ".")

# ---------- exercises ----------
def others(items, keep, n=2): 
    pool = [i for i in items if i != keep]; rng.shuffle(pool); return pool[:n]

ACT_KEYS = [k for k, _ in ACTIONS]
OBJ_KEYS = list(OBJECTS)
POOL = []

# 1. what does this action word mean? (Bengali -> English) and 2. which word means ...? (English -> Bengali)
for k in ACT_KEYS:
    bn, ro, en = A[k][:3]
    wrong = others(ACT_KEYS, k)
    POOL.append(tg("What does it mean?", PICK("What does this word mean?", [en] + [A[w][2] for w in wrong], 0, f"{bn} ({ro}) means '{en}'. It is a command: you say it to someone and they do it.", "Choose the English meaning.", sentence=c(bn, ro))))
    POOL.append(tg("Find the word", PICK(f"Which word means '{en}'?", [c(bn, ro)] + [c(A[w][0], A[w][1]) for w in wrong], 0, f"{bn} ({ro}) is the command for '{en}'.", "Choose the Bengali command.")))
for k in OBJ_KEYS:
    bn, ro, en = OBJECTS[k]
    wrong = others(OBJ_KEYS, k)
    POOL.append(tg("Object words", PICK("What does this word mean?", [en] + [OBJECTS[w][2] for w in wrong], 0, f"{bn} ({ro}) means '{en}'.", "Choose the English meaning.", sentence=c(bn, ro))))
    POOL.append(tg("Object words", PICK(f"Which word is the {en}?", [c(bn, ro)] + [c(OBJECTS[w][0], OBJECTS[w][1]) for w in wrong], 0, f"{bn} ({ro}) is the {en}.", "Choose the Bengali word.")))

# 3. fill the object, 4. fill the action
for ok, ak, en in PAIRS:
    bn, ro = phrase(ok, ak)
    ob = OBJECTS[ok]; ac = A[ak]
    wo = others(OBJ_KEYS, ok); wa = others(ACT_KEYS, ak)
    POOL.append(tg("Fill the object", FILL(bn.replace(ob[0], "___", 1), ro.replace(ob[1], "___", 1), [obj_cell(ok)] + [obj_cell(w) for w in wo], 0,
        f"{bn} ({ro}) means '{en}' The object comes first: {ob[0]} ({ob[2]}), then the action: {ac[0]}.", "Choose the object that completes the command.", en=en)))
    POOL.append(tg("Fill the action", FILL(bn.replace(ac[0], "___", 1), ro.replace(ac[1], "___", 1), [act_cell(ak)] + [act_cell(w) for w in wa], 0,
        f"{bn} ({ro}) means '{en}' {ac[0]} is the command for '{ac[2]}'.", "Choose the command that completes the sentence.", en=en)))

# 5. English -> Bengali phrase, 6. Bengali -> English phrase
for ok, ak, en in PAIRS:
    right = phrase(ok, ak)
    w_act = others(ACT_KEYS, ak, 1)[0]; w_obj = others(OBJ_KEYS, ok, 1)[0]
    a2 = phrase(ok, w_act); o2 = phrase(w_obj, ak)
    POOL.append(tg("Say it in Bengali", MEAN(en, [c(*right), c(*a2), c(*o2)], 0, f"{right[0]} ({right[1]}) means '{en}' Object first, then the action.",
        wrong=["", f"This changes the action: {a2[0]} is a different command.", f"This changes the object: {o2[0]} is about another thing."])))
    POOL.append(tg("Say it in English", PICK("What does this mean?", [en] + [f"{A[w_act][2].split(',')[0].capitalize()} the {OBJECTS[ok][2]}.", f"{A[ak][2].split(',')[0].capitalize()} the {OBJECTS[w_obj][2]}."], 0,
        f"{right[0]} ({right[1]}) means '{en}'", "Choose the English meaning.", sentence=c(*right))))

# 7. word order
ORDER_PAIRS = [("boi", "ano"), ("dorja", "kholo"), ("lait", "jalao"), ("bol", "tolo"), ("juto", "rakho"), ("glas", "ano"), ("janala", "bondho"), ("boi", "poro")]
for ok, ak in ORDER_PAIRS:
    en = next(e for o_, a_, e in PAIRS if o_ == ok and a_ == ak)
    right = phrase(ok, ak)
    rev = (A[ak][0] + " " + OBJECTS[ok][0] + "।", A[ak][1] + " " + OBJECTS[ok][1] + ".")
    noun = (OBJECTS[ok][0] + " " + {"ano": "আনা", "kholo": "খোলা", "jalao": "জ্বালানো", "tolo": "তোলা", "rakho": "রাখা", "bondho": "বন্ধ করা", "poro": "পড়া"}[ak] + "।",
            OBJECTS[ok][1] + " " + {"ano": "ana", "kholo": "khola", "jalao": "jalano", "tolo": "tola", "rakho": "rakha", "bondho": "bondho kora", "poro": "pora"}[ak] + ".")
    POOL.append(tg("Word order", SPOT([c(*right), c(*rev), c(*noun)], 0, f"{right[0]} ({right[1]}) is the command '{en}' In Bengali the object comes first and the command comes last.", "Only one is a correct command. Choose it.",
        wrong=["", "The command comes last in Bengali, not first. Say the object first.", "This is the name of the action ('to bring', 'to open'). To tell someone to do it, use the command form."])))

# 8. read or wear (পড়ো or পরো)
for obj, en_, right_is_wear in [(("জামা", "jama"), "Put on your shirt.", True), (("জুতো", "juto"), "Put on your shoes.", True), (("বই", "boi"), "Read the book.", False), (("চিঠি", "chithi"), "Read the letter.", False)]:
    right = PORO_WEAR[:2] if right_is_wear else A["poro"][:2]
    wrong_ = A["poro"][:2] if right_is_wear else PORO_WEAR[:2]
    fillbn = obj[0] + " ___।"; fillro = obj[1] + " ___."
    POOL.append(tg("Read or wear", FILL(fillbn, fillro, [c(*right), c(*wrong_), act_cell("dhoro")], 0,
        (f"{obj[0]} is clothing, so the word is {PORO_WEAR[0]} (wear). It sounds the same as the other word, but the spelling is different." if right_is_wear else f"{obj[0]} is something you read, so the word is {A['poro'][0]} (read). It sounds the same as the word for wear, but the spelling is different."),
        "Choose the word that fits the object.",
        wrong=["", ("This is the word for 'read'. Clothes take পরো." if right_is_wear else "This is the word for 'wear'. Books and letters take পড়ো."), "This means 'hold, catch'."], en=en_)))

# 9. go and do
for (v, h, en) in GOES:
    bn, ro = v[0] + " " + h[0] + "।", v[1] + " " + h[1] + "."
    hen = next(x[2] for x in HELPERS if x[0] == h[0])
    wrong_h = [x for x in HELPERS if x[0] != h[0]]
    POOL.append(tg("Go and do", FILL(v[0] + " ___।", v[1] + " ___.", [c(h[0], h[1], hen)] + [c(x[0], x[1], x[2]) for x in wrong_h], 0,
        f"{bn} ({ro}) means '{en}' Put -তে on the action, then say যাও (go), বসো (sit) or এসো (come).", "Choose the word that completes the phrase.", en=en)))
    other_v = next(g for g in GOES if g[0][0] != v[0])
    POOL.append(tg("Say it in Bengali", MEAN(en, [c(bn, ro), c(v[0] + " " + wrong_h[0][0] + "।", v[1] + " " + wrong_h[0][1] + "."), c(other_v[0][0] + " " + h[0] + "।", other_v[0][1] + " " + h[1] + ".")], 0,
        f"{bn} ({ro}) means '{en}'",
        wrong=["", "The action is right, but the second word is different, so the meaning changes.", "The second word is right, but the action is different."])))

# 10. colour
for col, ok_, noun_bn, noun_ro, ak, en in [(COLOURS[0], "bol", "বলটা", "bolta", "ano", "Bring the red ball."), (COLOURS[1], "boi", "বইটা", "boita", "ano", "Bring the blue book."),
        (COLOURS[2], "glas", "গ্লাসটা", "glasta", "ano", "Bring the yellow glass."), (COLOURS[3], "pensil", "পেন্সিলটা", "pensilta", "tolo", "Pick up the green pencil."), (COLOURS[0], "bol", "বলটা", "bolta", "tolo", "Pick up the red ball."),
        (COLOURS[1], "bol", "বলটা", "bolta", "dhoro", "Catch the blue ball.")]:
    right = (f"{col[0]} {noun_bn} {A[ak][0]}।", f"{col[1]} {noun_ro} {A[ak][1]}.")
    oc = next(x for x in COLOURS if x != col)
    wrong_col = (f"{oc[0]} {noun_bn} {A[ak][0]}।", f"{oc[1]} {noun_ro} {A[ak][1]}.")
    on = next(x for x in ["boi", "bol", "glas", "pensil"] if x != ok_)
    nb, nr = OBJECTS[on][0] + "টা", OBJECTS[on][1] + "ta"
    wrong_obj = (f"{col[0]} {nb} {A[ak][0]}।", f"{col[1]} {nr} {A[ak][1]}.")
    POOL.append(tg("Add a colour", MEAN(en, [c(*right), c(*wrong_col), c(*wrong_obj)], 0, f"{right[0]} ({right[1]}) means '{en}' The colour comes before the object: {col[0]} ({col[2]}) {noun_bn}.",
        wrong=["", "This has a different colour.", "This has a different object."])))

# 11. polite form
for k in ACT_KEYS:
    a = A[k]
    subj = {"ano": ("বই", "boi"), "poro": ("বই", "boi"), "kholo": ("দরজা", "dorja"), "bondho": ("জানালা", "janala"), "tolo": ("বল", "bol"), "rakho": ("জুতো", "juto"), "dhoro": ("বল", "bol"), "jalao": ("লাইট", "lait"), "nebhao": ("লাইট", "lait")}[k]
    src = (f"{subj[0]} {a[0]}।", f"{subj[1]} {a[1]}.")
    pol = (f"{subj[0]} {a[5]}।", f"{subj[1]} {a[6]}.")
    fam = (f"{subj[0]} {a[3]}।", f"{subj[1]} {a[4]}.")
    POOL.append(tg("Polite form", TURN(src[0], src[1], [c(*pol), c(*fam), c(*src)], 0,
        f"{pol[0]} ({pol[1]}) is the polite command, for an elder or someone you have just met. {a[0]} is the familiar form (তুমি), and {a[3]} is the very familiar form (তুই).",
        "Make this command polite, as you would say it to an elder (আপনি)."), ))
    POOL[-1]["wrong"] = ["", "This is the very familiar form (তুই). It is too casual for an elder.", "This is the familiar form (তুমি), the same as the sentence above. It is not yet polite."]

# base set: one of each kind
KINDS = ["What does it mean?", "Find the word", "Object words", "Fill the object", "Fill the action", "Say it in Bengali", "Say it in English", "Word order", "Read or wear", "Go and do", "Add a colour", "Polite form"]
BASE = []; used = set()
for kd in KINDS:
    ex = next(p for p in POOL if p["tag"] == kd and id(p) not in used)
    used.add(id(ex)); e2 = dict(ex); e2.pop("tag", None); BASE.append(e2)
POOL = [p for p in POOL if id(p) not in used]

# ---------- the lesson ----------
def act_row(k, ex_bn, ex_ro, ex_en):
    a = A[k]; return [c(a[0], a[1]), a[2], c(ex_bn, ex_ro, ex_en)]

TOPICS = [finish(dict(id="commands", title=("নতুন নির্দেশ", "Notun nirdesh", "New commands"),
 blurb="Action words, household objects and short commands: Boi ano, Darja kholo, Light jalao. Say it, act it out, and practice.",
 sections=[
  dict(id="intro", title="Commands: say it, and it gets done", blocks=[
   P("A command tells someone to do something. In Bengali a command is very short: just the thing, then the action. You do not need a word for 'you', and you do not need a helper word. The action word is the whole command."),
   RULE("Object first, then the action", "Say what you mean first (the book, the door, the light), then the action word. The action word always comes last.", [
     M("বই আনো।", "boi ano.", "Bring the book."), M("দরজা খোলো।", "dorja kholo.", "Open the door."), M("লাইট জ্বালাও।", "lait jalao.", "Switch on the light.")]),
   TABLE(["Part", "Bengali", "Meaning"], [["1. The thing", c("বই", "boi", "book"), "what you want"], ["2. The action", c("আনো", "ano", "bring"), "what to do with it"], ["Together", c("বই আনো।", "boi ano.", "Bring the book."), "a full command"]], "Two words make a command"),
   NOTE("All the commands in this lesson are the familiar form (তুমি): the form you use with a child, a friend or someone your own age. There is a small table of the polite form near the end."),
   LIST(["Learn the action words first, one at a time. Say the word and act it out.", "Learn the objects. Show the real thing, say the word twice, then ask বই কোথায়? (boi kothay? Where is the book?) and let the learner point.", "Put them together: object first, then the action. The learner does the action.", "Add a colour once it is easy: লাল বলটা আনো (bring the red ball).", "Finish with the go-and-do phrases: ঘুমাতে যাও (go to sleep)."], ordered=True, title="How to practice: say it, act it, do it"),
  ]),

  dict(id="actions", title="Action words", blocks=[
   P("Say each word and act it out. Then say it again, and the learner does the action. These nine are the ones you will use all day."),
   TABLE(["Say", "Meaning", "Example"], [
     act_row("ano", "বই আনো।", "boi ano.", "Bring the book."), act_row("poro", "বই পড়ো।", "boi poro.", "Read the book."), act_row("kholo", "দরজা খোলো।", "dorja kholo.", "Open the door."),
     act_row("bondho", "দরজা বন্ধ করো।", "dorja bondho koro.", "Close the door."), act_row("tolo", "বল তোলো।", "bol tolo.", "Pick up the ball."), act_row("rakho", "জুতো রাখো।", "juto rakho.", "Put the shoes down."),
     act_row("dhoro", "বল ধরো।", "bol dhoro.", "Catch the ball."), act_row("jalao", "লাইট জ্বালাও।", "lait jalao.", "Switch on the light."), act_row("nebhao", "লাইট নেভাও।", "lait nebhao.", "Switch off the light."),
   ], "Nine action words"),
   NOTE("ধরো (dhoro) is both 'hold' and 'catch'. If you hold your hand out for the ball, it means catch. If you hand over a glass, it means hold."),
   H("One sound, two words: পড়ো and পরো"),
   P("পড়ো (read) and পরো (wear) sound the same, and in romanization both are poro. They are spelled with different letters: ড় for read and র for wear. The object tells you which one it is."),
   TABLE(["Say", "Meaning", "Spelling"], [
     [c("বই পড়ো।", "boi poro.", "Read the book."), "read", "পড়ো, with ড়"], [c("জামা পরো।", "jama poro.", "Put on your shirt."), "wear", "পরো, with র"],
     [c("জুতো পরো।", "juto poro.", "Put on your shoes."), "wear", "পরো, with র"], [c("চিঠি পড়ো।", "chithi poro.", "Read the letter."), "read", "পড়ো, with ড়"],
   ], "Read or wear"),
   H("A few more"),
   TABLE(["Say", "Meaning", "Example"], [
     [c(w[0], w[1]), w[2], c(e[0], e[1], e[2])] for w, e in zip(EXTRA, [("আমাকে বইটা দাও।", "amake boita dao.", "Give me the book."), ("এখানে বসো।", "ekhane boso.", "Sit here."), ("এবার ওঠো।", "ebar otho.", "Now stand up."), ("দেখো!", "dekho!", "Look!"), ("শোনো!", "shono!", "Listen!")])
   ], "Five extra action words"),
  ]),

  dict(id="objects", title="Household objects", blocks=[
   P("Show the real object, say the word twice, then ask where it is. The learner points."),
   TABLE(["Word", "Meaning", "Ask", "Answer"], [
     [c(o[0], o[1]), o[2], c(o[0] + " কোথায়?", o[1] + " kothay?"), c("এই যে " + o[0] + "।", "ei je " + o[1] + ".")] for o in OBJECTS.values()
   ], "Ten things in the house"),
   LIST(["বই কোথায়? (boi kothay?) means 'Where is the book?'. The learner points and you say: এই যে বই। (ei je boi.), 'Here is the book.'", "Add -টা (-ta) to point at one particular thing: বইটা (boita), the book; বলটা (bolta), the ball. It is like saying 'the'.", "লাইট (light), গ্লাস (glass) and পেন্সিল (pencil) are English words that Bengali uses as its own."], ordered=False, title="Pointing"),
  ]),

  dict(id="phrases", title="Put them together", blocks=[
   P("Object first, then the action. Say it, and the learner does it."),
   TABLE(["Say", "Meaning"], [[c(*phrase(ok, ak)), en] for ok, ak, en in [("boi", "ano", "Bring the book."), ("boi", "poro", "Read the book."), ("dorja", "kholo", "Open the door."), ("dorja", "bondho", "Close the door."), ("lait", "jalao", "Switch on the light."), ("lait", "nebhao", "Switch off the light."), ("bol", "tolo", "Pick up the ball."), ("bol", "dhoro", "Catch the ball."), ("juto", "rakho", "Put the shoes down."), ("glas", "ano", "Bring the glass.")]], "Ten commands"),
   H("A few more to try"),
   EXS([M("জানালা খোলো।", "janala kholo.", "Open the window."), M("জানালা বন্ধ করো।", "janala bondho koro.", "Close the window."), M("পেন্সিল তোলো।", "pensil tolo.", "Pick up the pencil."), M("চামচ আনো।", "chamoch ano.", "Bring the spoon."), M("বালিশ রাখো।", "balish rakho.", "Put the pillow down."), M("গ্লাস ধরো।", "glas dhoro.", "Hold the glass.")], "More commands"),
   H("Add a colour"),
   P("When the plain commands are easy, add a colour the learner knows. The colour goes before the object. Add -টা to the object."),
   TABLE(["Say", "Meaning"], [[c("লাল বলটা আনো।", "lal bolta ano."), "Bring the red ball."], [c("নীল বইটা আনো।", "nil boita ano."), "Bring the blue book."], [c("হলুদ গ্লাসটা আনো।", "holud glasta ano."), "Bring the yellow glass."], [c("সবুজ পেন্সিলটা তোলো।", "shobuj pensilta tolo."), "Pick up the green pencil."]], "Colour, object, action"),
   TABLE(["Colour", "Meaning"], [[c(x[0], x[1]), x[2]] for x in COLOURS], "Four colours"),
  ]),

  dict(id="go", title="Go-and-do phrases", blocks=[
   P("To tell someone to go and do something, put -তে on the action word, then add যাও (go), বসো (sit) or এসো (come)."),
   TABLE(["Say", "Meaning", "Pattern"], [
     [c("ঘুমাতে যাও।", "ghumate jao."), "Go to sleep.", "ঘুমানো + তে + যাও"], [c("খেলতে যাও।", "khelte jao."), "Go and play.", "খেলা + তে + যাও"], [c("পড়তে বসো।", "porte boso."), "Sit down to study.", "পড়া + তে + বসো"],
     [c("খেতে এসো।", "khete esho."), "Come and eat.", "খাওয়া + তে + এসো"], [c("হাত ধুতে যাও।", "hat dhute jao."), "Go and wash your hands.", "ধোয়া + তে + যাও"],
   ], "Four phrases and one more"),
   TABLE(["Word", "Meaning"], [[c(h[0], h[1]), h[2]] for h in HELPERS], "The three helper words"),
   NOTE("খেতে এসো (come and eat) is the phrase to hear at every meal. Use it the same way with any action: খেলতে এসো (come and play)."),
  ]),

  dict(id="levels", title="Polite, familiar and very familiar", blocks=[
   P("The command changes with the person you are speaking to. Use the familiar form (তুমি) with a child and a friend. Use the polite form (আপনি) with an elder or a guest. The very familiar form (তুই) is for close friends and younger family only."),
   TABLE(["Meaning", "Very familiar (তুই)", "Familiar (তুমি)", "Polite (আপনি)"], [[v[2], c(v[3], v[4]), c(v[0], v[1]), c(v[5], v[6])] for _, v in ACTIONS], "The same command at three levels"),
   H("Do not: negative commands"),
   P("For 'do not', put না after the command. The command takes a slightly different form."),
   EXS([M("দরজা খুলো না।", "dorja khulo na.", "Do not open the door."), M("জানালা খুলো না।", "janala khulo na.", "Do not open the window."), M("বলটা ফেলো না।", "bolta phelo na.", "Do not drop the ball."), M("দরজা বন্ধ কোরো না।", "dorja bondho koro na.", "Do not close the door.")], "Do not do it"),
   NOTE("The command for 'open' is খোলো, but the 'do not open' form is খুলো না. This vowel change happens with a few verbs. Learn it as a pair."),
  ]),

  dict(id="mistakes", title="Mistakes to avoid", blocks=[
   MISTAKES([
     (M("আনো বই।", "ano boi.", ""), M("বই আনো।", "boi ano.", ""), "The action comes last. Say the thing first, then the action."),
     (M("জামা পড়ো।", "jama poro.", ""), M("জামা পরো।", "jama poro.", ""), "পড়ো is 'read'. For clothes use পরো. They sound the same but are spelled differently."),
     (M("বই আনা।", "boi ana.", ""), M("বই আনো।", "boi ano.", ""), "আনা is the name of the action ('to bring'). To tell someone to do it, use আনো."),
     (M("খেলে যাও।", "khele jao.", ""), M("খেলতে যাও।", "khelte jao.", ""), "Use -তে before যাও. খেলে যাও means 'play and then go'."),
     (M("দরজা খুলো।", "dorja khulo.", ""), M("দরজা খোলো।", "dorja kholo.", ""), "The command is খোলো. খুলো is used only in 'do not' (খুলো না)."),
   ], title="Wrong and right"),
  ]),
 ],
 exercises=BASE, pool=POOL, draw=10))]
