import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildQuestions, isCorrect, normalize, type Card } from '../src/cards.js';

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

  it('never accepts an empty answer', () => {
    expect(isCorrect(ruTr!, '   ')).toBe(false);
  });
});

describe('buildQuestions', () => {
  it('alternates directions, starting with Russian → Turkish', () => {
    expect(buildQuestions(deck.slice(0, 4)).map((q) => q.direction)).toEqual(['ru-tr', 'tr-ru', 'ru-tr', 'tr-ru']);
  });
});

describe('deck', () => {
  it('has unique words and at least one meaning each', () => {
    expect(new Set(deck.map((c) => c.ru)).size).toBe(deck.length);
    for (const c of deck) expect(c.tr.length).toBeGreaterThan(0);
  });

  it('marks stress on every word with more than one vowel', () => {
    const missing = deck.filter((c) => (c.ru.match(VOWELS) ?? []).length > 1 && !/[́ё]/.test(c.ru));
    expect(missing.map((c) => c.ru)).toEqual([]);
  });

  it('has a Turkish prompt that points to exactly one card', () => {
    const prompts = deck.map((c) => normalize(c.tr[0]!));
    expect(new Set(prompts).size).toBe(prompts.length);
  });
});
