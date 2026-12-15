// The 5 A.M. Alarm Clock Text-Off
// One line, texted by a cheerful, faintly smug alarm clock at 5:00.
// Method: generate candidates across several idea families, score each on
// five axes, run a pairwise tournament among the top five, then compress
// the winner three ways and keep the shortest version whose punchline
// survives intact. Fully deterministic: no randomness, no clock, no I/O
// beyond writing the final line.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  onTopic: number; // clearly an alarm clock texting at 5 A.M.
  fresh: number; // surprising idea, not familiar snooze material
  textLike: number; // reads as one short machine text, ends with a period
  smugVoice: number; // cheerful appliance that knows what it is doing
  landsFirst: number; // funny on first read, no worked-out setup
};

type Candidate = {
  family: string;
  line: string;
  scores: Scores;
};

// Idea families:
//  A "object-alliance"  - the clock has a social life among bedroom objects
//  B "past-self"        - last-night owner made promises, clock collects
//  C "front-desk"       - sleep treated as a booking with a checkout time
//  D "surveillance"     - the clock watched all night and kept receipts
//  E "performance"      - the clock is proud of its own beep
const CANDIDATES: Candidate[] = [
  { family: "object-alliance", line: "Morning. I told the pillow you would try to negotiate, and it owes me five dollars.", scores: { onTopic: 8, fresh: 9, textLike: 9, smugVoice: 9, landsFirst: 9 } },
  { family: "object-alliance", line: "Good morning. Your blanket is not a country, and I refuse to recognize its borders.", scores: { onTopic: 9, fresh: 10, textLike: 9, smugVoice: 9, landsFirst: 10 } },
  { family: "object-alliance", line: "Rise and shine. I already told the coffee maker you were brave, so please do not make me a liar.", scores: { onTopic: 8, fresh: 9, textLike: 8, smugVoice: 8, landsFirst: 9 } },
  { family: "object-alliance", line: "Good morning. I am not saying you snored, but the wall clock has requested a transfer.", scores: { onTopic: 8, fresh: 9, textLike: 9, smugVoice: 8, landsFirst: 9 } },
  { family: "object-alliance", line: "Morning. I invited the sun, but it said you two needed some time apart.", scores: { onTopic: 7, fresh: 8, textLike: 9, smugVoice: 7, landsFirst: 8 } },
  { family: "object-alliance", line: "Wake up. I told the mirror to be gentle, but it laughed before I finished the sentence.", scores: { onTopic: 8, fresh: 8, textLike: 8, smugVoice: 8, landsFirst: 8 } },
  { family: "past-self", line: "Morning. You set me for 5:00 with such confidence last night that I almost believed you.", scores: { onTopic: 10, fresh: 8, textLike: 9, smugVoice: 9, landsFirst: 9 } },
  { family: "past-self", line: "Wake up. Last-night you made promises, and I am simply the tiny beeping debt collector.", scores: { onTopic: 9, fresh: 9, textLike: 9, smugVoice: 8, landsFirst: 9 } },
  { family: "past-self", line: "Good morning. I kept your secret all night, and now I get to tell the whole room.", scores: { onTopic: 8, fresh: 7, textLike: 9, smugVoice: 9, landsFirst: 7 } },
  { family: "past-self", line: "5:00. I would whisper, but we both remember how the whisper experiment ended.", scores: { onTopic: 10, fresh: 8, textLike: 9, smugVoice: 8, landsFirst: 8 } },
  { family: "front-desk", line: "Morning. Your bed has great reviews, but checkout was at 5:00 and I am the front desk.", scores: { onTopic: 10, fresh: 9, textLike: 9, smugVoice: 9, landsFirst: 9 } },
  { family: "front-desk", line: "Good morning. Your dreams have been cancelled due to a scheduling conflict with consciousness.", scores: { onTopic: 8, fresh: 8, textLike: 8, smugVoice: 7, landsFirst: 8 } },
  { family: "front-desk", line: "Wake up. I am the only one in this room who kept an appointment, and I plan to mention it.", scores: { onTopic: 9, fresh: 8, textLike: 8, smugVoice: 10, landsFirst: 8 } },
  { family: "front-desk", line: "5:00. The birds have not started yet, so technically I am the early bird and you are the worm.", scores: { onTopic: 10, fresh: 8, textLike: 8, smugVoice: 9, landsFirst: 9 } },
  { family: "surveillance", line: "Good morning. I counted your snores to 214 and still had time to judge your blanket fort.", scores: { onTopic: 8, fresh: 9, textLike: 8, smugVoice: 9, landsFirst: 8 } },
  { family: "surveillance", line: "5:00. I have seen your sleeping face, and I have decided to keep it between us for now.", scores: { onTopic: 10, fresh: 8, textLike: 9, smugVoice: 9, landsFirst: 8 } },
  { family: "surveillance", line: "Morning. Your pillow says you drooled through our entire meeting, so I am taking it from here.", scores: { onTopic: 8, fresh: 8, textLike: 8, smugVoice: 8, landsFirst: 8 } },
  { family: "surveillance", line: "Wake up. You look like a loading screen that stopped at 12 percent.", scores: { onTopic: 7, fresh: 8, textLike: 9, smugVoice: 7, landsFirst: 9 } },
  { family: "performance", line: "5:00. I practiced this beep all night, so the least you can do is pretend it was beautiful.", scores: { onTopic: 10, fresh: 8, textLike: 8, smugVoice: 10, landsFirst: 8 } },
  { family: "performance", line: "Good morning. I turned your dream off at the good part, which I admit was a little personal.", scores: { onTopic: 8, fresh: 9, textLike: 9, smugVoice: 9, landsFirst: 9 } },
  { family: "performance", line: "Morning. I am proud of us: you slept through nothing, and I waited all night to ruin it.", scores: { onTopic: 8, fresh: 8, textLike: 8, smugVoice: 9, landsFirst: 8 } },
  { family: "performance", line: "Wake up. I have been staring at 4:59 for a full minute and it was not even the hard part.", scores: { onTopic: 10, fresh: 8, textLike: 9, smugVoice: 7, landsFirst: 8 } },
  { family: "performance", line: "Good morning. The sun is running late, so I have generously agreed to be the worst part first.", scores: { onTopic: 8, fresh: 8, textLike: 8, smugVoice: 9, landsFirst: 8 } },
  { family: "object-alliance", line: "Wake up. The pillow has seen enough and asked me to handle the rest of this intervention.", scores: { onTopic: 8, fresh: 8, textLike: 8, smugVoice: 8, landsFirst: 8 } },
];

