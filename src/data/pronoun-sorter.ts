// "Apni, tumi or tui?" (Grammar, after Person & pronouns). Server-only content: the page reads it and passes it to the sorter as props.
// A card is a person with a short situation. The student sorts the card under the pronoun they would use with that person.
// Family customs differ, so a card carries `varies` when usage differs between families (listed in content-drafts/review-pronoun-sorter.md).
// All Bengali here was written for review by the teacher.

export type Say = { bn: string; ro: string; en: string };
export type SortColumn = { id: string; bn: string; ro: string; en: string };
export type SortCard = {
  id: string;
  /** Who the person is. */
  person: Say;
  /** A short situation. The Bengali has no verb, so it never gives the answer away. */
  situation: Say;
  /** The id of the column this card belongs in. */
  answer: string;
  /** One line: why this is the right pronoun. Shown after a wrong drop and in the end list. */
  why: string;
  /** Set when usage differs between families: what the usual alternatives are. */
  varies?: string;
};
export type SortRound = { id: string; title: string; blurb: string; columns: SortColumn[]; cards: SortCard[]; /** A mixed round draws this many cards from the other rounds. */ mixed?: number };
export type SortSet = { id: string; lessonId: string; title: string; blurb: string; passPct: number; rounds: SortRound[] };

const say = (bn: string, ro: string, en: string): Say => ({ bn, ro, en });
const YOU: SortColumn[] = [
  { id: "apni", bn: "আপনি", ro: "apni", en: "you, respectful" },
  { id: "tumi", bn: "তুমি", ro: "tumi", en: "you, familiar" },
  { id: "tui", bn: "তুই", ro: "tui", en: "you, very familiar" },
];
const HE: SortColumn[] = [
  { id: "she", bn: "সে", ro: "she", en: "he / she, ordinary" },
  { id: "tini", bn: "তিনি", ro: "tini", en: "he / she, respectful" },
];
const ELDER = "Elders and people you honour take আপনি.";
const STRANGER = "With someone you do not know, use আপনি. It is never rude.";

