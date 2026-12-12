import type { Cell } from "@/data/grammar";
import { GRAMMAR } from "@/data/grammar";
import { LETTERS } from "@/data/letters";
import { NUMBERS } from "@/data/numbers";
import { VOCAB } from "@/data/vocabulary";
import type { ExamId } from "@/data/exams";
import type { PicSpec } from "@/lib/kids-pics";
import { getKidTopic, type KidWordItem } from "@/data/kids-topics";
import { makeRound, shuffle } from "./translation";

/** One exam question, with its answer. The answer and the reason are removed before the question is sent to the browser. */
export type ExamQ = {
  id: string;
  topic: string;
  inst: string;
  q: string;
  sentence: { bn: string; ro: string; en?: string } | null;
  /** Bengali text the student can listen to. */
  audio?: string;
  /** A picture the question is about (the kids exam). */
  pic?: PicSpec;
  options: Cell[];
  answer: number;
  why?: string;
};
export type PublicExamQ = Omit<ExamQ, "answer" | "why">;

const withShuffledOptions = (base: Omit<ExamQ, "options" | "answer">, options: Cell[], answer: number, why?: string): ExamQ => {
  const order = shuffle(options.map((o, k) => ({ o, k })));
  return { ...base, options: order.map((x) => x.o), answer: order.findIndex((x) => x.k === answer), why };
};

function grammarExam(count: number): ExamQ[] {
  const out: ExamQ[] = [];
  const pool: { topic: string; id: string; ex: (typeof GRAMMAR)[number]["exercises"][number]; i: number }[] = [];
  for (const t of GRAMMAR) t.exercises.forEach((ex, i) => pool.push({ topic: t.title[2], id: t.id, ex, i }));
  // one from each topic first, so every area is tested, then fill up at random
  const firsts = GRAMMAR.map((t) => shuffle(pool.filter((p) => p.id === t.id))[0]);
  const rest = shuffle(pool.filter((p) => !firsts.includes(p)));
  const translateCount = 3;
  const picks = [...shuffle(firsts), ...rest].slice(0, count - translateCount);
  for (const p of picks) {
    out.push(withShuffledOptions({ id: `g:${p.id}:${p.i}`, topic: p.topic, inst: p.ex.inst ?? "Choose the correct answer.", q: p.ex.q, sentence: p.ex.sentence }, p.ex.options, p.ex.answer, p.ex.why));
  }
  makeRound("en2bn", "all", translateCount).forEach((t, i) => {
    out.push({ id: `t:${i}`, topic: "Translation", inst: "Choose the Bengali sentence that means the same as the English sentence.", q: t.prompt, sentence: null, options: t.options.map((o) => ({ bn: o.bn ?? "", ro: o.ro ?? "" })), answer: t.answer, why: `Correct: ${t.options[t.answer].bn}` });
  });
  return shuffle(out);
}

type W = { bn: string; ro: string; en: string; topic: string };
const allWords = (): W[] => VOCAB.flatMap((t) => t.sections.flatMap((s) => s.words.map((w) => ({ bn: w[0], ro: w[1], en: w[2], topic: t.title[2] }))));

function wrongWords(w: W, pool: W[], n = 3): W[] {
  const same = pool.filter((x) => x.topic === w.topic && x.bn !== w.bn && x.en !== w.en);
  const others = pool.filter((x) => x.topic !== w.topic && x.bn !== w.bn && x.en !== w.en);
  return [...shuffle(same), ...shuffle(others)].filter((x, i, a) => a.findIndex((y) => y.en === x.en) === i).slice(0, n);
}

function vocabExam(count: number): ExamQ[] {
  const pool = allWords();
  const picks = shuffle(pool.filter((w, i, a) => a.findIndex((x) => x.bn === w.bn) === i)).slice(0, count);
  return picks.map((w, i): ExamQ => {
    const bad = wrongWords(w, pool);
    const kind = i % 5 < 2 ? "bn2en" : i % 5 < 4 ? "en2bn" : "listen";
    if (kind === "bn2en") return withShuffledOptions({ id: `v:${i}`, topic: w.topic, inst: "Choose the English meaning of the Bengali word.", q: w.bn, sentence: null }, [w.en, ...bad.map((b) => b.en)], 0, `${w.bn} means “${w.en}”.`);
    if (kind === "en2bn") return withShuffledOptions({ id: `v:${i}`, topic: w.topic, inst: "Choose the Bengali word for the English meaning.", q: w.en, sentence: null }, [{ bn: w.bn, ro: w.ro }, ...bad.map((b) => ({ bn: b.bn, ro: b.ro }))], 0, `“${w.en}” is ${w.bn}.`);
    return withShuffledOptions({ id: `v:${i}`, topic: w.topic, inst: "Press Play and listen. Then choose the meaning of the word you heard.", q: "What does the word mean?", sentence: null, audio: w.bn }, [w.en, ...bad.map((b) => b.en)], 0, `You heard ${w.bn}, which means “${w.en}”.`);
  });
}

