// "Drag & Match: Bengali Commands" (kids), in sections. One entry per command, so a new one can be added without touching the components.
// To add a command or a whole section: see docs/commands-game.md.
// Server-only: the page reads this and passes it to the games as props.

export type CommandCard = {
  /** The file name stem: the photo is <section image folder>/<id>.webp and the recording /assets/audio/<id>.mp3 unless overridden. Ids are unique across ALL sections. */
  id: string;
  /** Which section this command belongs to (a CommandSection id). */
  section: string;
  bn: string;
  ro: string;
  en: string;
  /** What the photo shows, for screen readers. */
  alt: string;
  image?: string;
  audio?: string;
};

export type CommandSection = {
  id: string;
  /** The name on the section switcher. */
  title: string;
  /** One line under the title. */
  blurb: string;
  /** Where this section's photos live: /assets/<imageDir>/<id>.webp (square, 512 x 512). */
  imageDir: string;
  items: CommandCard[];
  /** The name progress is saved under (kids/game-<progressId>); the listening game adds "-listen". Add it to the allowed games in actions.ts when you add a section. */
  progressId: string;
  /** Which activities this section has. Default: all three. */
  activities?: ("match" | "listen" | "doit")[];
  /** Optional "For parents and tutors" notes shown (collapsed) under the section's activities. */
  notes?: { heading: string; points: string[] };
};

const s1 = (c: Omit<CommandCard, "section">): CommandCard => ({ ...c, section: "commands-1" });
const s2 = (c: Omit<CommandCard, "section">): CommandCard => ({ ...c, section: "commands-2" });

/** Commands 1: unchanged. The Kids word lessons (kids-topics.ts) read this list, so it stays exactly these ten. */
export const COMMANDS: CommandCard[] = [
  s1({ id: "boso", bn: "বসো", ro: "boso", en: "Sit", alt: "A boy sitting on a chair" }),
  s1({ id: "darao", bn: "দাঁড়াও", ro: "darao", en: "Stand", alt: "A boy standing straight" }),
  s1({ id: "dekho", bn: "দেখো", ro: "dekho", en: "Look", alt: "A boy shading his eyes and looking into the distance" }),
  s1({ id: "shono", bn: "শোনো", ro: "shono", en: "Listen", alt: "A boy cupping his hand behind his ear to listen" }),
  s1({ id: "dao", bn: "দাও", ro: "dao", en: "Give", alt: "A boy holding out a red ball to give it" }),
  s1({ id: "nao", bn: "নাও", ro: "nao", en: "Take", alt: "A boy reaching to take a red ball from a hand" }),
  s1({ id: "lafao", bn: "লাফাও", ro: "lafao", en: "Jump", alt: "A boy jumping with his arms up" }),
  s1({ id: "thamo", bn: "থামো", ro: "thamo", en: "Stop", alt: "A boy holding up his hand to say stop" }),
  s1({ id: "hnato", bn: "হাঁটো", ro: "hnato", en: "Walk", alt: "A boy walking" }),
  s1({ id: "bolo", bn: "বলো", ro: "bolo", en: "Say, speak", alt: "A boy speaking with his hands open" }),
];

/** Commands 2: Around the House. What a child hears at home, for listening first. */
export const COMMANDS_2: CommandCard[] = [
  s2({ id: "ekhane_esho", bn: "এখানে এসো", ro: "Ekhane esho", en: "Come here", alt: "A hand waving someone to come here" }),
  s2({ id: "khete_esho", bn: "খেতে এসো", ro: "Khete esho", en: "Come and eat", alt: "A plate with a fork and knife, ready for a meal" }),
  s2({ id: "hat_dhao", bn: "হাত ধোও", ro: "Hat dhao", en: "Wash your hands", alt: "A bar of soap for washing hands" }),
  s2({ id: "khao", bn: "খাও", ro: "Khao", en: "Eat", alt: "A bowl of rice to eat" }),
  s2({ id: "jol_khao", bn: "জল খাও", ro: "Jol khao", en: "Drink water", alt: "A tap with running water to drink" }),
  s2({ id: "dnat_majo", bn: "দাঁত মাজো", ro: "Dnat majo", en: "Brush your teeth", alt: "A toothbrush" }),
  s2({ id: "jama_poro", bn: "জামা পরো", ro: "Jama poro", en: "Put on your shirt / clothes", alt: "A T-shirt" }),
  s2({ id: "ghumao", bn: "ঘুমাও", ro: "Ghumao", en: "Sleep", alt: "A sleeping face" }),
  s2({ id: "khelo", bn: "খেলো", ro: "Khelo", en: "Play", alt: "A football" }),
  s2({ id: "chup_koro", bn: "চুপ করো", ro: "Chup koro", en: "Be quiet", alt: "A face with a finger on its lips" }),
];

/** The sections, in the order of the switcher. To add a section, add an entry here (and its photos); no component changes. */
export const COMMAND_SECTIONS: CommandSection[] = [
  { id: "commands-1", title: "Commands 1", blurb: "Sit, stand, look, listen, give, take, jump, stop, walk, speak.", imageDir: "commands", items: COMMANDS, progressId: "commands", activities: ["match"] },
  { id: "commands-2", title: "Commands 2: Around the House", blurb: "What a child hears at home: come and eat, wash your hands, brush your teeth, sleep.", imageDir: "commands2", items: COMMANDS_2, progressId: "commands2",
    notes: {
      heading: "For parents and tutors",
      points: [
        "Say the phrase in Bengali first, with a gesture, at the natural moment: “Hat dhao” before dinner, “Khete esho” at mealtime, “Ghumao” at bedtime.",
        "Pick three phrases a day. No quizzing. The win is when your child responds to the Bengali, even without a word of English.",
        "Add two or three new phrases each week, and keep using the old ones. The games help, but the real practice is the house.",
        "Use “Do it!” for movement play: you say it, the child acts it out, then swap and let the child give you the command.",
        "In Listen and pick, the child only listens and taps. Nobody has to read anything.",
      ],
    } },
];

/** A card with its photo and recording paths filled in (the defaults come from the section's image folder). */
export type ResolvedCommand = Required<Pick<CommandCard, "id" | "section" | "bn" | "ro" | "en" | "alt" | "image" | "audio">>;
export function resolveSection(section: CommandSection): ResolvedCommand[] {
  return section.items.map((c) => ({ ...c, image: c.image ?? `/assets/${section.imageDir}/${c.id}.webp`, audio: c.audio ?? `/assets/audio/${c.id}.mp3` }));
}
export const ROUND_SIZES = [3, 5, 10] as const;
