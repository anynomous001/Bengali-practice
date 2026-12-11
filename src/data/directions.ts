// "Getting around" (Speaking course): directions for asking the way and understanding the answer.
// Server-only content: the page reads it after requireAccess() and passes it to the reader and the practice as props.
// Three little maps of our own (a Kolkata lane, a market, a railway station). Every route is a list of steps that the tests walk on the map,
// so a "ডান দিকে" in the Bengali is always a right turn on the drawing. Spelling follows the teacher's list: ডান দিকে / বাঁ দিকে.
// All Bengali here was written for review by the teacher (content-drafts/review-directions.md).
import type { RoadMap, Route } from "@/lib/directions";
import type { TItem } from "@/data/sentence-tiles";

export type Say = [bn: string, ro: string, en: string];
export type WordGroup = { title: string; note?: string; items: Say[] };
export type PhraseGroup = { title: string; note?: string; items: Say[] };

export const GA_LESSON_ID = "speaking/getting-around";
export const GA_PASS_PCT = 70;

export const GA_WORDS: WordGroup[] = [
  { title: "Turning and going", items: [
    ["সোজা", "shoja", "straight"],
    ["সোজা যান", "shoja jan", "go straight"],
    ["ডান দিকে", "dan dike", "to the right (the right side)"],
    ["বাঁ দিকে", "ba dike", "to the left (the left side)"],
    ["ঘুরুন", "ghurun", "turn (polite)"],
    ["এগিয়ে যান", "egiye jan", "go ahead, keep going"],
    ["থামুন", "thamun", "stop (polite)"],
    ["ফিরে যান", "fire jan", "go back"],
    ["আবার", "abar", "again"],
  ] },
  { title: "On the road", items: [
    ["মোড়", "mor", "corner, junction, turning"],
    ["রাস্তা", "rasta", "road, way"],
    ["গলি", "goli", "lane, alley"],
    ["বড় রাস্তা", "boro rasta", "main road"],
    ["সিগন্যাল", "signyal", "traffic light"],
    ["ওভারব্রিজ", "ovarbrij", "footbridge"],
    ["পাড়া", "para", "neighborhood"],
  ] },
  { title: "Where is it?", items: [
    ["সামনে", "shamne", "in front, ahead"],
    ["পিছনে", "pichhone", "behind"],
    ["পাশে", "pashe", "beside, next to"],
    ["কাছে", "kachhe", "near"],
    ["দূরে", "dure", "far"],
    ["উল্টো দিকে", "ulto dike", "on the opposite side"],
    ["মাঝখানে", "majhkhane", "in the middle"],
    ["এখানে", "ekhane", "here"],
    ["ওখানে", "okhane", "there"],
    ["ওই যে", "oi je", "there it is (look!)"],
  ] },
  { title: "Joining words", note: "These little words join a place to the rest of the sentence.", items: [
    ["থেকে", "theke", "from"],
    ["পর্যন্ত", "porjonto", "up to, as far as"],
    ["পেরিয়ে", "periye", "after crossing, past"],
    ["দিয়ে", "diye", "along, through"],
    ["আগে", "age", "before"],
    ["পরে", "pore", "after, later"],
    ["পরের মোড়", "porer mor", "the next junction"],
  ] },
  { title: "Counting corners", items: [
    ["প্রথম", "prothom", "first"],
    ["দ্বিতীয়", "ditiyo", "second"],
    ["তৃতীয়", "tritiyo", "third"],
    ["চতুর্থ", "choturtho", "fourth"],
  ] },
  { title: "How far?", items: [
    ["কত দূর", "koto dur", "how far"],
    ["বেশি দূর নয়", "beshi dur noy", "not far"],
    ["পাঁচ মিনিট", "panch minit", "five minutes"],
    ["হেঁটে", "hete", "on foot"],
    ["রিকশায়", "rikshay", "by rickshaw"],
  ] },
];

