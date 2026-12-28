import { readFileSync } from 'node:fs';
import {
  creaCategoria,
  creaCategorieIniziali,
  creaPareggio,
  creaSpesa,
  eliminaPareggio,
  eliminaSpesa,
  modificaCategoria,
  modificaPareggio,
  modificaSpesa,
  osservaCategorie,
  osservaFamiglia,
  osservaPareggi,
  osservaSpese,
  osservaSpesePersonali,
  salvaOrdineCategorie,
  type Istantanea,
  type Osservatore,
} from '@spese/firebase';
import type { Categoria, DatiSpesa, Famiglia, Pareggio, Spesa } from '@spese/shared';
import {
  assertFails,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  disableNetwork,
  doc,
  enableNetwork,
  setDoc,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';

// Le funzioni di packages/firebase provate contro le regole vere.
// Progetto diverso da firestore.test.ts: i due file girano in parallelo sullo stesso emulatore.
const PROGETTO = 'demo-spese-dati';
const DICEMBRE = { dal: '2026-12-01', al: '2026-12-31' };

let testEnv: RulesTestEnvironment;
const daChiudere: Unsubscribe[] = [];

// La libreria di test dichiara il vecchio tipo `compat`, ma l'istanza funziona con l'SDK modulare.
const come = (uid: string) => testEnv.authenticatedContext(uid).firestore() as unknown as Firestore;

const spesa = (modifica: Partial<DatiSpesa> = {}): DatiSpesa => ({
  data: '2026-12-28',
  importoCent: 1000,
  descrizione: 'Spesa di prova',
  categoriaId: 'altro',
  pagatoDa: 'anna',
  fonte: 'personale',
  quote: { anna: 500, bruno: 500 },
  origine: 'manuale',
  ...modifica,
});

/** Avvia un ascolto e ne raccoglie l'ultimo valore. */
function ascolta<T>(avvia: (osservatore: Osservatore<T>) => Unsubscribe) {
  const stato: { ultimo?: T; errore?: Error } = {};
  daChiudere.push(
    avvia({
      onDati: (dati) => (stato.ultimo = dati),
      onErrore: (errore) => (stato.errore = errore),
    }),
  );
  return stato;
}

const attendi = (verifica: () => void) => vi.waitFor(verifica, { timeout: 5000, interval: 20 });

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROGETTO,
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (contesto) => {
    await setDoc(doc(contesto.firestore(), 'famiglie/f1'), {
      nome: 'Prova',
      membri: ['anna', 'bruno'],
    });
  });
});

afterEach(() => {
  for (const chiudi of daChiudere.splice(0)) chiudi();
});

afterAll(async () => {
  await testEnv.cleanup();
});

it("trova la famiglia dell'utente, o null se non ne ha una", async () => {
  const diAnna = ascolta<Famiglia | null>((o) => osservaFamiglia(come('anna'), 'anna', o));
  const diCarlo = ascolta<Famiglia | null>((o) => osservaFamiglia(come('carlo'), 'carlo', o));
  await attendi(() => {
    expect(diAnna.ultimo).toEqual({ id: 'f1', nome: 'Prova', membri: ['anna', 'bruno'] });
    expect(diCarlo.ultimo).toBeNull();
  });
});

it('crea, modifica ed elimina una spesa, visibile anche al partner', async () => {
  const anna = come('anna');
  const bruno = come('bruno');
  const vista = ascolta<Istantanea<Spesa>>((o) => osservaSpese(bruno, 'f1', DICEMBRE, o));

  const { id, conferma } = creaSpesa(
    anna,
    'f1',
    'anna',
    spesa({ fornitore: 'Negozio', ivaCent: 100, partitaIva: undefined }),
  );
  await conferma;
  await attendi(() =>
    expect(vista.ultimo?.elementi).toMatchObject([{ id, fornitore: 'Negozio', creatoDa: 'anna' }]),
  );

  await modificaSpesa(bruno, 'f1', id, spesa({ descrizione: 'Corretta' })).conferma;
  await attendi(() => expect(vista.ultimo?.elementi[0]?.descrizione).toBe('Corretta'));
  const modificata = vista.ultimo?.elementi[0];
  expect(modificata).not.toHaveProperty('fornitore');
  expect(modificata).not.toHaveProperty('ivaCent');
  expect(modificata?.creatoDa).toBe('anna');

  await eliminaSpesa(bruno, 'f1', id).conferma;
  await attendi(() => expect(vista.ultimo?.elementi).toEqual([]));
});

