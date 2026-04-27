export type Word = {
  word: string;
  type: string;
  short: string;
  lock: string;
  example: string;
};

export const words: Word[] = [
  {
    word: "Solace",
    type: "noun",
    short: "Comfort in a quiet moment.",
    lock: "quiet comfort",
    example: "She found solace in the warm light by the window.",
  },
  {
    word: "Lilt",
    type: "noun",
    short: "A gentle rise and fall in sound.",
    lock: "soft rhythm",
    example: "His voice carried a lilt that made the story feel musical.",
  },
  {
    word: "Mellow",
    type: "adjective",
    short: "Soft, calm, and pleasantly warm.",
    lock: "easy calm",
    example: "The mellow afternoon made the room feel slower.",
  },
  {
    word: "Kindle",
    type: "verb",
    short: "To gently start or awaken.",
    lock: "spark gently",
    example: "A kind word can kindle courage at exactly the right time.",
  },
];