/** Words that follow a place: the place takes -এর (or -র), then the position word. */
export const GA_AFTER_PLACE: Say[] = [
  ["মন্দিরের পাশে", "mondirer pashe", "beside the temple"],
  ["মন্দিরের সামনে", "mondirer shamne", "in front of the temple"],
  ["স্কুলের পিছনে", "skuler pichhone", "behind the school"],
  ["মোড়ের কাছে", "morer kachhe", "near the junction"],
  ["স্টেশন থেকে", "steshon theke", "from the station"],
  ["স্টেশন পর্যন্ত", "steshon porjonto", "as far as the station"],
  ["দ্বিতীয় মোড়ে", "ditiyo more", "at the second junction (-এ means “at”)"],
  ["রাস্তা পেরিয়ে", "rasta periye", "after crossing the road"],
];

export const GA_ASK: PhraseGroup[] = [
  { title: "Asking where a place is", items: [
    ["শুনুন, স্টেশন কোথায়?", "shunun, steshon kothay?", "Excuse me, where is the station?"],
    ["স্টেশনে কীভাবে যাব?", "steshone kibhabe jabo?", "How do I get to the station?"],
    ["কাছে কোনো ওষুধের দোকান আছে?", "kachhe kono oshudher dokan achhe?", "Is there a pharmacy nearby?"],
    ["এটা কি ঠিক রাস্তা?", "eta ki thik rasta?", "Is this the right way?"],
  ] },
  { title: "Asking how far", items: [
    ["এখান থেকে কত দূর?", "ekhan theke koto dur?", "How far is it from here?"],
    ["হেঁটে যাওয়া যায়?", "hete jawa jay?", "Can I go on foot?"],
  ] },
  { title: "When you are lost", items: [
    ["আমি পথ হারিয়ে ফেলেছি।", "ami poth hariye phelechhi.", "I have lost my way."],
    ["ম্যাপে একটু দেখাবেন?", "myape ektu dekhaben?", "Could you show me on the map?"],
  ] },
];

export const GA_REPLY: PhraseGroup[] = [
  { title: "Going and turning", note: "People say a direction as a polite command (যান, ঘুরুন) or as “you will” (যাবেন, ঘুরবেন). Both mean the same.", items: [
    ["সোজা যান।", "shoja jan.", "Go straight."],
    ["ডান দিকে ঘুরুন।", "dan dike ghurun.", "Turn right."],
    ["বাঁ দিকে ঘুরুন।", "ba dike ghurun.", "Turn left."],
    ["মোড়ে ডান দিকে ঘুরবেন।", "more dan dike ghurben.", "At the junction you will turn right."],
    ["রাস্তা পেরিয়ে উল্টো দিকে।", "rasta periye ulto dike.", "Cross the road; it is on the opposite side."],
  ] },
  { title: "Where it is", items: [
    ["ওই যে সামনে।", "oi je shamne.", "There, straight ahead."],
    ["বাঁ দিকে পড়বে।", "ba dike porbe.", "It will be on your left."],
    ["একটু এগিয়ে গেলেই পাবেন।", "ektu egiye gelei paben.", "You will find it as soon as you go a little further."],
  ] },
  { title: "How far, and what to do", items: [
    ["বেশি দূর নয়, পাঁচ মিনিটের রাস্তা।", "beshi dur noy, panch miniter rasta.", "Not far, a five-minute walk."],
    ["রিকশা নিয়ে নিন।", "riksha niye nin.", "Take a rickshaw."],
    ["আমি ঠিক জানি না।", "ami thik jani na.", "I don't know exactly."],
  ] },
];

