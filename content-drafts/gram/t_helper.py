"""Helper verbs (সাহায্যকারী ক্রিয়া): পারা, পাওয়া, চাওয়া, হবে / হয়, and the -এ helpers নেওয়া, দেওয়া, যাওয়া, পড়া, ফেলা.
Based on the teacher's handout 'Helper verbs in Bengali', with more examples, person tables, negatives and practice."""
from hv_data import *
from pool_helper import POOL, BASE

S = SENT
HEAD = ["Main verb", "আমি", "তুই", "তুমি", "আপনি / তিনি", "সে"]
HS = helper_sentence

def person_cell(i): return c(PERSONS[i][0], PERSONS[i][1], ["I / we", "you (very familiar)", "you (familiar)", "you / he, she (respectful)", "he / she / they"][i])
def helper_table(h, tenses, title, neg=False):
    names = {"pres": "now (present)", "cont": "right now (-ছ-)", "fut": "will (future)", "past": "could (past)"}
    head = ["Person"] + [names[t] for t in tenses]
    rows = []
    for i in range(5):
        r = [person_cell(i)]
        for t in tenses:
            f = HELP[h][t][i]
            r.append(c(f["bn"] + (" না" if neg else ""), f["ro"] + (" na" if neg else "")))
        rows.append(r)
    return TABLE(head, rows, title)
def main_table(keys, title):
    return TABLE(["Main verb", "-তে form (to …)", "-এ form (having …)"], [[c(MAIN[k][0] + " (" + MAIN[k][2] + ")", MAIN[k][1]), c(*MAIN[k][3]), c(*MAIN[k][4])] for k in keys], title)
def sents(helper, picks, tense="pres", neg=False, q=False):
    return [HS(i, DOES[d], helper, tense, neg, q) for i, d in picks]

