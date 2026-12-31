import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  Timestamp,
  collection,
  collectionGroup,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';

const ANNA = 'anna@example.com';
const BRUNO = 'bruno@example.com';
const CARLO = 'carlo@example.com';
const DORA = 'dora@example.com';
const CREATO_IL = Timestamp.fromDate(new Date('2026-01-01T10:00:00Z'));

let testEnv: RulesTestEnvironment;

const emailDi = (uid: string) => `${uid}@example.com`;
const come = (uid: string) =>
  testEnv.authenticatedContext(uid, { email: emailDi(uid), email_verified: true }).firestore();
const nonVerificato = () =>
  testEnv.authenticatedContext('falsa', { email: ANNA, email_verified: false }).firestore();
const senzaEmail = () => testEnv.authenticatedContext('anna').firestore();
const anonimo = () => testEnv.unauthenticatedContext().firestore();

const spesa = (modifica: DocumentData = {}): DocumentData => ({
  data: '2026-12-28',
  importoCent: 1001,
  descrizione: 'Spesa di prova',
  categoriaId: 'altro',
  pagatoDa: ANNA,
  fonte: 'personale',
  quote: { [ANNA]: 501, [BRUNO]: 500 },
  origine: 'manuale',
  creatoDa: 'anna',
  creatoIl: serverTimestamp(),
  modificatoIl: serverTimestamp(),
  ...modifica,
});

const pareggio = (modifica: DocumentData = {}): DocumentData => ({
  da: BRUNO,
  a: ANNA,
  importoCent: 500,
  data: '2026-12-28',
  ...modifica,
});

const categoria = (modifica: DocumentData = {}): DocumentData => ({
  nome: 'Altro',
  colore: '#757575',
  ordine: 0,
  attiva: true,
  ...modifica,
});

