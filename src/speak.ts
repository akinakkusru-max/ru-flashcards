import { spawn } from 'node:child_process';

/** Arguments for macOS `say`: stress marks removed (NFD → drop U+0301 → NFC keeps й and ё). */
export function sayArgs(word: string, voice = 'Milena'): string[] {
  const plain = word.normalize('NFD').replace(/́/g, '').normalize('NFC');
  return ['-v', voice, plain];
}

let broken = false;

/** Say a Russian word out loud without waiting. On failure, warn once and stay quiet. */
export function speak(word: string, voice?: string): void {
  if (broken) return;
  if (process.platform !== 'darwin') {
    broken = true;
    console.log('  (voice works only on macOS)');
    return;
  }
  const child = spawn('say', sayArgs(word, voice), { stdio: 'ignore' });
  child.on('error', () => {
    broken = true;
    console.log('  (could not run "say"; voice turned off)');
  });
}