export const GA_POLITE: PhraseGroup[] = [
  { title: "Getting someone's attention", note: "Use আপনি (apni) with a stranger, and the polite -ন ending on the verb. Not sure why? See “Apni, tumi or tui?”.", items: [
    ["শুনুন।", "shunun.", "Excuse me. (Listen, please.)"],
    ["দাদা, একটু শুনবেন?", "dada, ektu shunben?", "Excuse me, brother, could you listen a moment? (to a man)"],
    ["দিদি, একটু শুনবেন?", "didi, ektu shunben?", "Excuse me, sister, could you listen a moment? (to a woman)"],
    ["কাকু, একটু শুনবেন?", "kaku, ektu shunben?", "Excuse me, uncle, could you listen a moment? (to an older man)"],
    ["মাফ করবেন।", "maf korben.", "Excuse me. Sorry to trouble you."],
  ] },
  { title: "Asking nicely", items: [
    ["একটু বলে দেবেন?", "ektu bole deben?", "Could you tell me, please?"],
    ["আর একবার বলবেন?", "ar ekbar bolben?", "Could you say it once more?"],
    ["একটু আস্তে বলবেন?", "ektu aste bolben?", "Could you say it a bit slower?"],
    ["আমি বাংলা একটু একটু বলি।", "ami bangla ektu ektu boli.", "I speak a little Bengali."],
  ] },
  { title: "Saying thank you", items: [
    ["বুঝেছি।", "bujhechhi.", "I understand."],
    ["ধন্যবাদ।", "dhonyobad.", "Thank you."],
    ["অনেক ধন্যবাদ।", "onek dhonyobad.", "Thank you very much."],
  ] },
];

// ───────────────────────────── The maps ─────────────────────────────
export const GA_MAPS: RoadMap[] = [
  {
    id: "lane", title: "The lane", bn: "গলি", en: "A lane in Kolkata with a sweet shop and a temple",
    cw: 120, ch: 140, start: [1, 2], heading: "N",
    roads: [
      [[0, 0], [1, 0]], [[1, 0], [2, 0]], [[0, 1], [1, 1]], [[1, 1], [2, 1]], [[0, 2], [1, 2]], [[1, 2], [2, 2]],
      [[0, 0], [0, 1]], [[0, 1], [0, 2]], [[1, 0], [1, 1]], [[1, 1], [1, 2]], [[2, 0], [2, 1]],
    ],
    places: [
      { id: "sweets", label: ["মিষ্টির", "দোকান"], ro: "mishtir dokan", en: "sweet shop", edge: [[1, 2], [1, 1]], side: "W" },
      { id: "temple", label: ["মন্দির"], ro: "mondir", en: "temple", edge: [[1, 2], [1, 1]], side: "E" },
      { id: "pharmacy", label: ["ওষুধের", "দোকান"], ro: "oshudher dokan", en: "pharmacy", edge: [[1, 1], [1, 0]], side: "E" },
      { id: "tea", label: ["চায়ের", "দোকান"], ro: "chayer dokan", en: "tea stall", edge: [[0, 1], [1, 1]], side: "N" },
      { id: "school", label: ["স্কুল"], ro: "skul", en: "school", edge: [[0, 1], [0, 2]], side: "W" },
      { id: "bank", label: ["ব্যাংক"], ro: "byank", en: "bank", edge: [[2, 0], [2, 1]], side: "E" },
      { id: "park", label: ["পার্ক"], ro: "park", en: "park", edge: [[1, 0], [2, 0]], side: "N" },
    ],
  },
  {
    id: "market", title: "The market", bn: "বাজার", en: "A market with stalls along the main path",
    cw: 120, ch: 140, start: [1, 0], heading: "S",
    roads: [
      [[1, 0], [1, 1]], [[1, 1], [1, 2]], [[0, 1], [1, 1]], [[1, 1], [2, 1]], [[0, 1], [0, 2]], [[0, 2], [1, 2]], [[2, 1], [2, 2]], [[1, 2], [2, 2]],
    ],
    places: [
      { id: "fish", label: ["মাছের", "দোকান"], ro: "macher dokan", en: "fish stall", edge: [[1, 0], [1, 1]], side: "W" },
      { id: "veg", label: ["সবজির", "দোকান"], ro: "shobjir dokan", en: "vegetable stall", edge: [[1, 0], [1, 1]], side: "E" },
      { id: "flowers", label: ["ফুলের", "দোকান"], ro: "phuler dokan", en: "flower stall", edge: [[1, 1], [1, 2]], side: "W" },
      { id: "spices", label: ["মশলার", "দোকান"], ro: "moshlar dokan", en: "spice shop", edge: [[1, 1], [1, 2]], side: "E" },
      { id: "sweets", label: ["মিষ্টির", "দোকান"], ro: "mishtir dokan", en: "sweet shop", edge: [[1, 1], [2, 1]], side: "S" },
      { id: "tea", label: ["চায়ের", "দোকান"], ro: "chayer dokan", en: "tea stall", edge: [[0, 1], [1, 1]], side: "N" },
      { id: "pond", label: ["পুকুর"], ro: "pukur", en: "pond", edge: [[0, 1], [0, 2]], side: "W" },
    ],
  },
  {
    id: "station", title: "The railway station", bn: "রেলস্টেশন", en: "The streets around a railway station",
    cw: 100, ch: 140, start: [0, 1], heading: "E",
    roads: [
      [[0, 1], [1, 1]], [[1, 1], [2, 1]], [[2, 1], [3, 1]], [[1, 0], [1, 1]], [[1, 1], [1, 2]], [[3, 0], [3, 1]], [[2, 1], [2, 2]], [[1, 2], [2, 2]],
    ],
    places: [
      { id: "station", label: ["রেলস্টেশন"], ro: "relsteshon", en: "railway station", edge: [[1, 0], [1, 1]], side: "E" },
      { id: "ticket", label: ["টিকিট", "কাউন্টার"], ro: "tikit kaunter", en: "ticket counter", edge: [[1, 0], [1, 1]], side: "W" },
      { id: "hospital", label: ["হাসপাতাল"], ro: "haspatal", en: "hospital", edge: [[3, 0], [3, 1]], side: "W" },
      { id: "busstop", label: ["বাস স্টপ"], ro: "bas stop", en: "bus stop", edge: [[0, 1], [1, 1]], side: "N" },
      { id: "cafe", label: ["চায়ের", "দোকান"], ro: "chayer dokan", en: "tea stall", edge: [[1, 1], [2, 1]], side: "N" },
      { id: "taxi", label: ["ট্যাক্সি", "স্ট্যান্ড"], ro: "taksi stand", en: "taxi stand", edge: [[1, 1], [2, 1]], side: "S" },
      { id: "books", label: ["বইয়ের", "দোকান"], ro: "boyer dokan", en: "book stall", edge: [[2, 1], [3, 1]], side: "S" },
      { id: "bridge", label: ["ওভারব্রিজ"], ro: "ovarbrij", en: "footbridge", edge: [[2, 1], [2, 2]], side: "E" },
      { id: "hotel", label: ["হোটেল"], ro: "hotel", en: "hotel", edge: [[1, 2], [2, 2]], side: "S" },
    ],
  },
];

