import type { Card } from './cards.js';
import { stateOf, type Progress } from './leitner.js';

export interface HardCard {
  card: Card;
  right: number;
  wrong: number;
}

/**
 * The cards you miss most: most wrong answers first; on a tie, the lower
 * success rate first. Cards never answered wrong are not listed.
 */
export function hardest(cards: Card[], progress: Progress, limit = 5): HardCard[] {
  return cards
    .map((card) => {
      const s = stateOf(progress, card);
      return { card, right: s.right ?? 0, wrong: s.wrong ?? 0 };
    })
    .filter((x) => x.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || a.right / (a.right + a.wrong) - b.right / (b.right + b.wrong))
    .slice(0, limit);
}

export interface Summary {
  /** Cards answered at least once. */
  studied: number;
  total: number;
  answers: number;
  /** Share of right answers, 0..1; null before the first answer. */
  accuracy: number | null;
}

export function summary(cards: Card[], progress: Progress): Summary {
  let studied = 0;
  let right = 0;
  let wrong = 0;
  for (const c of cards) {
    const s = stateOf(progress, c);
    const r = s.right ?? 0;
    const w = s.wrong ?? 0;
    if (r + w > 0) studied++;
    right += r;
    wrong += w;
  }
  const answers = right + wrong;
  return { studied, total: cards.length, answers, accuracy: answers ? right / answers : null };
}

/** Lines for the terminal. */
export function formatStats(cards: Card[], progress: Progress): string[] {
  const s = summary(cards, progress);
  const lines = [
    `Studied: ${s.studied}/${s.total} words, ${s.answers} answers` +
      (s.accuracy === null ? '' : `, ${Math.round(s.accuracy * 100)}% right`),
  ];
  const hard = hardest(cards, progress);
  if (hard.length) {
    lines.push('Hardest words:');
    hard.forEach((h, i) => lines.push(`  ${i + 1}. ${h.card.ru} = ${h.card.tr[0]}  (${h.wrong} wrong, ${h.right} right)`));
  }
  return lines;
}