/** Alphabet, numbers and words, mostly read and seen; a small share (about one in five) is listening. */
function soundsExam(count: number): ExamQ[] {
  const listen = Math.max(3, Math.round(count * 0.2));
  const rest = count - listen;
  const seeLetters = Math.ceil(rest / 3);
  const seeNumbers = Math.ceil((rest - seeLetters) / 2);
  const seeWords = rest - seeLetters - seeNumbers;
  const out: ExamQ[] = [];
  const id = () => `l:${out.length}`;
  const pool = allWords();
  const letterOpts = (l: (typeof LETTERS)[number]) => shuffle(LETTERS.filter((x) => x.ch !== l.ch)).slice(0, 3);
  const numberOpts = (n: (typeof NUMBERS)[number]) => shuffle(NUMBERS.filter((x) => x.value !== n.value)).slice(0, 3);

  for (const l of shuffle(LETTERS).slice(0, seeLetters)) {
    out.push(withShuffledOptions({ id: id(), topic: "Letters", inst: "Choose the sound this letter makes.", q: l.ch, sentence: null },
      [l.rom, ...letterOpts(l).map((b) => b.rom)], 0, `${l.ch} is “${l.rom}”.`));
  }
  for (const n of shuffle(NUMBERS).slice(0, seeNumbers)) {
    out.push(withShuffledOptions({ id: id(), topic: "Numbers", inst: "Choose the word for this number.", q: n.numeral, sentence: null },
      [{ bn: n.word, ro: n.wrom }, ...numberOpts(n).map((b) => ({ bn: b.word, ro: b.wrom }))], 0, `${n.numeral} is ${n.word}.`));
  }
  for (const w of shuffle(pool).slice(0, seeWords)) {
    const bad = wrongWords(w, pool);
    out.push(withShuffledOptions({ id: id(), topic: "Words", inst: "Choose the English meaning of the Bengali word.", q: w.bn, sentence: null }, [w.en, ...bad.map((b) => b.en)], 0, `${w.bn} means “${w.en}”.`));
  }
  // The listening share: one letter, one number, the rest words.
  const l = shuffle(LETTERS)[0];
  out.push(withShuffledOptions({ id: id(), topic: "Letter sounds", inst: "Press Play and listen. Then choose the letter you heard.", q: "Which letter did you hear?", sentence: null, audio: l.ch },
    [{ bn: l.ch, ro: l.rom }, ...letterOpts(l).map((b) => ({ bn: b.ch, ro: b.rom }))], 0, `You heard ${l.ch} (${l.rom}).`));
  const n = shuffle(NUMBERS)[0];
  out.push(withShuffledOptions({ id: id(), topic: "Numbers", inst: "Press Play and listen. Then choose the number you heard.", q: "Which number did you hear?", sentence: null, audio: n.word },
    [{ bn: n.numeral, ro: n.wrom }, ...numberOpts(n).map((b) => ({ bn: b.numeral, ro: b.wrom }))], 0, `You heard ${n.word}, which is ${n.numeral}.`));
  for (const w of shuffle(pool).slice(0, count - out.length)) {
    const bad = wrongWords(w, pool);
    out.push(withShuffledOptions({ id: id(), topic: "Words", inst: "Press Play and listen. Then choose the meaning of the word you heard.", q: "What does the word mean?", sentence: null, audio: w.bn }, [w.en, ...bad.map((b) => b.en)], 0, `You heard ${w.bn}, which means “${w.en}”.`));
  }
  return shuffle(out);
}

/** The kids exam covers the Kids topics the class has done. Commands 2 (Around the House) is left out until the class has done it. */
export const KIDS_EXAM_TOPICS: { id: string; label: string; prompt: string; picInst: string }[] = [
  { id: "colours", label: "Colours", prompt: "What colour is this?", picInst: "Look at the colour. Choose its Bengali name." },
  { id: "animals", label: "Animals", prompt: "What animal is this?", picInst: "Look at the picture. Choose the Bengali name of the animal." },
  { id: "body", label: "Body parts", prompt: "What part of the body is this?", picInst: "Look at the picture. Choose the Bengali word for this part of the body." },
  { id: "commands", label: "Commands", prompt: "What command does the picture show?", picInst: "Look at the picture. Choose the Bengali command for it." },
  { id: "days", label: "Days of the week", prompt: "Which day is lit up?", picInst: "Look at the week. Choose the Bengali name of the day that is lit up." },
];
const QWORD_EXTRA = ["What is your name?", "How are you?", "Where is it?", "How many are there?"];
const cellOf = (w: KidWordItem) => ({ bn: w.bn, ro: w.ro });

/** The Kids exam: picture and word questions on colours, animals, body parts, commands and the days of the week, plus what the question words mean.
 *  The topics come first, in this order, and the question-word questions come last. Every question has four choices and is worth one mark. */
