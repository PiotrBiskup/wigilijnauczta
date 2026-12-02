// Usage: npm run set-password [-- "hasło"]  — stores the hash of the shared password in .env.local
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const SALT = 'wigilijna-uczta-2026|'; // must match src/lib/hash.ts
let raw = process.argv[2];
if (raw === undefined) {
  if (!process.stdin.isTTY) {
    console.error('Brak terminala do wpisania hasła. Podaj je jako argument: npm run set-password -- "twoje hasło"');
    process.exit(1);
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  raw = await rl.question('Wspólne hasło do Wigilii: ');
  rl.close();
}
const pw = raw.trim().toLowerCase();
if (pw.length < 4) { console.error('Hasło musi mieć co najmniej 4 znaki.'); process.exit(1); }
const id = createHash('sha256').update(SALT + pw).digest('hex');
let env = existsSync('.env.local') ? readFileSync('.env.local', 'utf8') : '';
env = env.replace(/^EVENT_ID=.*\n?/m, '') + `EVENT_ID=${id}\n`;
writeFileSync('.env.local', env);
console.log('Zapisano hash hasła w .env.local. Teraz: npm run deploy:rules');
