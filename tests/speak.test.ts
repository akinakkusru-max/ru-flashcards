import { describe, expect, it } from 'vitest';
import { sayArgs } from '../src/speak.js';

describe('sayArgs', () => {
  it('uses the Russian voice Milena by default', () => {
    expect(sayArgs('дом')).toEqual(['-v', 'Milena', 'дом']);
  });

  it('removes stress marks but keeps й and ё', () => {
    expect(sayArgs('вода́')).toEqual(['-v', 'Milena', 'вода']);
    expect(sayArgs('чай')).toEqual(['-v', 'Milena', 'чай']);
    expect(sayArgs('ёлка')).toEqual(['-v', 'Milena', 'ёлка']);
  });

  it('accepts another voice', () => {
    expect(sayArgs('дом', 'Yuri')).toEqual(['-v', 'Yuri', 'дом']);
  });
});
