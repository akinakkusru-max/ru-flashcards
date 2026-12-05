import { describe, expect, it } from 'vitest';
import type { Card } from '../src/cards.js';
import { record, type Progress } from '../src/leitner.js';
import { formatStats, hardest, summary } from '../src/stats.js';

const cards: Card[] = [
  { ru: 'дом', tr: ['ev'] },
  { ru: 'вода́', tr: ['su'] },
  { ru: 'стол', tr: ['masa'] },
];
const t0 = Date.UTC(2026, 0, 1);

/** Replay a list of [word, correct] answers. */
function play(answers: [string, boolean][]): Progress {
  let p: Progress = {};
  for (const [ru, ok] of answers) p = record(p, cards.find((c) => c.ru === ru)!, ok, t0);
  return p;
}

describe('record keeps counts', () => {
  it('counts right and wrong answers per word', () => {
    const p = play([['дом', true], ['дом', false], ['дом', false]]);
    expect(p['дом']).toMatchObject({ right: 1, wrong: 2 });
  });

  it('reads progress files from before counts existed', () => {
    const old: Progress = { 'дом': { box: 3, due: 0 } };
    expect(record(old, cards[0]!, false, t0)['дом']).toMatchObject({ right: 0, wrong: 1 });
  });
});

describe('hardest', () => {
  it('lists the most-missed words first and skips words never missed', () => {
    const p = play([
      ['вода́', false], ['вода́', false],
      ['дом', false], ['дом', true],
      ['стол', true],
    ]);
    expect(hardest(cards, p).map((h) => h.card.ru)).toEqual(['вода́', 'дом']);
  });

  it('breaks a tie by the lower success rate', () => {
    const p = play([['дом', false], ['дом', true], ['дом', true], ['вода́', false]]);
    // both missed once; вода 0% right, дом 67% right
    expect(hardest(cards, p).map((h) => h.card.ru)).toEqual(['вода́', 'дом']);
  });

  it('respects the limit', () => {
    const p = play([['дом', false], ['вода́', false], ['стол', false]]);
    expect(hardest(cards, p, 2)).toHaveLength(2);
  });
});

describe('summary', () => {
  it('counts studied words and accuracy', () => {
    const p = play([['дом', true], ['дом', true], ['вода́', false], ['вода́', true]]);
    expect(summary(cards, p)).toEqual({ studied: 2, total: 3, answers: 4, accuracy: 0.75 });
  });

  it('has no accuracy before the first answer', () => {
    expect(summary(cards, {}).accuracy).toBeNull();
    expect(formatStats(cards, {})).toEqual(['Studied: 0/3 words, 0 answers']);
  });
});
