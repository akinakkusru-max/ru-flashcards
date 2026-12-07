import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildQuestions, expected, isCorrect, normalize, type Card } from '../src/cards.js';

const deck: Card[] = JSON.parse(readFileSync('data/a1.json', 'utf8'));
const card = (ru: string) => deck.find((c) => c.ru === ru)!;
const VOWELS = /[аеёиоуыэюя]/gi;

describe('normalize', () => {
  it('ignores stress marks, ё/е, case, punctuation and extra spaces', () => {
    expect(normalize('  Вода́! ')).toBe('вода');
    expect(normalize('ЕЩЁ')).toBe(normalize('еще'));
    expect(normalize('Teşekkür  ederim.')).toBe('teşekkür ederim');
  });

  it('ignores hints in parentheses, so "ay" answers "ay (takvim)"', () => {
    expect(normalize('ay (takvim)')).toBe('ay');
    const q = buildQuestions([card('ме́сяц')])[0]!;
    expect(isCorrect(q, 'ay')).toBe(true);
    expect(isCorrect(q, 'Ay (takvim)')).toBe(true);
  });

  it('keeps й intact (a careless stress strip turns it into и)', () => {
    expect(normalize('чай')).toBe('чай');
  });

  it('uses Turkish casing for İ and I', () => {
    expect(normalize('İŞ')).toBe('iş');
    expect(normalize('HAYIR')).toBe('hayır');
  });
});

describe('isCorrect', () => {
  const [ruTr, trRu] = buildQuestions([card('вода́'), card('вода́')]);

  it('accepts any listed meaning in the RU → TR direction', () => {
    const q = buildQuestions([card('друг')])[0]!;
    expect(isCorrect(q, 'arkadaş')).toBe(true);
    expect(isCorrect(q, 'Dost')).toBe(true);
    expect(isCorrect(q, 'kedi')).toBe(false);
  });

  it('accepts the Russian word with or without the stress mark', () => {
    expect(trRu!.direction).toBe('tr-ru');
    expect(isCorrect(trRu!, 'вода')).toBe(true);
    expect(isCorrect(trRu!, 'вода́')).toBe(true);
    expect(isCorrect(trRu!, 'водка')).toBe(false);
  });

  it('also accepts a listed synonym or aspect partner in the TR → RU direction', () => {
    const q = buildQuestions([{ ru: 'покупа́ть', tr: ['satın almak'], alt: ['купи́ть'] }, { ru: 'покупа́ть', tr: ['satın almak'], alt: ['купи́ть'] }])[1]!;
    expect(isCorrect(q, 'покупать')).toBe(true);
    expect(isCorrect(q, 'купить')).toBe(true);
    expect(isCorrect(q, 'продать')).toBe(false);
    expect(expected(q)).toBe('покупа́ть / купи́ть');
  });

  it('never accepts an empty answer', () => {
    expect(isCorrect(ruTr!, '   ')).toBe(false);
  });
});

describe('buildQuestions', () => {
  it('alternates directions, starting with Russian → Turkish', () => {
    expect(buildQuestions(deck.slice(0, 4)).map((q) => q.direction)).toEqual(['ru-tr', 'tr-ru', 'ru-tr', 'tr-ru']);
  });
});

const decks: Record<string, Card[]> = {
  a1: deck,
  a2: JSON.parse(readFileSync('data/a2.json', 'utf8')),
  b1: JSON.parse(readFileSync('data/b1.json', 'utf8')),
  b2: JSON.parse(readFileSync('data/b2.json', 'utf8')),
};

describe.each(Object.entries(decks))('deck %s', (_, cards) => {
  it('has 100 unique words and at least one meaning each', () => {
    expect(cards).toHaveLength(100);
    expect(new Set(cards.map((c) => c.ru)).size).toBe(cards.length);
    for (const c of cards) expect(c.tr.length).toBeGreaterThan(0);
  });

  const words = cards.flatMap((c) => [c.ru, ...(c.alt ?? [])]);

  it('marks stress on every word with more than one vowel, alternatives included', () => {
    const missing = words.filter((w) => (w.match(VOWELS) ?? []).length > 1 && !/[́ё]/.test(w));
    expect(missing).toEqual([]);
  });

  it('marks at most one stressed vowel per word', () => {
    expect(words.filter((w) => (w.match(/[́ё]/g) ?? []).length > 1)).toEqual([]);
  });

  it('has a Turkish prompt that points to exactly one card', () => {
    const prompts = cards.map((c) => normalize(c.tr[0]!));
    expect(new Set(prompts).size).toBe(prompts.length);
  });
});

const pairs = Object.keys(decks).flatMap((a, i) => Object.keys(decks).slice(i + 1).map((b) => [a, b] as const));

describe.each(pairs)('decks %s and %s together', (a, b) => {
  it('share no words, so progress from one level never mixes with another', () => {
    const all = (d: Card[]) => d.flatMap((c) => [c.ru, ...(c.alt ?? [])]).map(normalize);
    const first = new Set(all(decks[a]!));
    expect(all(decks[b]!).filter((w) => first.has(w))).toEqual([]);
  });

  it('use different Turkish prompts', () => {
    const first = new Set(decks[a]!.map((c) => normalize(c.tr[0]!)));
    expect(decks[b]!.filter((c) => first.has(normalize(c.tr[0]!))).map((c) => c.tr[0])).toEqual([]);
  });
});
