import { describe, expect, it } from 'vitest';
import type { Card } from '../src/cards.js';
import { boxCounts, dueCards, record, stateOf, type Progress } from '../src/leitner.js';

const DAY = 24 * 60 * 60 * 1000;
const cards: Card[] = [{ ru: 'дом', tr: ['ev'] }, { ru: 'вода́', tr: ['su'] }, { ru: 'стол', tr: ['masa'] }];
const t0 = Date.UTC(2026, 0, 1);

describe('record', () => {
  it('moves a card up one box and delays it on a right answer', () => {
    const p = record({}, cards[0]!, true, t0);
    expect(p['дом']).toEqual({ box: 2, due: t0 + 1 * DAY, right: 1, wrong: 0 });
  });

  it('sends a card back to box 1 on a wrong answer, due again today', () => {
    let p: Progress = { 'дом': { box: 4, due: t0 } };
    p = record(p, cards[0]!, false, t0);
    expect(p['дом']).toEqual({ box: 1, due: t0, right: 0, wrong: 1 });
  });

  it('never goes above box 5', () => {
    let p: Progress = {};
    for (let i = 0; i < 10; i++) p = record(p, cards[0]!, true, t0);
    expect(stateOf(p, cards[0]!).box).toBe(5);
  });

  it('does not change the progress object it was given', () => {
    const before: Progress = {};
    record(before, cards[0]!, true, t0);
    expect(before).toEqual({});
  });
});

describe('dueCards', () => {
  it('shows new cards, hides cards that are not due yet', () => {
    const p = record({}, cards[0]!, true, t0); // дом: due tomorrow
    expect(dueCards(cards, p, t0, 10).map((c) => c.ru)).toEqual(['вода́', 'стол']);
    expect(dueCards(cards, p, t0 + DAY, 10).map((c) => c.ru)).toContain('дом');
  });

  it('puts the least-known cards first and respects the limit', () => {
    const p: Progress = { 'дом': { box: 3, due: 0 }, 'стол': { box: 1, due: 0 } };
    expect(dueCards(cards, p, t0, 2).map((c) => c.ru)).toEqual(['вода́', 'стол']);
  });
});

describe('boxCounts', () => {
  it('counts cards per box', () => {
    const p = record({}, cards[0]!, true, t0);
    expect(boxCounts(cards, p)).toEqual([2, 1, 0, 0, 0]);
  });
});