it('filtra per periodo, ordina dalla più recente e separa le spese personali', async () => {
  const db = come('anna');
  const voci = [
    spesa({ descrizione: 'primo giorno', data: '2026-12-01' }),
    spesa({ descrizione: 'ultimo giorno', data: '2026-12-31', fonte: 'contoComune' }),
    spesa({ descrizione: 'ultimo giorno, dopo', data: '2026-12-31' }),
    spesa({ descrizione: 'novembre', data: '2026-11-30' }),
    spesa({ descrizione: 'gennaio', data: '2027-01-01', fonte: 'contoComune' }),
  ];
  for (const voce of voci) await creaSpesa(db, 'f1', 'anna', voce).conferma;

  const mese = ascolta<Istantanea<Spesa>>((o) => osservaSpese(db, 'f1', DICEMBRE, o));
  const personali = ascolta<Istantanea<Spesa>>((o) => osservaSpesePersonali(db, 'f1', o));
  await attendi(() => {
    expect(mese.ultimo?.elementi.map((s) => s.descrizione)).toEqual([
      'ultimo giorno, dopo',
      'ultimo giorno',
      'primo giorno',
    ]);
    expect(personali.ultimo?.elementi.map((s) => s.descrizione).sort()).toEqual([
      'novembre',
      'primo giorno',
      'ultimo giorno, dopo',
    ]);
  });
});

it('senza rete mostra subito la spesa come da sincronizzare', async () => {
  const db = come('anna');
  const vista = ascolta<Istantanea<Spesa>>((o) => osservaSpese(db, 'f1', DICEMBRE, o));
  await attendi(() => expect(vista.ultimo?.dallaCache).toBe(false));

  await disableNetwork(db);
  const { conferma } = creaSpesa(db, 'f1', 'anna', spesa());
  await attendi(() => expect(vista.ultimo?.elementi[0]?.daSincronizzare).toBe(true));

  await enableNetwork(db);
  await conferma;
  await attendi(() => expect(vista.ultimo?.elementi[0]?.daSincronizzare).toBe(false));
});

it('gestisce i pareggi', async () => {
  const db = come('bruno');
  const vista = ascolta<Istantanea<Pareggio>>((o) => osservaPareggi(db, 'f1', o));
  const dati = { daUid: 'bruno', aUid: 'anna', importoCent: 500, data: '2026-12-28' };

  const { id, conferma } = creaPareggio(db, 'f1', { ...dati, nota: 'Bonifico' });
  await conferma;
  await modificaPareggio(db, 'f1', id, { ...dati, importoCent: 600 }).conferma;
  await attendi(() =>
    expect(vista.ultimo?.elementi).toEqual([
      { ...dati, id, importoCent: 600, daSincronizzare: false },
    ]),
  );
  await eliminaPareggio(db, 'f1', id).conferma;
  await attendi(() => expect(vista.ultimo?.elementi).toEqual([]));
});

it('gestisce le categorie, in ordine', async () => {
  const db = come('anna');
  const vista = ascolta<Istantanea<Categoria>>((o) => osservaCategorie(db, 'f1', o));
  const casa = { nome: 'Casa', colore: '#6d4c41', ordine: 1, attiva: true };

  const { id, conferma } = creaCategoria(db, 'f1', casa);
  await conferma;
  await creaCategoria(db, 'f1', { ...casa, nome: 'Altro', ordine: 0 }).conferma;
  await modificaCategoria(db, 'f1', id, { ...casa, attiva: false }).conferma;
  await attendi(() =>
    expect(vista.ultimo?.elementi.map((c) => [c.nome, c.attiva])).toEqual([
      ['Altro', true],
      ['Casa', false],
    ]),
  );
});

it('crea le categorie iniziali e ne cambia l’ordine', async () => {
  const db = come('anna');
  const vista = ascolta<Istantanea<Categoria>>((o) => osservaCategorie(db, 'f1', o));

  await creaCategorieIniziali(db, 'f1');
  await attendi(() => expect(vista.ultimo?.elementi).toHaveLength(11));

  await salvaOrdineCategorie(db, 'f1', [
    { id: 'casa', ordine: 0 },
    { id: 'spesa-alimentare', ordine: 1 },
  ]);
  await attendi(() =>
    expect(vista.ultimo?.elementi.slice(0, 2).map((c) => c.id)).toEqual([
      'casa',
      'spesa-alimentare',
    ]),
  );
  await assertFails(creaCategorieIniziali(come('carlo'), 'f1'));
});

it('rifiuta dati non validi prima di scrivere', () => {
  expect(() => creaSpesa(come('anna'), 'f1', 'anna', spesa({ importoCent: 999 }))).toThrow();
});

it('segnala accesso negato e documenti non validi', async () => {
  const negato = ascolta<Istantanea<Spesa>>((o) => osservaSpese(come('carlo'), 'f1', DICEMBRE, o));
  await assertFails(creaSpesa(come('carlo'), 'f1', 'carlo', spesa()).conferma);
  await testEnv.withSecurityRulesDisabled(async (contesto) => {
    await setDoc(doc(contesto.firestore(), 'famiglie/f1/spese/rotta'), { data: '2026-12-28' });
  });
  const rotta = ascolta<Istantanea<Spesa>>((o) => osservaSpese(come('anna'), 'f1', DICEMBRE, o));
  await attendi(() => {
    expect(negato.errore).toMatchObject({ code: 'permission-denied' });
    expect(rotta.errore).toBeDefined();
  });
  expect(rotta.ultimo).toBeUndefined();
});
