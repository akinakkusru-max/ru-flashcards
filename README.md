# ru-flashcards

**Russian flashcards in the terminal, for Turkish speakers.** Questions alternate between Russian → Turkish and Turkish → Russian, and words you know come back less often.

```
6 cards. Type q to stop.

[RU → TR] дом  > ev
  ✓ correct
[TR → RU] su  > вода
  ✓ correct
[RU → TR] кни́га  > kitap
  ✓ correct
[TR → RU] masa  > стол
  ✓ correct
[RU → TR] окно́  > penceler
  ✗ answer: pencere
[TR → RU] araba  > машина
  ✓ correct

Score: 5/6
Boxes 1-5: 25 | 5 | 0 | 0 | 0
```

## Features

- **Both directions, in turn.** Odd questions show the Russian word, even ones show the Turkish meaning.
- **Forgiving answers.** Stress marks, ё/е, capital letters (with Turkish İ/ı rules), punctuation and extra spaces do not count as mistakes. `вода` and `вода́` are both right.
- **Several accepted meanings.** `друг` accepts both *arkadaş* and *dost*.
- **Leitner boxes.** A right answer moves a card up a box and waits longer before asking again (box 2: 1 day, 3: 3 days, 4: 7 days, 5: 14 days). A wrong answer sends it back to box 1. Progress is saved in `~/.ru-flashcards/progress.json`.
- **30 A1 words** with stress marks, checked by a language reviewer. Bring your own deck with `--deck`.

## Run

```bash
npx github:akinakkusru-max/ru-flashcards
```

Options: `--size 20` (cards per session), `--deck my.json`, `--reset` (forget progress), `--help`.

A deck is a JSON list:

```json
[{ "ru": "вода́", "tr": ["su"] }]
```

The first Turkish meaning is the one shown in the Turkish → Russian direction, so it should point to one word only.

## Develop

```bash
npm install
npm test          # 17 tests
npm start
```

The tests also check the deck itself: unique words, a stress mark on every word with more than one vowel, and no Turkish prompt that fits two cards.

## License

MIT

---

### Türkçe özet

Terminalde çalışan Rusça kelime kartı programı. Sorular sırayla Rusça → Türkçe ve Türkçe → Rusça gelir. Vurgu işareti, ё/е ve büyük-küçük harf farkı hata sayılmaz. Bildiğin kelimeler üst kutulara geçer ve daha seyrek sorulur (Leitner yöntemi); bilemediğin kelime başa döner.