// ───────────────────────────── The routes ─────────────────────────────
// r1 and r2 of every map are worked in the reading. r3 and r4 are used for "follow the directions".
const S = {
  first: { bn: "প্রথম মোড় পর্যন্ত সোজা যান।", ro: "prothom mor porjonto shoja jan.", en: "Go straight as far as the first junction." },
  little: { bn: "একটু এগিয়ে যান।", ro: "ektu egiye jan.", en: "Go a little further." },
  cross: { bn: "মোড় পেরিয়ে সোজা যান।", ro: "mor periye shoja jan.", en: "Cross the junction and keep going straight." },
  left: { bn: "বাঁ দিকে ঘুরুন।", ro: "ba dike ghurun.", en: "Turn left." },
  right: { bn: "ডান দিকে ঘুরুন।", ro: "dan dike ghurun.", en: "Turn right." },
};

export const GA_ROUTES: Route[] = [
  // The lane. You stand at the bottom, facing up the lane.
  { id: "lane-pharmacy", map: "lane", to: "pharmacy", asks: "Where is the pharmacy?", steps: [
    { do: { m: "go", n: 1 }, sees: [{ place: "sweets", side: "L" }, { place: "temple", side: "R" }], bn: "সোজা যান। বাঁ দিকে মিষ্টির দোকান আর ডান দিকে মন্দির পাবেন।", ro: "shoja jan. ba dike mishtir dokan ar dan dike mondir paben.", en: "Go straight. You will see the sweet shop on your left and the temple on your right." },
    { do: { m: "go", n: 1 }, ...S.cross },
    { end: { place: "pharmacy", side: "R" }, bn: "ডান দিকে ওষুধের দোকান পাবেন।", ro: "dan dike oshudher dokan paben.", en: "You will find the pharmacy on the right." },
  ] },
  { id: "lane-tea", map: "lane", to: "tea", asks: "Where is the tea stall?", steps: [
    { do: { m: "go", n: 1 }, ...S.first },
    { do: { m: "L" }, bn: "সেখানে বাঁ দিকে ঘুরুন।", ro: "shekhane ba dike ghurun.", en: "Turn left there." },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "tea", side: "R" }, bn: "ডান দিকে চায়ের দোকান পাবেন।", ro: "dan dike chayer dokan paben.", en: "You will find the tea stall on the right." },
  ] },
  { id: "lane-bank", map: "lane", to: "bank", asks: "Where is the bank?", steps: [
    { do: { m: "go", n: 2 }, bn: "দ্বিতীয় মোড় পর্যন্ত সোজা যান।", ro: "ditiyo mor porjonto shoja jan.", en: "Go straight as far as the second junction." },
    { do: { m: "R" }, ...S.right },
    { do: { m: "go", n: 1 }, sees: [{ place: "park", side: "L" }], bn: "পরের মোড় পর্যন্ত যান। বাঁ দিকে পার্ক পড়বে।", ro: "porer mor porjonto jan. ba dike park porbe.", en: "Go as far as the next junction. The park will be on your left." },
    { do: { m: "R" }, bn: "আবার ডান দিকে ঘুরুন।", ro: "abar dan dike ghurun.", en: "Turn right again." },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "bank", side: "L" }, bn: "বাঁ দিকে ব্যাংক পাবেন।", ro: "ba dike byank paben.", en: "You will find the bank on the left." },
  ] },
  { id: "lane-school", map: "lane", to: "school", asks: "Where is the school?", steps: [
    { do: { m: "go", n: 1 }, ...S.first },
    { do: { m: "L" }, ...S.left },
    { do: { m: "go", n: 1 }, sees: [{ place: "tea", side: "R" }], bn: "পরের মোড় পর্যন্ত যান। ডান দিকে চায়ের দোকান পড়বে।", ro: "porer mor porjonto jan. dan dike chayer dokan porbe.", en: "Go as far as the next junction. The tea stall will be on your right." },
    { do: { m: "L" }, bn: "আবার বাঁ দিকে ঘুরুন।", ro: "abar ba dike ghurun.", en: "Turn left again." },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "school", side: "R" }, bn: "ডান দিকে স্কুল পাবেন।", ro: "dan dike skul paben.", en: "You will find the school on the right." },
  ] },

  // The market. You stand at the gate, facing down the main path.
  { id: "market-flowers", map: "market", to: "flowers", asks: "Where is the flower stall?", steps: [
    { do: { m: "go", n: 1 }, sees: [{ place: "fish", side: "R" }, { place: "veg", side: "L" }], bn: "সোজা যান। ডান দিকে মাছের দোকান আর বাঁ দিকে সবজির দোকান পাবেন।", ro: "shoja jan. dan dike macher dokan ar ba dike shobjir dokan paben.", en: "Go straight. You will see the fish stall on your right and the vegetable stall on your left." },
    { do: { m: "go", n: 1 }, ...S.cross },
    { end: { place: "flowers", side: "R" }, bn: "ডান দিকে ফুলের দোকান পাবেন।", ro: "dan dike phuler dokan paben.", en: "You will find the flower stall on the right." },
  ] },
  { id: "market-sweets", map: "market", to: "sweets", asks: "Where is the sweet shop?", steps: [
    { do: { m: "go", n: 1 }, ...S.first },
    { do: { m: "L" }, ...S.left },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "sweets", side: "R" }, bn: "ডান দিকে মিষ্টির দোকান পাবেন।", ro: "dan dike mishtir dokan paben.", en: "You will find the sweet shop on the right." },
  ] },
  { id: "market-tea", map: "market", to: "tea", asks: "Where is the tea stall?", steps: [
    { do: { m: "go", n: 1 }, ...S.first },
    { do: { m: "R" }, ...S.right },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "tea", side: "R" }, bn: "ডান দিকে চায়ের দোকান পাবেন।", ro: "dan dike chayer dokan paben.", en: "You will find the tea stall on the right." },
  ] },
  { id: "market-pond", map: "market", to: "pond", asks: "Where is the pond?", steps: [
    { do: { m: "go", n: 1 }, ...S.first },
    { do: { m: "R" }, ...S.right },
    { do: { m: "go", n: 1 }, sees: [{ place: "tea", side: "R" }], bn: "পরের মোড় পর্যন্ত যান। ডান দিকে চায়ের দোকান পড়বে।", ro: "porer mor porjonto jan. dan dike chayer dokan porbe.", en: "Go as far as the next junction. The tea stall will be on your right." },
    { do: { m: "L" }, ...S.left },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "pond", side: "R" }, bn: "ডান দিকে পুকুর পাবেন।", ro: "dan dike pukur paben.", en: "You will find the pond on the right." },
  ] },

  // The station. You get off the bus and face along the main street.
  { id: "station-ticket", map: "station", to: "ticket", asks: "Where is the ticket counter?", steps: [
    { do: { m: "go", n: 1 }, bn: "সোজা গিয়ে প্রথম মোড় পর্যন্ত যান।", ro: "shoja giye prothom mor porjonto jan.", en: "Go straight as far as the first junction." },
    { do: { m: "L" }, ...S.left },
    { do: { m: "go", n: 1 }, sees: [{ place: "station", side: "R" }], bn: "একটু এগিয়ে যান। ডান দিকে রেলস্টেশন পড়বে।", ro: "ektu egiye jan. dan dike relsteshon porbe.", en: "Go a little further. The railway station will be on your right." },
    { end: { place: "ticket", side: "L" }, bn: "বাঁ দিকে টিকিট কাউন্টার পাবেন।", ro: "ba dike tikit kaunter paben.", en: "You will find the ticket counter on the left." },
  ] },
  { id: "station-taxi", map: "station", to: "taxi", asks: "Where is the taxi stand?", steps: [
    { do: { m: "go", n: 1 }, bn: "সোজা যান।", ro: "shoja jan.", en: "Go straight." },
    { do: { m: "go", n: 1 }, sees: [{ place: "cafe", side: "L" }], bn: "মোড় পেরিয়ে সোজা যান। বাঁ দিকে চায়ের দোকান পড়বে।", ro: "mor periye shoja jan. ba dike chayer dokan porbe.", en: "Cross the junction and keep going straight. The tea stall will be on your left." },
    { end: { place: "taxi", side: "R" }, bn: "ডান দিকে ট্যাক্সি স্ট্যান্ড পাবেন।", ro: "dan dike taksi stand paben.", en: "You will find the taxi stand on the right." },
  ] },
  { id: "station-bridge", map: "station", to: "bridge", asks: "Where is the footbridge?", steps: [
    { do: { m: "go", n: 2 }, bn: "দ্বিতীয় মোড় পর্যন্ত সোজা যান।", ro: "ditiyo mor porjonto shoja jan.", en: "Go straight as far as the second junction." },
    { do: { m: "R" }, ...S.right },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "bridge", side: "L" }, bn: "বাঁ দিকে ওভারব্রিজ পাবেন।", ro: "ba dike ovarbrij paben.", en: "You will find the footbridge on the left." },
  ] },
  { id: "station-hospital", map: "station", to: "hospital", asks: "Where is the hospital?", steps: [
    { do: { m: "go", n: 3 }, bn: "তৃতীয় মোড় পর্যন্ত সোজা যান।", ro: "tritiyo mor porjonto shoja jan.", en: "Go straight as far as the third junction." },
    { do: { m: "L" }, ...S.left },
    { do: { m: "go", n: 1 }, ...S.little },
    { end: { place: "hospital", side: "L" }, bn: "বাঁ দিকে হাসপাতাল পাবেন।", ro: "ba dike haspatal paben.", en: "You will find the hospital on the left." },
  ] },
];

