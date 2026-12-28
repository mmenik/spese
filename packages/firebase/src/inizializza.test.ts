import { expect, it } from 'vitest';
import { leggiConfigurazione } from './configurazione';
import { inizializzaFirebase } from './inizializza';

it('senza configurazione collega Auth e Firestore agli emulatori', () => {
  const { auth, db } = inizializzaFirebase(leggiConfigurazione({}));
  expect(db.app.options.projectId).toBe('demo-spese');
  expect(auth.emulatorConfig).toMatchObject({ host: 'localhost', port: 9099 });
  expect(db.toJSON()).toMatchObject({ settings: { host: 'localhost:8080', ssl: false } });
});