const FAMILY: SortCard[] = [
  { id: "shashuri", person: say("শাশুড়ি", "shashuri", "your partner's mother"), situation: say("সকালের চায়ের টেবিলে", "shokaler chayer tebile", "At the table for morning tea."), answer: "apni",
    why: "Your partner's parents are elders you honour: আপনি.", varies: "Many families ask a son- or daughter-in-law to say তুমি to the parents, and some use আপনি for years. Do what the family does." },
  { id: "shoshur", person: say("শ্বশুর", "shoshur", "your partner's father"), situation: say("বারান্দায়, হাতে সকালের কাগজ", "barandaay, hate shokaler kagoj", "On the veranda, with the morning paper in hand."), answer: "apni",
    why: "Your partner's parents are elders you honour: আপনি.", varies: "Many families ask a son- or daughter-in-law to say তুমি to the parents, and some use আপনি for years. Do what the family does." },
  { id: "thakuma", person: say("ঠাকুমা", "thakuma", "your partner's grandmother (father's mother)"), situation: say("দুপুরের খাওয়ার পরে", "dupurer khaoar pore", "After lunch."), answer: "apni",
    why: ELDER, varies: "Grandchildren say তুমি to their own grandparents, and some families expect a partner to do the same. Others expect আপনি. Listen to your partner, or ask." },
  { id: "dada", person: say("দাদা", "dada", "your partner's older male cousin"), situation: say("স্টেশনে, প্রথম দেখা", "statione, prothom dekha", "At the station, your first meeting."), answer: "apni",
    why: "You have only just met an older person: আপনি is the safe start.", varies: "Cousins usually say তুমি to each other. After a few meetings an older cousin will often say 'তুমি বলো' (tumi bolo, use tumi). Until then, আপনি is safe." },
  { id: "didi", person: say("দিদি", "didi", "your partner's older female cousin"), situation: say("রান্নাঘরে, দুপুরের রান্না", "rannaghore, dupurer ranna", "In the kitchen, cooking lunch."), answer: "apni",
    why: "You have only just met an older person: আপনি is the safe start.", varies: "Cousins usually say তুমি to each other. After a few meetings an older cousin will often say 'তুমি বলো' (tumi bolo, use tumi). Until then, আপনি is safe." },
  { id: "mama", person: say("মামা", "mama", "your partner's uncle (mother's brother)"), situation: say("সন্ধ্যায়, গল্পের আসর", "shondhyay, golper ashor", "In the evening, a storytelling session."), answer: "apni",
    why: ELDER, varies: "Some people say তুমি to a mama because the relationship is warm. আপনি is the safe start." },
  { id: "chhoto-bhai", person: say("ছোট ভাই", "chhoto bhai", "your partner's younger cousin (a boy)"), situation: say("গলিতে, বিকেলের খেলা", "gollite, bikeler khela", "In the lane, an afternoon game."), answer: "tumi",
    why: "Someone younger who is family and friendly: তুমি.", varies: "Close relatives often use তুই with a younger cousin. তুমি is polite and safe until you hear তুই used with you." },
  { id: "bhaipo", person: say("ছোট্ট ভাইপো", "chhotto bhaipo", "your partner's baby nephew"), situation: say("কোলে, ঘুমের আগে", "kole, ghumer age", "In your arms, before his nap."), answer: "tui",
    why: "A baby in the family, said with love: তুই.", varies: "Family often says তুই to a baby. Many people say তুমি. Both are loving." },
  { id: "bhaijhi", person: say("ভাইঝি", "bhaijhi", "your partner's six-year-old niece"), situation: say("ছবি আঁকার খাতা হাতে", "chhobi ankar khata hate", "With her drawing book in hand."), answer: "tumi",
    why: "A child in the family whom you are getting to know: তুমি.", varies: "Relatives often say তুই to a young niece. তুমি is kind and safe." },
  { id: "shongi", person: say("সঙ্গী", "shongi", "your partner"), situation: say("সোফায় পাশাপাশি", "sofay pashapashi", "On the sofa, side by side."), answer: "tumi",
    why: "A close, equal relationship: তুমি.", varies: "Partners most often use তুমি. Some play with তুই, and a few use আপনি in front of elders or when formal. Do what the two of you do." },
];

const OUT: SortCard[] = [
  { id: "dokandar", person: say("দোকানদার", "dokandar", "a shopkeeper"), situation: say("মিষ্টির দোকানে", "mishtir dokane", "At the sweet shop."), answer: "apni", why: STRANGER },
  { id: "taxiwala", person: say("ট্যাক্সিওয়ালা", "taxiwala", "a taxi driver"), situation: say("হাওড়া স্টেশনের বাইরে", "haora stationer baire", "Outside Howrah station."), answer: "apni", why: STRANGER,
    varies: "Many local people say তুমি to a taxi or rickshaw driver. As a visitor, আপনি is the safe choice." },
  { id: "bayoshko", person: say("বয়স্ক অচেনা মানুষ", "boyoshko ochena manush", "an older stranger"), situation: say("ট্রামে, পাশের আসনে", "trame, pasher ashone", "On the tram, in the next seat."), answer: "apni", why: "Someone older whom you do not know: আপনি." },
  { id: "daktar", person: say("ডাক্তার", "daktar", "a doctor"), situation: say("হাসপাতালের ঘরে", "haspatal-er ghore", "In the hospital room."), answer: "apni", why: "A formal setting and a respected person: আপনি." },
  { id: "phulwali", person: say("ফুলওয়ালি মেয়ে", "phulwali meye", "a little girl selling flowers at the temple"), situation: say("মন্দিরের সিঁড়িতে", "mondirer sirhite", "On the temple steps."), answer: "tumi", why: "A child, and a friendly meeting: তুমি.", varies: "Many people say তুই to a street child. তুমি is kinder and safe." },
  { id: "chhele-poth", person: say("দশ বছরের ছেলে", "dosh bochhorer chhele", "a ten-year-old boy who shows you the lane"), situation: say("গলির মোড়ে", "golir more", "At the corner of the lane."), answer: "tumi", why: "A child you have just met: তুমি." },
  { id: "pulish", person: say("পুলিশ", "pulish", "a police officer"), situation: say("পথে, রাস্তা জিজ্ঞাসা", "pothe, rasta jiggyasha", "On the road, asking the way."), answer: "apni", why: "An official, and a stranger: আপনি." },
  { id: "waiter", person: say("ওয়েটার", "waiter", "a waiter"), situation: say("রেস্তোরাঁয়, খাবারের অর্ডার", "restoranye, khabarer order", "In the restaurant, ordering food."), answer: "apni", why: STRANGER,
    varies: "Some diners say তুমি to a young waiter. As a guest, আপনি is the safe choice." },
  { id: "sahojatri", person: say("সমবয়সী সহযাত্রী", "shomoyoshi shohojatri", "a fellow passenger your own age"), situation: say("ট্রেনে, জানালার পাশে", "trene, janalar pashe", "On the train, by the window."), answer: "apni", why: "You do not know each other yet: start with আপনি.",
    varies: "People of the same age often start with আপনি and move to তুমি after chatting." },
];

