import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { buildQuestions, expected, isCorrect, type Card } from './cards.js';
import { boxCounts, dueCards, record, type Progress } from './leitner.js';
import { formatStats } from './stats.js';
import { speak } from './speak.js';

const argv = process.argv.slice(2);
const value = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};

if (argv.includes('--help')) {
  console.log(`ru-flashcards: Russian flashcards in the terminal

  ru-flashcards                 study up to 10 due cards
  ru-flashcards --size 20       study up to 20
  ru-flashcards --level a2      study the A2 deck (a1, a2, b1, b2; default: a1)
  ru-flashcards --deck my.json  use your own deck ([{"ru": "...", "tr": ["..."]}])
  ru-flashcards --reset         forget all progress
  ru-flashcards --stats         show your progress and hardest words
  ru-flashcards --voice         say each Russian word out loud (macOS)

Answers ignore stress marks, ё/е and capital letters. Type q to stop.`);
  process.exit(0);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = ['a1', 'a2', 'b1', 'b2'];
const level = (value('level') ?? 'a1').toLowerCase();
if (!LEVELS.includes(level)) {
  console.error(`Unknown level "${level}". Choose one of: ${LEVELS.join(', ')}.`);
  process.exit(1);
}
const deckPath = value('deck') ?? join(root, 'data', `${level}.json`);
const progressPath = value('progress') ?? join(homedir(), '.ru-flashcards', 'progress.json');
const size = Number(value('size') ?? 10);
const voice = argv.includes('--voice');

const deck: Card[] = JSON.parse(readFileSync(deckPath, 'utf8'));
let progress: Progress = !argv.includes('--reset') && existsSync(progressPath)
  ? JSON.parse(readFileSync(progressPath, 'utf8'))
  : {};

const save = () => {
  mkdirSync(dirname(progressPath), { recursive: true });
  writeFileSync(progressPath, JSON.stringify(progress, null, 2) + '\n');
};

if (argv.includes('--stats')) {
  for (const line of formatStats(deck, progress)) console.log(line);
  console.log(`Boxes 1-5: ${boxCounts(deck, progress).join(' | ')}`);
  process.exit(0);
}

const now = Date.now();
const questions = buildQuestions(dueCards(deck, progress, now, size));
if (questions.length === 0) {
  console.log('Nothing is due right now. Come back later!');
  console.log(`Boxes 1-5: ${boxCounts(deck, progress).join(' | ')}`);
  process.exit(0);
}

// Line queue: works both when a person types and when answers are piped in
// (piped lines can arrive before the question is asked, so none may be lost).
const rl = createInterface({ input: process.stdin, terminal: false });
const lines: string[] = [];
const waiting: ((line: string | null) => void)[] = [];
let closed = false;
rl.on('line', (line) => (waiting.length ? waiting.shift()!(line) : lines.push(line)));
rl.on('close', () => {
  closed = true;
  while (waiting.length) waiting.shift()!(null);
});
const ask = (prompt: string): Promise<string | null> => {
  process.stdout.write(prompt);
  if (lines.length) return Promise.resolve(lines.shift()!);
  if (closed) return Promise.resolve(null);
  return new Promise((r) => waiting.push(r));
};

let right = 0;
let asked = 0;
console.log(`${questions.length} cards. Type q to stop.\n`);

for (const q of questions) {
  const label = q.direction === 'ru-tr' ? 'RU → TR' : 'TR → RU';
  if (voice && q.direction === 'ru-tr') speak(q.card.ru); // hear it before answering
  const answer = await ask(`[${label}] ${q.prompt}  > `);
  if (answer === null) break; // input closed
  if (!process.stdin.isTTY) process.stdout.write(answer + '\n'); // echo piped answers
  if (answer.trim().toLowerCase() === 'q') break;
  asked++;
  const ok = isCorrect(q, answer);
  if (ok) right++;
  console.log(ok ? '  ✓ correct' : `  ✗ answer: ${expected(q)}`);
  if (voice && q.direction === 'tr-ru') speak(q.card.ru); // hear the right answer
  progress = record(progress, q.card, ok, now);
  save();
}
rl.close();

console.log(`\nScore: ${right}/${asked}`);
console.log(`Boxes 1-5: ${boxCounts(deck, progress).join(' | ')}`);
console.log('');
for (const line of formatStats(deck, progress)) console.log(line);