/** Which routes are worked in the reading, which are followed in the practice, and which routes are the wrong choices for each "pick the sentence". */
export const GA_WORKED = ["lane-pharmacy", "lane-tea", "market-flowers", "market-sweets", "station-ticket", "station-taxi"];
export const GA_FOLLOW = ["lane-bank", "lane-school", "market-tea", "market-pond", "station-bridge", "station-hospital"];
export const GA_PICK: { route: string; others: [string, string] }[] = [
  { route: "lane-pharmacy", others: ["lane-bank", "lane-school"] },
  { route: "lane-tea", others: ["lane-pharmacy", "lane-bank"] },
  { route: "market-flowers", others: ["market-tea", "market-pond"] },
  { route: "market-sweets", others: ["market-flowers", "market-tea"] },
  { route: "station-ticket", others: ["station-bridge", "station-hospital"] },
  { route: "station-taxi", others: ["station-ticket", "station-hospital"] },
];

// ───────────────────────────── Build the sentence (tiles) ─────────────────────────────
const w = (bn: string, ro: string) => ({ bn, ro });
const item = (id: string, en: string, words: [string, string][], mark: string, distractors: [string, string][], alt?: [string, string][]): TItem => ({
  id, en,
  answers: [{ words: words.map(([b, r]) => w(b, r)), mark }, ...(alt ? [{ words: alt.map(([b, r]) => w(b, r)), mark }] : [])],
  distractors: distractors.map(([b, r]) => w(b, r)),
});