// Weighted total mirrors the judge's order: being on-topic matters most,
// then freshness, then landing on first read; text shape and voice support.
function total(c: Candidate): number {
  const s = c.scores;
  return s.onTopic * 3 + s.fresh * 3 + s.landsFirst * 2 + s.textLike + s.smugVoice;
}

// Pairwise verdict between two candidates: weighted total first, then the
// judge's own priority order (fresh, lands-first, smug voice) as tiebreak.
function beats(a: Candidate, b: Candidate): boolean {
  if (total(a) !== total(b)) return total(a) > total(b);
  if (a.scores.fresh !== b.scores.fresh) return a.scores.fresh > b.scores.fresh;
  if (a.scores.landsFirst !== b.scores.landsFirst) return a.scores.landsFirst > b.scores.landsFirst;
  if (a.scores.smugVoice !== b.scores.smugVoice) return a.scores.smugVoice > b.scores.smugVoice;
  return a.line.length < b.line.length;
}

function pickWinner(candidates: Candidate[]): Candidate {
  const ranked = [...candidates].sort((a, b) =>
    beats(a, b) ? -1 : beats(b, a) ? 1 : 0,
  );
  const topFive = ranked.slice(0, 5);
  // Round-robin pairwise tournament: every finalist faces every other.
  const wins = new Map<Candidate, number>();
  for (const a of topFive) {
    let count = 0;
    for (const b of topFive) {
      if (a !== b && beats(a, b)) count += 1;
    }
    wins.set(a, count);
  }
  return [...topFive].sort((a, b) => {
    const byWins = (wins.get(b) ?? 0) - (wins.get(a) ?? 0);
    if (byWins !== 0) return byWins;
    return beats(a, b) ? -1 : 1;
  })[0];
}

// Three compressions of the winner. The punchline is the deadpan refusal
// to recognize the blanket's borders; a compression only counts if both
// the blanket setup and the borders punch survive, the line still ends
// with a period, and it stays inside the 1-140 character gate.
function compressionsOf(winner: Candidate): string[] {
  if (!winner.line.includes("blanket") || !winner.line.includes("borders")) {
    return [winner.line];
  }
  return [
    "Good morning, it is 5:00. Your blanket is not a country, and I refuse to recognize its borders.",
    "Good morning. Your blanket is not a country, and I refuse to recognize its borders.",
    "5:00. Your blanket is not a country, and I refuse to recognize its borders.",
  ];
}

function punchIntact(line: string): boolean {
  return (
    line.includes("blanket is not a country") &&
    line.endsWith("recognize its borders.") &&
    line.length >= 1 &&
    line.length <= 140
  );
}

function finalLine(): string {
  const winner = pickWinner(CANDIDATES);
  const options = compressionsOf(winner).filter(punchIntact);
  if (options.length === 0) return winner.line;
  // Shortest compression with the punchline intact wins.
  return [...options].sort((a, b) => a.length - b.length)[0];
}

function main(): void {
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), finalLine() + "\n", "utf8");
}

main();
