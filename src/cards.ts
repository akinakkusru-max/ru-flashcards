/** One card: a Russian word (stress marked with U+0301) and its accepted Turkish meanings. */
export interface Card {
  ru: string;
  tr: string[];
  /** Other Russian words that are also right in Turkish → Russian (a synonym, the perfective partner). */
  alt?: string[];
}

export type Direction = 'ru-tr' | 'tr-ru';

export interface Question {
  card: Card;
  direction: Direction;
  /** What the learner sees. */
  prompt: string;
}

/**
 * Normalise an answer so small differences do not count as mistakes:
 * stress marks, ё/е, extra spaces, capital letters (with Turkish I/İ rules).
 * Hints in parentheses ("ay (takvim)") help the learner but are never required.
 * NFD splits й and ё, so only the stress accents are removed before NFC.
 */
export function normalize(s: string): string {
  return s
    .replace(/\([^)]*\)/g, '')
    .normalize('NFD')
    .replace(/[̀́]/g, '')
    .normalize('NFC')
    .toLocaleLowerCase('tr')
    .replace(/ё/g, 'е')
    .replace(/[.!?,]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The answer the program expects, shown after a wrong answer. */
export function expected(q: Question): string {
  return q.direction === 'ru-tr' ? q.card.tr.join(' / ') : [q.card.ru, ...(q.card.alt ?? [])].join(' / ');
}

export function isCorrect(q: Question, answer: string): boolean {
  const given = normalize(answer);
  if (given === '') return false;
  if (q.direction === 'ru-tr') return q.card.tr.some((t) => normalize(t) === given);
  return [q.card.ru, ...(q.card.alt ?? [])].some((w) => normalize(w) === given);
}

/** Build questions, alternating direction: first Russian → Turkish, then Turkish → Russian. */
export function buildQuestions(cards: Card[]): Question[] {
  return cards.map((card, i) => {
    const direction: Direction = i % 2 === 0 ? 'ru-tr' : 'tr-ru';
    return { card, direction, prompt: direction === 'ru-tr' ? card.ru : card.tr[0]! };
  });
}