export const GA_BUILD: TItem[] = [
  item("turn-right-junction", "Turn right at the junction.", [["মোড়ে", "more"], ["ডান", "dan"], ["দিকে", "dike"], ["ঘুরুন", "ghurun"]], "।", [["বাঁ", "ba"], ["যান", "jan"]]),
  item("turn-left-second", "Turn left at the second junction.", [["দ্বিতীয়", "ditiyo"], ["মোড়ে", "more"], ["বাঁ", "ba"], ["দিকে", "dike"], ["ঘুরুন", "ghurun"]], "।", [["ডান", "dan"], ["প্রথম", "prothom"]]),
  item("straight-to-junction", "Go straight as far as the junction.", [["মোড়", "mor"], ["পর্যন্ত", "porjonto"], ["সোজা", "shoja"], ["যান", "jan"]], "।", [["থেকে", "theke"], ["ঘুরুন", "ghurun"]],
    [["সোজা", "shoja"], ["মোড়", "mor"], ["পর্যন্ত", "porjonto"], ["যান", "jan"]]),
  item("pharmacy-right", "You will find the pharmacy on the right.", [["ডান", "dan"], ["দিকে", "dike"], ["ওষুধের", "oshudher"], ["দোকান", "dokan"], ["পাবেন", "paben"]], "।", [["বাঁ", "ba"], ["যান", "jan"]],
    [["ওষুধের", "oshudher"], ["দোকান", "dokan"], ["ডান", "dan"], ["দিকে", "dike"], ["পাবেন", "paben"]]),
  item("temple-beside-sweets", "The temple is beside the sweet shop.", [["মন্দির", "mondir"], ["মিষ্টির", "mishtir"], ["দোকানের", "dokaner"], ["পাশে", "pashe"], ["আছে", "achhe"]], "।", [["সামনে", "shamne"], ["থেকে", "theke"]]),
  item("how-far", "How far is it from here?", [["এখান", "ekhan"], ["থেকে", "theke"], ["কত", "koto"], ["দূর", "dur"]], "?", [["কাছে", "kachhe"], ["কোথায়", "kothay"]]),
  item("where-station", "Excuse me, where is the station?", [["শুনুন", "shunun"], ["স্টেশন", "steshon"], ["কোথায়", "kothay"]], "?", [["কখন", "kokhon"], ["যান", "jan"]]),
  item("straight-then-left", "Go straight, then turn left.", [["সোজা", "shoja"], ["গিয়ে", "giye"], ["বাঁ", "ba"], ["দিকে", "dike"], ["ঘুরুন", "ghurun"]], "।", [["ডান", "dan"], ["আবার", "abar"]]),
];

export const GA_BUILD_ROUND = { id: "build", title: "Build the sentence", blurb: "Read the English, then build the direction or question from word tiles.", items: GA_BUILD };