function kidsExam(count: number): ExamQ[] {
  const out: ExamQ[] = [];
  const qwordSources = [...new Map(KIDS_EXAM_TOPICS.map((t) => { const q = getKidTopic(t.id)!.question; return [q.bn, q] as const; })).values()];
  const qwordCount = Math.min(qwordSources.length, Math.round(count / 12));
  const perTopic = Math.floor((count - qwordCount) / KIDS_EXAM_TOPICS.length);
  let extra = count - qwordCount - perTopic * KIDS_EXAM_TOPICS.length;
  for (const t of KIDS_EXAM_TOPICS) {
    const topic = getKidTopic(t.id)!;
    const n = perTopic + (extra-- > 0 ? 1 : 0);
    const words = topic.words;
    const bag = shuffle(words);
    let used = 0;
    const next = () => bag[used++ % bag.length];
    const wrong = (w: KidWordItem) => shuffle(words.filter((x) => x.bn !== w.bn && x.en !== w.en)).slice(0, 3);
    const kinds = t.id === "days"
      ? ["pic", "pic", "pic", "after", "before", "between", "bn2en", "en2bn", "listen", "pic"]
      : ["pic", "pic", "bn2en", "pic", "en2bn", "listen", "bn2en", "en2bn", "pic", "pic"];
    const section: ExamQ[] = [];
    for (let i = 0; i < n; i++) {
      const kind = kinds[i % kinds.length];
      const base = { id: `k:${t.id}:${i}`, topic: t.label, sentence: null };
      if (kind === "after" || kind === "before" || kind === "between") {
        const k = Math.floor(Math.random() * words.length);
        const at = (d: number) => words[(k + d + words.length) % words.length];
        const day = at(0);
        const ans = kind === "after" ? at(1) : kind === "before" ? at(-1) : at(1);
        const q = kind === "between" ? `Which day comes between ${at(0).en} and ${at(2).en}?` : `Which day comes ${kind} ${day.en}?`;
        const sentence = kind === "between" ? { bn: `${at(0).bn} … ${at(2).bn}`, ro: `${at(0).ro} … ${at(2).ro}`, en: `${at(0).en} … ${at(2).en}` } : { bn: day.bn, ro: day.ro, en: day.en };
        const bad = words.filter((x) => ![at(0).bn, at(1).bn, at(-1).bn, at(2).bn].includes(x.bn)).concat(kind === "between" ? [at(0), at(2)] : [at(2)]);
        const wrongs = shuffle(bad.filter((x) => x.bn !== ans.bn)).slice(0, 3);
        section.push(withShuffledOptions({ ...base, inst: "Think about the order of the days. The week starts on Sunday (রবিবার) and ends on Saturday (শনিবার).", q, sentence }, [cellOf(ans), ...wrongs.map(cellOf)], 0, `${ans.bn} (${ans.en}) is the day ${kind === "between" ? `between ${at(0).en} and ${at(2).en}` : `${kind} ${day.en}`}.`));
        continue;
      }
      const w = next();
      if (kind === "pic") section.push(withShuffledOptions({ ...base, inst: t.picInst, q: t.prompt, pic: w.pic }, [cellOf(w), ...wrong(w).map(cellOf)], 0, `${w.bn} (${w.ro}) means “${w.en}”.`));
      else if (kind === "bn2en") section.push(withShuffledOptions({ ...base, inst: "Choose the English meaning of the Bengali word.", q: w.bn }, [w.en, ...wrong(w).map((b) => b.en)], 0, `${w.bn} (${w.ro}) means “${w.en}”.`));
      else if (kind === "en2bn") section.push(withShuffledOptions({ ...base, inst: "Choose the Bengali word for the English meaning.", q: w.en }, [cellOf(w), ...wrong(w).map(cellOf)], 0, `${w.en} in Bengali is ${w.bn} (${w.ro}).`));
      else section.push(withShuffledOptions({ ...base, inst: "Press Play and listen. Then choose what it means.", q: "What does it mean?", audio: w.bn }, [w.en, ...wrong(w).map((b) => b.en)], 0, `You heard ${w.bn} (${w.ro}), which means “${w.en}”.`));
    }
    out.push(...shuffle(section));
  }
  // What the question words mean ("এটা কী রং?").
  const pool = [...qwordSources.map((q) => q.en), ...QWORD_EXTRA];
  shuffle(qwordSources).slice(0, qwordCount).forEach((q, i) => {
    const bad = shuffle(pool.filter((e) => e !== q.en)).slice(0, 3);
    out.push(withShuffledOptions({ id: `k:q:${i}`, topic: "Question words", inst: "Choose what the question means.", q: q.bn, sentence: null }, [q.en, ...bad], 0, `${q.bn} (${q.ro}) means “${q.en}”.`));
  });
  return out;
}

export function generateExam(id: ExamId, count: number): ExamQ[] {
  if (id === "kids") return kidsExam(count);
  if (id === "grammar") return grammarExam(count);
  if (id === "vocabulary") return vocabExam(count);
  return soundsExam(count);
}

export const toPublic = (qs: ExamQ[]): PublicExamQ[] => qs.map(({ answer: _a, why: _w, ...rest }) => { void _a; void _w; return rest; });
