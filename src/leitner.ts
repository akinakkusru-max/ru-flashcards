import type { Card } from './cards.js';

/**
 * Leitner boxes: every card starts in box 1. A right answer moves it up one box,
 * a wrong answer sends it back to box 1. Higher boxes wait longer before the
 * card is shown again.
 */
export const INTERVAL_DAYS = [0, 0, 1, 3, 7, 14] as const; // index = box (1..5)
export const MAX_BOX = 5;
const DAY = 24 * 60 * 60 * 1000;

export interface CardState {
  box: number;
  /** When the card is due again (ms since epoch). */
  due: number;
  /** All-time answer counts. Optional so progress files from older versions still load. */
  right?: number;
  wrong?: number;
}

/** Progress per card, keyed by the Russian word. */
export type Progress = Record<string, CardState>;

export function stateOf(progress: Progress, card: Card): CardState {
  return progress[card.ru] ?? { box: 1, due: 0 };
}

/** Cards due now, lowest box first (the ones you know least), at most `limit`. */
export function dueCards(cards: Card[], progress: Progress, now: number, limit: number): Card[] {
  return cards
    .map((card, index) => ({ card, index, s: stateOf(progress, card) }))
    .filter((x) => x.s.due <= now)
    .sort((a, b) => a.s.box - b.s.box || a.index - b.index)
    .slice(0, limit)
    .map((x) => x.card);
}

/** Return new progress after one answer; the input object is not changed. */
export function record(progress: Progress, card: Card, correct: boolean, now: number): Progress {
  const prev = stateOf(progress, card);
  const box = correct ? Math.min(prev.box + 1, MAX_BOX) : 1;
  return {
    ...progress,
    [card.ru]: {
      box,
      due: now + INTERVAL_DAYS[box]! * DAY,
      right: (prev.right ?? 0) + (correct ? 1 : 0),
      wrong: (prev.wrong ?? 0) + (correct ? 0 : 1),
    },
  };
}

/** How many cards sit in each box, for the summary. */
export function boxCounts(cards: Card[], progress: Progress): number[] {
  const counts = new Array(MAX_BOX + 1).fill(0) as number[];
  for (const c of cards) counts[stateOf(progress, c).box]!++;
  return counts.slice(1);
}
