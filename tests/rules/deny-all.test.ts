import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const PROJECT_ID = 'demo-spese';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe('regole di base: tutto negato', () => {
  const percorsi = [
    'famiglie/f1',
    'famiglie/f1/spese/s1',
    'famiglie/f1/pareggi/p1',
    'famiglie/f1/categorie/c1',
  ];

  for (const percorso of percorsi) {
    it(`nega la lettura di ${percorso} a un utente anonimo`, async () => {
      const db = testEnv.unauthenticatedContext().firestore();
      await assertFails(getDoc(doc(db, percorso)));
    });

    it(`nega la scrittura di ${percorso} a un utente anonimo`, async () => {
      const db = testEnv.unauthenticatedContext().firestore();
      await assertFails(setDoc(doc(db, percorso), { importoCent: 100 }));
    });

    it(`nega la lettura di ${percorso} a un utente autenticato`, async () => {
      const db = testEnv.authenticatedContext('utente-di-prova').firestore();
      await assertFails(getDoc(doc(db, percorso)));
    });

    it(`nega la scrittura di ${percorso} a un utente autenticato`, async () => {
      const db = testEnv.authenticatedContext('utente-di-prova').firestore();
      await assertFails(setDoc(doc(db, percorso), { importoCent: 100 }));
    });
  }
});