function senza(dati: DocumentData, campo: string): DocumentData {
  return Object.fromEntries(Object.entries(dati).filter(([nome]) => nome !== campo));
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-spese',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

// f1 è la famiglia di Anna e Bruno; Carlo e Dora sono i membri di un'altra famiglia, f2.
beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (contesto) => {
    const db = contesto.firestore();
    await setDoc(doc(db, 'famiglie/f1'), { nome: 'Prova', membri: [ANNA, BRUNO] });
    await setDoc(doc(db, 'famiglie/f2'), { nome: 'Esterna', membri: [CARLO, DORA] });
    await setDoc(
      doc(db, 'famiglie/f1/spese/s1'),
      spesa({ creatoIl: CREATO_IL, modificatoIl: CREATO_IL }),
    );
    await setDoc(doc(db, 'famiglie/f1/pareggi/p1'), pareggio());
    await setDoc(doc(db, 'famiglie/f1/categorie/c1'), categoria());
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

const raccolte = [
  { nome: 'spese', esistente: 's1', valido: spesa, modifica: { descrizione: 'Corretta' } },
  { nome: 'pareggi', esistente: 'p1', valido: pareggio, modifica: { importoCent: 600 } },
  { nome: 'categorie', esistente: 'c1', valido: categoria, modifica: { nome: 'Rinominata' } },
];

describe.each(raccolte)('accesso a $nome', ({ nome, esistente, valido, modifica }) => {
  const raccolta = `famiglie/f1/${nome}`;
  const documento = `${raccolta}/${esistente}`;
  const aggiornamento =
    nome === 'spese' ? { ...modifica, modificatoIl: serverTimestamp() } : modifica;
  const nuovo = (uid: string) => valido(nome === 'spese' ? { creatoDa: uid } : {});

  it.each(['anna', 'bruno'])('consente lettura, creazione e modifica a %s', async (uid) => {
    const db = come(uid);
    await assertSucceeds(getDoc(doc(db, documento)));
    await assertSucceeds(getDocs(collection(db, raccolta)));
    await assertSucceeds(setDoc(doc(db, `${raccolta}/nuovo`), nuovo(uid)));
    await assertSucceeds(updateDoc(doc(db, documento), aggiornamento));
  });

  it.each([
    ['un utente anonimo', anonimo],
    ["un utente esterno, membro di un'altra famiglia", () => come('carlo')],
    ["un account con l'email di un membro, non verificata", nonVerificato],
    ['un account senza email', senzaEmail],
  ])('nega tutto a %s', async (_chi, apri) => {
    const db = apri();
    await assertFails(getDoc(doc(db, documento)));
    await assertFails(getDocs(collection(db, raccolta)));
    await assertFails(setDoc(doc(db, `${raccolta}/nuovo`), nuovo('carlo')));
    await assertFails(updateDoc(doc(db, documento), aggiornamento));
    await assertFails(deleteDoc(doc(db, documento)));
  });
});

describe('famiglie', () => {
  it('consente ai membri di leggere e trovare la propria famiglia', async () => {
    for (const uid of ['anna', 'bruno']) {
      const db = come(uid);
      await assertSucceeds(getDoc(doc(db, 'famiglie/f1')));
      const trovate = await assertSucceeds(
        getDocs(query(collection(db, 'famiglie'), where('membri', 'array-contains', emailDi(uid)))),
      );
      expect(trovate.docs.map((d) => d.id)).toEqual(['f1']);
    }
  });

  it('nega la lettura ad anonimi ed esterni', async () => {
    await assertFails(getDoc(doc(anonimo(), 'famiglie/f1')));
    await assertFails(getDoc(doc(come('carlo'), 'famiglie/f1')));
  });

  it("nega l'elenco di tutte le famiglie", async () => {
    await assertFails(getDocs(collection(come('anna'), 'famiglie')));
  });

  it("riconosce l'email anche se l'account la riporta con le maiuscole", async () => {
    const db = testEnv
      .authenticatedContext('anna', { email: 'Anna@Example.com', email_verified: true })
      .firestore();
    await assertSucceeds(getDoc(doc(db, 'famiglie/f1')));
  });

  const nuova = (modifica: DocumentData = {}) => ({
    nome: 'Nuova',
    membri: [ANNA, CARLO],
    ...modifica,
  });

  it('consente di creare una famiglia di cui si fa parte', async () => {
    await assertSucceeds(setDoc(doc(come('anna'), 'famiglie/nuova'), nuova()));
  });

  it.each([
    ['un utente anonimo', anonimo],
    ['chi non ne fa parte', () => come('bruno')],
    ["chi ha un'email non verificata", nonVerificato],
    ['un account senza email', senzaEmail],
  ])('nega la creazione a %s', async (_chi, apri) => {
    await assertFails(setDoc(doc(apri(), 'famiglie/nuova'), nuova()));
  });

  it.each<[string, DocumentData]>([
    ['nome vuoto', { nome: ' ' }],
    ['un solo membro', { membri: [ANNA] }],
    ['tre membri', { membri: [ANNA, BRUNO, CARLO] }],
    ['membri uguali', { membri: [ANNA, ANNA] }],
    ['email con maiuscole', { membri: [ANNA, 'Carlo@example.com'] }],
    ['email non valida', { membri: [ANNA, 'carlo'] }],
    ['email con spazi', { membri: [ANNA, 'car lo@example.com'] }],
    ['membro non testuale', { membri: [ANNA, 1] }],
    ['membri non in elenco', { membri: { a: ANNA, b: CARLO } }],
    ['campo non previsto', { extra: true }],
  ])('rifiuta, in creazione e in modifica: %s', async (_caso, modifica) => {
    const db = come('anna');
    await assertFails(setDoc(doc(db, 'famiglie/nuova'), nuova(modifica)));
    await assertFails(updateDoc(doc(db, 'famiglie/f1'), modifica));
  });

  it('consente i nomi dei membri', async () => {
    const nomi = { [ANNA]: 'Anna', [BRUNO]: 'Bruno' };
    await assertSucceeds(updateDoc(doc(come('anna'), 'famiglie/f1'), { nomi }));
  });

  it.each([
    ['nome di un estraneo', { [CARLO]: 'Carlo' }],
    ['nome vuoto', { [ANNA]: ' ' }],
    ['nome non testuale', { [BRUNO]: 1 }],
    ['nomi non in mappa', ['Anna', 'Bruno']],
  ])('rifiuta: %s', async (_caso, nomi) => {
    await assertFails(updateDoc(doc(come('anna'), 'famiglie/f1'), { nomi }));
  });

  it.each(['nome', 'membri'])('rifiuta se manca %s', async (campo) => {
    await assertFails(setDoc(doc(come('anna'), 'famiglie/nuova'), senza(nuova(), campo)));
  });

  it('consente ai membri di rinominarla e di cambiare il partner', async () => {
    await assertSucceeds(updateDoc(doc(come('bruno'), 'famiglie/f1'), { nome: 'Altro nome' }));
    await assertSucceeds(updateDoc(doc(come('anna'), 'famiglie/f1'), { membri: [ANNA, CARLO] }));
    await assertFails(getDoc(doc(come('bruno'), 'famiglie/f1')));
  });

  it('nega a un membro di togliere sé stesso', async () => {
    await assertFails(updateDoc(doc(come('anna'), 'famiglie/f1'), { membri: [BRUNO, CARLO] }));
  });

  it.each([
    ['un utente anonimo', anonimo],
    ['un esterno', () => come('carlo')],
    ["chi ha un'email non verificata", nonVerificato],
  ])('nega modifica ed eliminazione a %s', async (_chi, apri) => {
    const riferimento = doc(apri(), 'famiglie/f1');
    await assertFails(updateDoc(riferimento, { nome: 'Altro nome' }));
    await assertFails(updateDoc(riferimento, { membri: [ANNA, CARLO] }));
    await assertFails(deleteDoc(riferimento));
  });

  it('consente a un membro di eliminarla', async () => {
    await assertSucceeds(deleteDoc(doc(come('bruno'), 'famiglie/f1')));
  });

  it('consente di eliminare le categorie solo insieme alla famiglia', async () => {
    const elimina = (uid: string, percorsi: string[]) => {
      const db = come(uid);
      const gruppo = writeBatch(db);
      for (const percorso of percorsi) gruppo.delete(doc(db, percorso));
      return gruppo.commit();
    };
    const tutto = ['famiglie/f1/categorie/c1', 'famiglie/f1'];
    await assertFails(elimina('anna', ['famiglie/f1/categorie/c1']));
    await assertFails(elimina('carlo', tutto));
    await assertSucceeds(elimina('anna', tutto));
  });
});

describe('percorsi non previsti', () => {
  it('nega raccolte sconosciute, famiglie inesistenti e ricerche tra famiglie', async () => {
    const db = come('anna');
    await assertFails(getDoc(doc(db, 'altro/x')));
    await assertFails(setDoc(doc(db, 'famiglie/f1/altro/x'), { a: 1 }));
    await assertFails(setDoc(doc(db, 'famiglie/inesistente/spese/x'), spesa()));
    await assertFails(getDocs(collectionGroup(db, 'spese')));
  });
});

describe('eliminazione', () => {
  it.each(['anna', 'bruno'])('consente a %s di eliminare spese e pareggi', async (uid) => {
    await assertSucceeds(deleteDoc(doc(come(uid), 'famiglie/f1/spese/s1')));
    await assertSucceeds(deleteDoc(doc(come(uid), 'famiglie/f1/pareggi/p1')));
  });

  it('nega di eliminare una categoria, che si può solo disattivare', async () => {
    const riferimento = doc(come('anna'), 'famiglie/f1/categorie/c1');
    await assertFails(deleteDoc(riferimento));
    await assertSucceeds(updateDoc(riferimento, { attiva: false }));
  });
});

describe('dati di una spesa', () => {
  const crea = (dati: DocumentData) => setDoc(doc(come('anna'), 'famiglie/f1/spese/nuova'), dati);

  it.each<[string, DocumentData]>([
    ['campi facoltativi', { fornitore: 'Negozio', partitaIva: '12345678903', ivaCent: 100 }],
    ['conto comune da scansione', { fonte: 'contoComune', origine: 'scansione' }],
    ["pagata dall'altro partner", { pagatoDa: BRUNO }],
    ['quota intera a uno solo', { quote: { [ANNA]: 0, [BRUNO]: 1001 } }],
    ['IVA zero', { ivaCent: 0 }],
    ['29 febbraio bisestile', { data: '2028-02-29' }],
    ['29 febbraio 2000', { data: '2000-02-29' }],
  ])('accetta: %s', async (_caso, modifica) => {
    await assertSucceeds(crea(spesa(modifica)));
  });

  it.each(Object.keys(spesa()))('rifiuta se manca %s', async (campo) => {
    await assertFails(crea(senza(spesa(), campo)));
  });

  it.each<[string, DocumentData]>([
    ['campo non previsto', { immagine: 'data:image/png;base64,AAAA' }],
    ['importo zero', { importoCent: 0, quote: { [ANNA]: 0, [BRUNO]: 0 } }],
    ['importo negativo', { importoCent: -2, quote: { [ANNA]: -1, [BRUNO]: -1 } }],
    ['importo decimale', { importoCent: 10.5, quote: { [ANNA]: 5.5, [BRUNO]: 5 } }],
    ['importo come testo', { importoCent: '1001' }],
    ['somma delle quote errata', { quote: { [ANNA]: 500, [BRUNO]: 500 } }],
    ['quota negativa', { quote: { [ANNA]: 1101, [BRUNO]: -100 } }],
    ['quote decimali', { quote: { [ANNA]: 500.5, [BRUNO]: 500.5 } }],
    ['una sola quota', { quote: { [ANNA]: 1001 } }],
    ['quota di un esterno', { quote: { [ANNA]: 501, [CARLO]: 500 } }],
    ['tre quote', { quote: { [ANNA]: 501, [BRUNO]: 500, [CARLO]: 0 } }],
    ['quote non in una mappa', { quote: [501, 500] }],
    ['pagata da un esterno', { pagatoDa: CARLO }],
    ['fonte sconosciuta', { fonte: 'altro' }],
    ['origine sconosciuta', { origine: 'altro' }],
    ['descrizione vuota', { descrizione: '  ' }],
    ['categoria vuota', { categoriaId: '' }],
    ['data in formato italiano', { data: '28/12/2026' }],
    ['data con ora', { data: '2026-12-28T10:00:00Z' }],
    ['data come timestamp', { data: serverTimestamp() }],
    ['30 febbraio', { data: '2028-02-30' }],
    ['31 aprile', { data: '2026-04-31' }],
    ['29 febbraio non bisestile', { data: '2026-02-29' }],
    ['29 febbraio 2100', { data: '2100-02-29' }],
    ['mese 13', { data: '2026-13-01' }],
    ['fornitore vuoto', { fornitore: '' }],
    ['fornitore nullo', { fornitore: null }],
    ['partita IVA con controllo errato', { partitaIva: '12345678901' }],
    ['partita IVA corta', { partitaIva: '1234567890' }],
    ['partita IVA di soli zeri', { partitaIva: '00000000000' }],
    ['IVA pari al totale', { ivaCent: 1001 }],
    ['IVA negativa', { ivaCent: -1 }],
    ['creatoDa di un altro', { creatoDa: 'bruno' }],
    ['creatoIl scelto dal client', { creatoIl: CREATO_IL }],
    ['modificatoIl scelto dal client', { modificatoIl: CREATO_IL }],
  ])('rifiuta: %s', async (_caso, modifica) => {
    await assertFails(crea(spesa(modifica)));
  });
});

describe('modifica di una spesa', () => {
  const modifica = (uid: string, dati: DocumentData) =>
    updateDoc(doc(come(uid), 'famiglie/f1/spese/s1'), {
      modificatoIl: serverTimestamp(),
      ...dati,
    });

  it("consente a un partner di correggere la spesa creata dall'altro", async () => {
    await assertSucceeds(
      modifica('bruno', { importoCent: 2000, quote: { [ANNA]: 1000, [BRUNO]: 1000 } }),
    );
  });

  it.each<[string, DocumentData]>([
    ['creatoDa cambiato', { creatoDa: 'bruno' }],
    ['creatoDa rimosso', { creatoDa: deleteField() }],
    ['creatoIl cambiato', { creatoIl: serverTimestamp() }],
    ['modificatoIl non aggiornato', { descrizione: 'Corretta', modificatoIl: CREATO_IL }],
    ['importo cambiato senza le quote', { importoCent: 2000 }],
    ['campo non previsto', { extra: true }],
  ])('rifiuta: %s', async (_caso, dati) => {
    await assertFails(modifica('bruno', dati));
  });
});

describe('dati di un pareggio', () => {
  const crea = (dati: DocumentData) => setDoc(doc(come('anna'), 'famiglie/f1/pareggi/nuovo'), dati);

  it('accetta una nota', async () => {
    await assertSucceeds(crea(pareggio({ nota: 'Bonifico' })));
  });

  it.each(Object.keys(pareggio()))('rifiuta se manca %s', async (campo) => {
    await assertFails(crea(senza(pareggio(), campo)));
  });

  it.each<[string, DocumentData]>([
    ['stessa persona', { a: BRUNO }],
    ['verso un esterno', { a: CARLO }],
    ['da un esterno', { da: CARLO }],
    ['importo zero', { importoCent: 0 }],
    ['importo negativo', { importoCent: -500 }],
    ['importo decimale', { importoCent: 10.5 }],
    ['data impossibile', { data: '2026-02-30' }],
    ['nota vuota', { nota: ' ' }],
    ['campo non previsto', { extra: true }],
  ])('rifiuta: %s', async (_caso, modifica) => {
    await assertFails(crea(pareggio(modifica)));
  });

  it('applica gli stessi controlli in modifica', async () => {
    await assertFails(updateDoc(doc(come('anna'), 'famiglie/f1/pareggi/p1'), { importoCent: 0 }));
  });
});

describe('dati di una categoria', () => {
  it('consente l’icona, anche composta', async () => {
    const dati = categoria({ icona: '🏋️‍♀️' });
    await assertSucceeds(setDoc(doc(come('anna'), 'famiglie/f1/categorie/nuova'), dati));
  });

  it.each([
    ['vuota', ''],
    ['troppo lunga', 'x'.repeat(17)],
    ['non testuale', 1],
  ])('rifiuta un’icona %s', async (_, icona) => {
    const dati = categoria({ icona });
    await assertFails(setDoc(doc(come('anna'), 'famiglie/f1/categorie/nuova'), dati));
  });

  const crea = (dati: DocumentData) =>
    setDoc(doc(come('anna'), 'famiglie/f1/categorie/nuova'), dati);

  it.each(Object.keys(categoria()))('rifiuta se manca %s', async (campo) => {
    await assertFails(crea(senza(categoria(), campo)));
  });

  it.each<[string, DocumentData]>([
    ['nome vuoto', { nome: '' }],
    ['colore non esadecimale', { colore: 'rosso' }],
    ['ordine negativo', { ordine: -1 }],
    ['ordine decimale', { ordine: 1.5 }],
    ['attiva non booleana', { attiva: 'sì' }],
    ['campo non previsto', { extra: true }],
  ])('rifiuta: %s', async (_caso, modifica) => {
    await assertFails(crea(categoria(modifica)));
  });

  it('applica gli stessi controlli in modifica', async () => {
    await assertFails(updateDoc(doc(come('anna'), 'famiglie/f1/categorie/c1'), { nome: '' }));
  });
});
