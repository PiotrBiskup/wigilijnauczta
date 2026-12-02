// Renders firestore.rules from the template with EVENT_ID from .env.local and deploys it
// with the personal Firebase account.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ACCOUNT = process.env.FIREBASE_ACCOUNT ?? 'piotr.biskup4@gmail.com';
const env = readFileSync('.env.local', 'utf8');
const id = env.match(/^EVENT_ID=([0-9a-f]{64})$/m)?.[1];
if (!id) { console.error('Brak EVENT_ID w .env.local — uruchom najpierw: npm run set-password'); process.exit(1); }
writeFileSync('firestore.rules', readFileSync('firestore.rules.template', 'utf8').replaceAll('__EVENT_ID__', id));
execFileSync('firebase', ['deploy', '--only', 'firestore', '--account', ACCOUNT, '--project', 'wigilijna-uczta-2026'], { stdio: 'inherit' });
