# ru-flashcards

[![CI](https://github.com/akinakkusru-max/ru-flashcards/actions/workflows/ci.yml/badge.svg)](https://github.com/akinakkusru-max/ru-flashcards/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/ru-flashcards)](https://www.npmjs.com/package/ru-flashcards)

**Russian flashcards in the terminal, for Turkish speakers.** Questions alternate between Russian → Turkish and Turkish → Russian, and words you know come back less often.

![A six-card session: five right answers, one wrong answer with the correction, then the score and the hardest word](https://raw.githubusercontent.com/akinakkusru-max/ru-flashcards/main/docs/demo.gif)

## Features

- **Both directions, in turn.** Odd questions show the Russian word, even ones show the Turkish meaning.
- **Forgiving answers.** Stress marks, ё/е, capital letters (with Turkish İ/ı rules), punctuation and extra spaces do not count as mistakes. `вода` and `вода́` are both right.
- **Several accepted meanings.** `друг` accepts both *arkadaş* and *dost*.
- **Leitner boxes.** A right answer moves a card up a box and waits longer before asking again (box 2: 1 day, 3: 3 days, 4: 7 days, 5: 14 days). A wrong answer sends it back to box 1. Progress is saved in `~/.ru-flashcards/progress.json`.
- **Hints that are never required.** A prompt like *ay (takvim)* tells you which "ay" is meant (month, not moon); answering just *ay* is still right.
- **Four decks, 100 words each.** A1 (family, food, home, places, time, adjectives, verbs, colours), A2 (body, clothes, weather, travel, city, study, hobbies, common verbs) with `--level a2`, and B1 (work, feelings, society, nature, technology, ideas, linking words, verbs with their perfective partners) with `--level b1`, and B2 (economy, politics and law, science, environment, media, abstract ideas, linking adverbs, verbs with their perfective partners) with `--level b2`. Every word has its stress mark, and each deck was checked by two independent language reviewers. Bring your own deck with `--deck`.
- **More than one right Russian answer.** In Turkish → Russian, *doktor* accepts both `врач` and `до́ктор`, and *satın almak* accepts both aspects, `покупа́ть` and `купи́ть`.
- **Hear the words.** With `--voice` (macOS), each Russian word is said out loud by the built-in Russian voice: before you answer in Russian → Turkish, after you answer in Turkish → Russian.
- **Your hardest words.** Every answer is counted. After each session, and with `--stats`, you see how many words you have studied, your success rate and the five words you miss most:

```
Studied: 6/100 words, 6 answers, 50% right
Hardest words:
  1. кни́га = kitap  (1 wrong, 0 right)
  2. стол = masa  (1 wrong, 0 right)
  3. маши́на = araba  (1 wrong, 0 right)
```

## Run

```bash
npx ru-flashcards
```

Options: `--level a2`, `--level b1` or `--level b2` (deck level; default A1), `--size 20` (cards per session), `--voice` (say words out loud, macOS), `--stats` (progress and hardest words), `--deck my.json`, `--reset` (forget progress), `--help`.

A deck is a JSON list:

```json
[{ "ru": "вода́", "tr": ["su"] }, { "ru": "врач", "tr": ["doktor"], "alt": ["до́ктор"] }]
```

`alt` is optional: other Russian words that are also right in the Turkish → Russian direction.

The first Turkish meaning is the one shown in the Turkish → Russian direction, so it should point to one word only. Add a hint in parentheses when it could fit two words: `"ay (takvim)"`.

## Develop

```bash
npm install
npm test          # 36 tests
npm start
```

The tests also check every deck: unique words, a stress mark on every word with more than one vowel (alternatives too), no Turkish prompt that fits two cards, and no word shared between levels. Each check was tested by breaking a deck on purpose and seeing it fail.

## License

MIT

---

### Türkçe özet

Terminalde çalışan Rusça kelime kartı programı. Sorular sırayla Rusça → Türkçe ve Türkçe → Rusça gelir. Vurgu işareti, ё/е ve büyük-küçük harf farkı hata sayılmaz. Bildiğin kelimeler üst kutulara geçer ve daha seyrek sorulur (Leitner yöntemi); bilemediğin kelime başa döner. `--voice` ile Mac Rusça kelimeleri sesli okur. A1, A2, B1 ve B2 olmak üzere dört deste var; `--level a2`, `--level b1` ya da `--level b2` ile seçilir.