TOPICS = [finish(dict(id="helper", title=("সাহায্যকারী ক্রিয়া", "Shahajjokari kriya", "Helper verbs"),
 blurb="Bengali has no little words like 'can' or 'want to'. It adds a second verb instead: পারা (can), পাওয়া (can see or hear), চাওয়া (want to), হবে (have to), and the -এ helpers নেওয়া, দেওয়া, যাওয়া, পড়া and ফেলা. How they work, how they change, how to make them negative, and practice.",
 sections=[
  dict(id="what", title="What is a helper verb?", blocks=[
   P("Sometimes Bengali uses two verbs together. The main verb says what the action is (hear, do, eat, go). The helper verb adds an extra idea: can, want to, have to, for someone, completely. English does the same with little words like 'can', 'want to' and 'have to'. Bengali has no such little words, so it adds a second verb."),
   TABLE(["English", "Bengali", "Main verb + helper"], [
     ["I can speak", c("আমি বলতে পারি", "ami bolte pari"), "বলতে + পারি (bolte + pari)"], ["I want to go", c("আমি যেতে চাই", "ami jete chai"), "যেতে + চাই (jete + chai)"], ["I have to buy", c("আমাকে কিনতে হবে", "amake kinte hobe"), "কিনতে + হবে (kinte + hobe)"],
   ], "English words become a second verb"),
   P("Compare: আমি বলি (ami boli) means 'I speak'. আমি বলতে পারি (ami bolte pari) means 'I can speak'. The first verb carries the meaning; the second one carries the extra idea."),
   H("Two patterns"),
   P("There are two ways to join a helper to a main verb. The difference is the ending of the main verb."),
   TABLE(["", "Pattern 1", "Pattern 2"], [
     ["Main verb takes", c("-তে (to …)", "-te"), c("-এ (having …)", "-e")],
     ["Example", c("বলতে পারি", "bolte pari"), c("খেয়ে নাও", "kheye nao")],
     ["Helpers", "পারা, পাওয়া, চাওয়া, হবে / হয়, শুরু করা, থাকা, দেওয়া, লাগা", "নেওয়া, দেওয়া, যাওয়া, পড়া, ফেলা"],
     ["What the helper adds", "an idea: can, want to, have to, start, keep on, let", "a feeling: for yourself, for someone, change, sudden, completely"],
   ], "The two patterns"),
   H("The two forms of the main verb"),
   main_table(list(MAIN)[:14], "Main verbs in their -তে and -এ forms"),
   NOTE("You have already used some of these: আমি একটু একটু বাংলা পারি, শুনতে পাচ্ছেন?, আমাকে কিনতে হবে, দিতে পারো."),
  ]),

  dict(id="rule", title="The most important rule", blocks=[
   RULE("The main verb never changes. Only the helper changes.", "The main verb stays in the same form for every person and tense. The helper takes the person ending and the tense, just like any other verb. Everything you learned about verb endings applies to the helper.", [("আমি বলতে পারি।", "ami bolte pari.", "I can speak."), ("তুমি বলতে পারো।", "tumi bolte paro.", "You can speak."), ("সে বলতে পারে।", "she bolte pare.", "He / she can speak.")]),
   TABLE(["Person", "Main verb (stays the same)", "Helper (changes)", "Meaning"], [
     [person_cell(0), c("বলতে", "bolte"), c("পারি", "pari"), "I can speak"], [person_cell(1), c("বলতে", "bolte"), c("পারিস", "paris"), "you can speak (very familiar)"],
     [person_cell(2), c("বলতে", "bolte"), c("পারো", "paro"), "you can speak"], [person_cell(3), c("বলতে", "bolte"), c("পারেন", "paren"), "you / Ma can speak (respectful)"], [person_cell(4), c("বলতে", "bolte"), c("পারে", "pare"), "he / she can speak"],
   ], "One main verb, five helpers"),
   H("The helper changes for tense, too"),
   TABLE(["", "Bengali", "Romanized", "Meaning"], [
     ["now", c("আমি বলতে পারি", "ami bolte pari"), "", "I can speak"], ["right now", c("আমি বলতে পারছি", "ami bolte parchhi"), "", "I am able to speak (now)"],
     ["past", c("আমি বলতে পারলাম", "ami bolte parlam"), "", "I could speak"], ["future", c("আমি বলতে পারব", "ami bolte parbo"), "", "I will be able to speak"], ["negative", c("আমি বলতে পারি না", "ami bolte pari na"), "", "I can't speak"],
   ], "Tenses of the helper"),
   LIST(["Find the main verb and put it in its -তে form (or -এ form for pattern 2).", "Choose the helper that carries the idea you want.", "Give the helper the ending for the person and tense. Do not change the main verb.", "For the negative, put না after the helper."], ordered=True, title="Building a sentence"),
   MISTAKES([
     (("তুমি বলতে পারি।", "tumi bolte pari."), ("তুমি বলতে পারো।", "tumi bolte paro."), "The helper takes the ending of the person: তুমি takes পারো, not পারি."),
     (("আমি বলে পারি।", "ami bole pari."), ("আমি বলতে পারি।", "ami bolte pari."), "পারা is pattern 1: the main verb takes -তে (বলতে), not -এ (বলে)."),
   ], title="The helper agrees with the person"),
  ]),

  dict(id="para", title="পারা: can, be able to", blocks=[
   P("পারা (para) means 'can' or 'be able to'. It is for skills and ability: speak, cook, drive, read. The main verb takes -তে."),
   helper_table("para", ["pres", "cont", "fut", "past"], "পারা in every person"),
   H("Examples"),
   EXS(sents("para", [(0, 0), (3, 7), (2, 9), (4, 2)]) + [("আমি বুঝতে পারলাম না।", "ami bujhte parlam na.", "I could not understand."), ("আমি আর খেতে পারব না!", "ami ar khete parbo na!", "I can't eat any more!"), ("আপনি একটু সাহায্য করতে পারেন?", "apni ektu shahajyo korte paren?", "Can you help a little?"),
        ("আমি কি যেতে পারি?", "ami ki jete pari?", "May I go?")], "Can, and could"),
   NOTE("'May I …?' is also আমি কি … পারি?: 'Can I go?' asks both for ability and for permission."),
   H("Questions"),
   EXS(sents("para", [(2, 1), (3, 3), (2, 6)], q=True), "Can you …?"),
   H("Many verbs with পারি"),
   TABLE(["Main verb (-তে)", "I can …", "Meaning"], [[c(MAIN[d[0]][3][0], MAIN[d[0]][3][1]), c(*HS(0, d, "para")[:2]), HS(0, d, "para")[2]] for d in DOES], "One helper, twelve jobs"),
   MISTAKES([
     (("আমি দেখতে পারি।", "ami dekhte pari."), ("আমি দেখতে পাচ্ছি।", "ami dekhte pachchhi."), "For seeing and hearing right now, use পাওয়া, not পারা (see the next section)."),
   ], title="Ability or sense?"),
  ]),

  dict(id="paoa", title="পাওয়া: can see, can hear", blocks=[
   P("For the senses, Bengali uses পাওয়া (paoa), not পারা. It means 'I am able to hear or see it', as if the sound or the sight 'reaches' you. It is mostly used in the present continuous (পাচ্ছি) because it is about what you can hear or see right now."),
   TABLE(["Bengali", "Romanized", "English"], [
     [c("শুনতে পাচ্ছেন?", "shunte pachchhen?"), "shunte pachchhen?", "Can you hear me? (on the phone)"], [c("আমি শুনতে পাচ্ছি না।", "ami shunte pachchhi na."), "ami shunte pachchhi na.", "I can't hear you."],
     [c("আমি দেখতে পাচ্ছি।", "ami dekhte pachchhi."), "ami dekhte pachchhi.", "I can see it."], [c("পাহাড়টা দেখতে পাচ্ছ?", "pahar-ta dekhte pachchho?"), "pahar-ta dekhte pachchho?", "Can you see the hill?"],
   ], "Can hear, can see"),
   helper_table("paoa", ["pres", "cont", "fut", "past"], "পাওয়া in every person"),
   LIST(["পারা is for skills and ability: speak, cook, drive.", "পাওয়া is for what you can hear or see right now.", "Use the present continuous with পাওয়া: শুনতে পাচ্ছি, দেখতে পাচ্ছি."], title="Tip: পারা or পাওয়া?"),
   EXS([("আমি কিছু দেখতে পাচ্ছি না।", "ami kichhu dekhte pachchhi na.", "I can't see anything."), ("মা, শুনতে পাচ্ছেন?", "ma, shunte pachchhen?", "Ma, can you hear me?"), ("তুমি গান শুনতে পাচ্ছ?", "tumi gan shunte pachchho?", "Can you hear the song?"), ("সে কিছুই শুনতে পাচ্ছে না।", "she kichhui shunte pachchhe na.", "He / she can't hear a thing.")], "More examples"),
   MISTAKES([
     (("আমি শুনতে পারি না।", "ami shunte pari na."), ("আমি শুনতে পাচ্ছি না।", "ami shunte pachchhi na."), "'I can't hear you (right now)' uses পাওয়া in the continuous. পারি না would mean 'I am unable to listen' as a skill."),
   ], title="Senses use পাওয়া"),
  ]),

  dict(id="chaoa", title="চাওয়া: want to", blocks=[
   P("চাওয়া (chaoa) means 'want'. With a main verb in its -তে form it means 'want to do something'. The main verb stays the same; চাওয়া takes the person ending."),
   helper_table("chaoa", ["pres", "cont", "fut"], "চাওয়া in every person"),
   H("Examples"),
   EXS(sents("chaoa", [(0, 10), (4, 3), (0, 1), (3, 6)]) + [("মা তোমার সাথে কথা বলতে চান।", "ma tomar shathe kotha bolte chan.", "Ma wants to talk with you.")], "Want to"),
   H("Not wanting"),
   EXS(sents("chaoa", [(0, 1), (2, 6), (4, 0)], neg=True) + [("আমি এখন খেতে চাই না।", "ami ekhon khete chai na.", "I don't want to eat now.")], "Put না after the helper"),
   H("Questions"),
   EXS(sents("chaoa", [(2, 5), (3, 8)], q=True), "Do you want to …?"),
  ]),

  dict(id="hobe", title="হবে / হয়: have to, must", blocks=[
   P("To say you 'have to' do something, Bengali uses the main verb in its -তে form with হবে (will have to) or হয় (always has to). This pattern is special: the person is in the -কে form (আমাকে, তোমাকে), not আমি or তুমি. The helper itself does not change for person: it is হবে or হয় for everybody."),
   TABLE(["Person", "-কে form", "Example", "Meaning"], [[person_cell(i), c(*KE[i]), c(f"{KE[i][0]} কাল যেতে হবে।", f"{KE[i][1]} kal jete hobe."), ["I have to go tomorrow", "you have to go tomorrow (very familiar)", "you have to go tomorrow", "you have to go tomorrow (respectful)", "he / she has to go tomorrow"][i]] for i in range(5)], "Who has to? The -কে form"),
   H("হবে, হয় and the past"),
   TABLE(["Helper", "Use", "Example", "English"], [
     [c("হবে", "hobe"), "will have to, must (a one-time need)", c("আমাকে টিকিট কিনতে হবে।", "amake tikit kinte hobe."), "I have to buy a ticket."],
     [c("হয়", "hoy"), "always has to (a regular need)", c("আমাকে রোজ অফিস যেতে হয়।", "amake roj office jete hoy."), "I have to go to the office every day."],
     [c("হয়েছিল", "hoyechhilo"), "had to (past)", c("আমাকে কাল যেতে হয়েছিল।", "amake kal jete hoyechhilo."), "I had to go yesterday."],
   ], "Three forms"),
   EXS([("আমাকে টিকিট কিনতে হবে।", "amake tikit kinte hobe.", "I have to buy a ticket."), ("তোমাকে কাল যেতে হবে।", "tomake kal jete hobe.", "You have to go tomorrow."), ("আমাকে রোজ অফিস যেতে হয়।", "amake roj office jete hoy.", "I have to go to the office every day."),
        ("আপনাকে একটু অপেক্ষা করতে হবে।", "apnake ektu opekkha korte hobe.", "You will have to wait a little."), ("মাকে ওষুধ খেতে হবে।", "make oshudh khete hobe.", "Ma has to take the medicine.")], "Have to"),
   H("Not having to"),
   EXS([("আমাকে কাল যেতে হবে না।", "amake kal jete hobe na.", "I won't have to go tomorrow."), ("তোমাকে আসতে হবে না।", "tomake aste hobe na.", "You don't have to come.")], "Put না after হবে"),
   MISTAKES([
     (("আমি কাল যেতে হবে।", "ami kal jete hobe."), ("আমাকে কাল যেতে হবে।", "amake kal jete hobe."), "With হবে, the person takes the -কে form: আমাকে, not আমি."),
     (("আমাকে কাল যেতে হব।", "amake kal jete hobo."), ("আমাকে কাল যেতে হবে।", "amake kal jete hobe."), "The helper is always হবে here, for every person. It does not take the আমি ending."),
   ], title="Who has to?"),
  ]),

  dict(id="others", title="More helpers you will hear (pattern 1)", blocks=[
   P("These helpers also take the -তে form of the main verb. You will hear them all the time, so learn them as set phrases."),
   TABLE(["Helper", "Meaning", "Example", "English"], [
     [c("শুরু করা", "shuru kora"), "start", c("আমি খেতে শুরু করলাম।", "ami khete shuru korlam."), "I started eating."],
     [c("থাকা", "thaka"), "keep on", c("বলতে থাকো।", "bolte thako."), "Keep talking."],
     [c("দেওয়া", "deoa"), "let", c("আমাকে যেতে দাও।", "amake jete dao."), "Let me go."],
     [c("লাগা", "laga"), "feel (a taste, a liking)", c("খেতে ভালো লাগে।", "khete bhalo lage."), "It tastes good."],
     [c("ভালোবাসা", "bhalobasha"), "love to", c("আমি মাছ খেতে ভালোবাসি।", "ami machh khete bhalobashi."), "I love eating fish."],
   ], "Other pattern 1 helpers"),
   EXS([("আমি খেতে শুরু করলাম।", "ami khete shuru korlam.", "I started eating."), ("বলতে থাকো।", "bolte thako.", "Keep talking."), ("আমাকে যেতে দাও।", "amake jete dao.", "Let me go."), ("খেতে ভালো লাগে।", "khete bhalo lage.", "It tastes good."), ("আমি মাছ খেতে ভালোবাসি।", "ami machh khete bhalobashi.", "I love eating fish.")], "Start, keep, let, feel, love"),
  ]),

  dict(id="pattern2", title="Pattern 2: main verb + -এ + helper", blocks=[
   P("In pattern 2 the main verb takes the -এ ending (খেয়ে, করে, বলে, দেখে, এসে), and the helper adds a feeling: done for yourself, done for someone, a change, something sudden, or 'all of it, completely'. This is what makes you sound natural."),
   TABLE(["Helper", "What it adds", "Example", "English"], [
     [c("নেওয়া", "neoa"), "for yourself / finish it off", c("খেয়ে নাও", "kheye nao"), "go ahead and eat"],
     [c("নেওয়া", "neoa"), "for yourself / finish it off", c("দেখে নিচ্ছি", "dekhe nichchhi"), "I'm just checking"],
     [c("দেওয়া", "deoa"), "for someone else", c("করে দিচ্ছি", "kore dichchhi"), "I'll do it for you"],
     [c("দেওয়া", "deoa"), "for someone else", c("বলে দাও", "bole dao"), "tell them"],
     [c("যাওয়া", "jaoa"), "change / completely", c("ভুলে গেছি", "bhule gechhi"), "I've forgotten"],
     [c("যাওয়া", "jaoa"), "change / completely", c("পেট ভরে গেছে", "pet bhore gechhe"), "I'm full"],
     [c("পড়া", "poa"), "suddenly / just now", c("এসে পড়েছি", "eshe porechhi"), "we've arrived!"],
     [c("ফেলা", "phela"), "completely / done", c("খেয়ে ফেলেছি", "kheye phelechhi"), "I've eaten it all up"],
   ], "Five helpers that add a feeling"),
   H("Why use them?"),
   P("আমি খেলাম and আমি খেয়ে ফেললাম can both be translated 'I ate', but the second adds 'all of it, done'. A mother says খেয়ে নাও! instead of just খাও! because it sounds warmer and more natural. These helpers make you sound like a native speaker rather than a textbook."),
   H("Look at the pairs"),
   TABLE(["Plain", "With a helper", "The helper adds"], [
     [c("খাও", "khao"), c("খেয়ে নাও", "kheye nao"), "warm, 'go ahead'"], [c("বলো", "bolo"), c("বলে দাও", "bole dao"), "do it for someone: tell them for me"],
     [c("ভুলেছি", "bhulechhi"), c("ভুলে গেছি", "bhule gechhi"), "it has changed: gone from my mind"], [c("খেয়েছি", "kheyechhi"), c("খেয়ে ফেলেছি", "kheye phelechhi"), "all of it, completely"],
   ], "Plain and natural"),
   H("The helper takes the person and tense"),
   TABLE(["Person", "খেয়ে + নেওয়া", "করে + দেওয়া", "খেয়ে + ফেলা"], [[person_cell(i), c("খেয়ে " + VERBS["neoya"]["f"]["cont"][i]["bn"], "kheye " + VERBS["neoya"]["f"]["cont"][i]["ro"]), c("করে " + VERBS["deoya"]["f"]["cont"][i]["bn"], "kore " + VERBS["deoya"]["f"]["cont"][i]["ro"]), c("খেয়ে " + VERBS["phela"]["f"]["perf"][i]["bn"], "kheye " + VERBS["phela"]["f"]["perf"][i]["ro"])] for i in range(5)], "The main verb stays; the helper changes"),
   NOTE("You have already used some of these: পেট ভরে গেছে, খেয়ে নেবেন, শিখিয়ে দেব."),
  ]),

  dict(id="negative", title="Making helper verbs negative", blocks=[
   RULE("Put না after the helper", "Put না (na) after the helper verb. The main verb does not change.", [("আমি বলতে পারি না।", "ami bolte pari na.", "I can't speak."), ("আমি যেতে চাই না।", "ami jete chai na.", "I don't want to go.")]),
   TABLE(["Positive", "Negative"], [
     [c("বলতে পারি", "bolte pari"), c("বলতে পারি না", "bolte pari na")], [c("শুনতে পাচ্ছি", "shunte pachchhi"), c("শুনতে পাচ্ছি না", "shunte pachchhi na")],
     [c("যেতে চাই", "jete chai"), c("যেতে চাই না", "jete chai na")], [c("বুঝতে পারলাম", "bujhte parlam"), c("বুঝতে পারলাম না", "bujhte parlam na")],
     [c("যেতে হবে", "jete hobe"), c("যেতে হবে না", "jete hobe na")], [c("খেতে পারব", "khete parbo"), c("খেতে পারব না", "khete parbo na")],
   ], "The negative of a helper"),
   H("Person by person: বলতে পারি না"),
   TABLE(["Person", "now", "will"], [[person_cell(i), c(HELP["para"]["pres"][i]["bn"] + " না", HELP["para"]["pres"][i]["ro"] + " na"), c(HELP["para"]["fut"][i]["bn"] + " না", HELP["para"]["fut"][i]["ro"] + " na")] for i in range(5)], "পারা, negative: বলতে + helper + না"),
   EXS(sents("para", [(0, 0), (2, 1), (4, 6), (3, 9)], neg=True) + sents("para", [(0, 1), (2, 6)], tense="fut", neg=True), "Negative sentences"),
   MISTAKES([
     (("আমি বলতে না পারি।", "ami bolte na pari."), ("আমি বলতে পারি না।", "ami bolte pari na."), "না goes after the helper, not before it."),
     (("আমি বলি না পারি।", "ami boli na pari."), ("আমি বলতে পারি না।", "ami bolte pari na."), "Keep the main verb in its -তে form. না comes at the end."),
   ], title="Where does না go?"),
  ]),

  dict(id="state", title="Another helper: -এ + আছি (a state)", blocks=[
   P("You can also join a main verb in its -এ form with আছি / আছ / আছেন / আছে to describe a state: the result of an action that is still going on. The main verb stays the same; আছি takes the person ending."),
   TABLE(["Bengali", "Romanized", "English"], [
     [c("আমি বসে আছি।", "ami boshe achhi."), "ami boshe achhi.", "I am sitting."], [c("সে ঘুমিয়ে আছে।", "she ghumiye achhe."), "she ghumiye achhe.", "He / she is asleep."],
     [c("তুমি দাঁড়িয়ে আছ।", "tumi dnariye achho."), "tumi dnariye achho.", "You are standing."], [c("আপনি জেগে আছেন?", "apni jege achhen?"), "apni jege achhen?", "Are you awake?"],
   ], "A state with আছি"),
   NOTE("Compare with the future perfect from the tenses lesson: করে থাকব uses the same idea, with থাকা in the future: -এ form + helper."),
  ]),

  dict(id="useful", title="Useful sentences for Tripura", blocks=[
   P("These sentences use the helpers you have just learned. They are the ones you will say most often when you visit."),
   TABLE(["Bengali", "English"], [
     [c("আমি একটু একটু বাংলা বলতে পারি।", "ami ektu ektu bangla bolte pari."), "I can speak a little Bengali."],
     [c("আমি বুঝতে পারছি না, একটু আস্তে বলবেন?", "ami bujhte parchhi na, ektu aste bolben?"), "I don't understand, could you speak slowly?"],
     [c("মা, শুনতে পাচ্ছেন?", "ma, shunte pachchhen?"), "Ma, can you hear me?"],
     [c("আমি আর খেতে পারব না!", "ami ar khete parbo na!"), "I can't eat any more!"],
     [c("আমি মাছ খেতে ভালোবাসি।", "ami machh khete bhalobashi."), "I love eating fish."],
     [c("আমি আপনার জন্য কিছু করে দিতে পারি?", "ami apnar jonno kichhu kore dite pari?"), "Can I do something for you?"],
     [c("আমি নাম ভুলে গেছি!", "ami nam bhule gechhi!"), "I've forgotten the name!"],
   ], "Useful sentences"),
  ]),

  dict(id="summary", title="Summary", blocks=[
   TABLE(["Helper", "Main verb takes", "Idea", "Example"], [
     [c("পারা", "para"), "-তে", "can (skill, ability)", c("বলতে পারি", "bolte pari")], [c("পাওয়া", "paoa"), "-তে", "can see / hear", c("শুনতে পাচ্ছি", "shunte pachchhi")],
     [c("চাওয়া", "chaoa"), "-তে", "want to", c("যেতে চাই", "jete chai")], [c("হবে / হয়", "hobe / hoy"), "-তে (person in -কে)", "have to", c("আমাকে যেতে হবে", "amake jete hobe")],
     [c("নেওয়া", "neoa"), "-এ", "for yourself", c("খেয়ে নাও", "kheye nao")], [c("দেওয়া", "deoa"), "-এ", "for someone", c("করে দিচ্ছি", "kore dichchhi")],
     [c("যাওয়া", "jaoa"), "-এ", "change / completely", c("ভুলে গেছি", "bhule gechhi")], [c("পড়া", "poa"), "-এ", "suddenly", c("এসে পড়েছি", "eshe porechhi")], [c("ফেলা", "phela"), "-এ", "all of it, done", c("খেয়ে ফেলেছি", "kheye phelechhi")],
   ], "Helper verbs at a glance"),
   LIST(["The main verb never changes for person or tense. The helper changes.", "For the negative, put না after the helper.", "পারা is for skills; পাওয়া is for what you can see or hear now.", "With হবে / হয় the person takes the -কে form."], title="Remember"),
  ]),
 ],
 exercises=BASE,
 pool=POOL, draw=15))]