const FRIENDS: SortCard[] = [
  { id: "bondhu", person: say("বন্ধু", "bondhu", "a close friend your own age"), situation: say("চায়ের দোকানে আড্ডা", "chayer dokane adda", "Chatting at the tea stall."), answer: "tumi", why: "A friendly equal: তুমি.", varies: "Very close friends often say তুই to each other. Both people have to be comfortable with it." },
  { id: "chhotobelar-bondhu", person: say("ছোটবেলার বন্ধু", "chhotobelar bondhu", "a friend since childhood"), situation: say("বহু বছর পরে দেখা, পুরোনো পাড়ায়", "bohu bochhor pore dekha, purono paray", "Meeting again after many years, in the old neighbourhood."), answer: "tui",
    why: "A very old, very close friend: তুই.", varies: "Use তুই only if you both use it. With a friend you have just made, তুমি is the safe start." },
  { id: "bachcha", person: say("ছোট্ট বাচ্চা", "chhotto bachcha", "a small child you have just met"), situation: say("পার্কে, দোলনার পাশে", "parke, dolnar pashe", "In the park, beside the swing."), answer: "tumi", why: "A child you are not close to: তুমি.", varies: "Many adults say তুই to small children, even ones they have just met. তুমি is kind and safe." },
  { id: "shishu", person: say("দুই বছরের শিশু", "dui bochhorer shishu", "a toddler"), situation: say("কোলে, হাসিমুখে", "kole, hashimukhe", "In your arms, smiling."), answer: "tui", why: "A baby or toddler, said with love: তুই.", varies: "Adults often say তুই to a baby or toddler as a sign of love. তুমি is also common." },
  { id: "kishor", person: say("পাড়ার কিশোর", "parar kishor", "a teenager in the neighbourhood"), situation: say("ছাদে, ঘুড়ি ওড়ানো", "chhade, ghuri orano", "On the roof, flying kites."), answer: "tumi", why: "Younger, but not a close relative: তুমি." },
  { id: "bondhur-ma", person: say("বন্ধুর মা", "bondhur ma", "your friend's mother"), situation: say("বন্ধুর বাড়িতে, দুপুরের নেমন্তন্ন", "bondhur barite, dupurer nemontonno", "Invited for lunch at your friend's home."), answer: "apni", why: ELDER },
  { id: "protibeshi", person: say("প্রতিবেশী", "protibeshi", "a neighbour your own age"), situation: say("পাড়ায় রোজ দেখা", "paray roj dekha", "You see each other in the lane every day."), answer: "tumi", why: "A neighbour who has become friendly: তুমি.", varies: "Neighbours often start with আপনি and move to তুমি once you know each other." },
  { id: "chhatro", person: say("ছাত্র", "chhatro", "your student"), situation: say("ক্লাসঘরে, পড়া", "klasghore, pora", "In the classroom, studying."), answer: "tumi", why: "A teacher says তুমি to a student." },
];

