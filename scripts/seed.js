// Node non risolve gli import TypeScript dei pacchetti: li carica Vite.
import { runnerImport } from 'vite';

await runnerImport('./scripts/seed.ts');