const SOMEONE: SortCard[] = [
  { id: "s-shashuri", person: say("শাশুড়ি", "shashuri", "your partner's mother"), situation: say("বন্ধুকে ফোনে বলা", "bondhuke phone-e bola", "Telling a friend on the phone."), answer: "tini", why: "Talking about an elder you honour: তিনি." },
  { id: "s-shoshur", person: say("শ্বশুর", "shoshur", "your partner's father"), situation: say("বন্ধুকে ফোনে বলা", "bondhuke phone-e bola", "Telling a friend on the phone."), answer: "tini", why: "Talking about an elder you honour: তিনি." },
  { id: "s-shikkhok", person: say("শিক্ষক", "shikkhok", "your teacher"), situation: say("সহপাঠীকে বলা", "shohopathike bola", "Telling a classmate."), answer: "tini", why: "A teacher is someone you honour: তিনি." },
  { id: "s-daktar", person: say("ডাক্তার", "daktar", "your doctor"), situation: say("পরিবারকে বলা", "poribarke bola", "Telling your family."), answer: "tini", why: "A respected person: তিনি." },
  { id: "s-thakuma", person: say("ঠাকুমা", "thakuma", "your partner's grandmother"), situation: say("পাশের ঘরে, চুপি চুপি", "pasher ghore, chupi chupi", "In the next room, in a low voice."), answer: "tini", why: ELDER },
  { id: "s-chhoto-bhai", person: say("ছোট ভাই", "chhoto bhai", "your younger cousin"), situation: say("মাকে বলা", "make bola", "Telling your mother."), answer: "she", why: "Someone younger, in ordinary talk: সে." },
  { id: "s-bondhu", person: say("বন্ধু", "bondhu", "a friend your own age"), situation: say("সঙ্গীকে বলা", "shongike bola", "Telling your partner."), answer: "she", why: "A friend your own age: সে." },
  { id: "s-bachcha", person: say("ছোট্ট বাচ্চা", "chhotto bachcha", "a small child"), situation: say("মাকে বলা", "make bola", "Telling the child's mother."), answer: "she", why: "A small child: সে." },
  { id: "s-taxiwala", person: say("ট্যাক্সিওয়ালা", "taxiwala", "the taxi driver who helped you"), situation: say("হোটেলে ফিরে বলা", "hotele phire bola", "Telling the hotel staff when you are back."), answer: "tini", why: "A helpful stranger you want to speak of politely: তিনি.",
    varies: "Many people say সে for a driver in everyday talk. তিনি shows respect and is never wrong." },
];

export const PRONOUN_SORTER: SortSet = {
  id: "apni-tumi-tui",
  lessonId: "grammar/apni-tumi-tui",
  title: "Apni, tumi or tui?",
  blurb: "Which 'you' for which person? Sort the people into আপনি, তুমি and তুই. Then sort who you talk about into সে and তিনি.",
  passPct: 70,
  rounds: [
    { id: "family", title: "Family", blurb: "Your partner's family: parents, grandparents, cousins, uncles and your partner.", columns: YOU, cards: FAMILY },
    { id: "out", title: "Out and about", blurb: "Shops, taxis, trains, hotels and strangers.", columns: YOU, cards: OUT },
    { id: "friends", title: "Friends and children", blurb: "Friends, neighbours, children and students.", columns: YOU, cards: FRIENDS },
    { id: "mixed", title: "Mixed", blurb: "Twelve people from all three rounds, a new mix each time.", columns: YOU, cards: [...FAMILY, ...OUT, ...FRIENDS], mixed: 12 },
    { id: "someone", title: "Talking about someone", blurb: "When you talk ABOUT a person, not to them: সে (he or she) or তিনি (he or she, respectful).", columns: HE, cards: SOMEONE },
  ],
};

/** Every card that has a family-custom note, for review. */
export function varyingCards(): { round: string; card: SortCard }[] {
  return PRONOUN_SORTER.rounds.filter((r) => !r.mixed).flatMap((r) => r.cards.filter((c) => c.varies).map((card) => ({ round: r.title, card })));
}
