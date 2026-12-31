import { describe, expect, it } from 'vitest';
import { CATEGORIE_INIZIALI } from './categorie';
import {
  categoriaSchema,
  datiPareggioSchema,
  datiSpesaSchema,
  famigliaSchema,
  nomeMembro,
  spesaSchema,
} from './schemi';

const spesa = {
  data: '2026-12-28',
  importoCent: 1001,
  descrizione: 'Spesa di prova',
  categoriaId: 'altro',
  pagatoDa: 'anna',
  fonte: 'personale',
  quote: { anna: 501, bruno: 500 },
  origine: 'manuale',
};

describe('datiSpesaSchema', () => {
  it('accetta una spesa valida, con o senza campi facoltativi', () => {
    expect(datiSpesaSchema.safeParse(spesa).success).toBe(true);
    const completa = { ...spesa, fornitore: 'Negozio', partitaIva: '12345678903', ivaCent: 100 };
    expect(datiSpesaSchema.safeParse(completa).success).toBe(true);
  });

  it.each([
    ['somma delle quote errata', { quote: { anna: 500, bruno: 500 } }],
    ['una sola quota', { quote: { anna: 1001 } }],
    ['tre quote', { quote: { anna: 501, bruno: 400, carlo: 100 } }],
    ['quota negativa', { quote: { anna: 1101, bruno: -100 } }],
    ['chi ha pagato senza quota', { pagatoDa: 'carlo' }],
    ['importo decimale', { importoCent: 10.01 }],
    ['importo zero', { importoCent: 0, quote: { anna: 0, bruno: 0 } }],
    ['IVA pari al totale', { ivaCent: 1001 }],
    ['partita IVA errata', { partitaIva: '12345678901' }],
    ['descrizione vuota', { descrizione: '  ' }],
    ['fonte sconosciuta', { fonte: 'altro' }],
    ['data impossibile', { data: '2026-02-30' }],
  ])('rifiuta: %s', (_caso, modifica) => {
    expect(datiSpesaSchema.safeParse({ ...spesa, ...modifica }).success).toBe(false);
  });
});

describe('spesaSchema', () => {
  const tecnici = { id: 's1', creatoDa: 'anna', creatoIl: new Date(), modificatoIl: new Date() };

  it('richiede i campi tecnici', () => {
    expect(spesaSchema.safeParse({ ...spesa, ...tecnici }).success).toBe(true);
    expect(spesaSchema.safeParse(spesa).success).toBe(false);
  });

  it('applica gli stessi controlli di coerenza', () => {
    const errata = { ...spesa, ...tecnici, quote: { anna: 1, bruno: 1 } };
    expect(spesaSchema.safeParse(errata).success).toBe(false);
  });
});

it('rifiuta un pareggio con sé stessi', () => {
  const pareggio = { da: 'anna', a: 'bruno', importoCent: 500, data: '2026-12-28' };
  expect(datiPareggioSchema.safeParse(pareggio).success).toBe(true);
  expect(datiPareggioSchema.safeParse({ ...pareggio, a: 'anna' }).success).toBe(false);
});

describe('famigliaSchema', () => {
  const famiglia = { id: 'f1', nome: 'Prova', membri: ['anna@example.com', 'bruno@example.com'] };
  const conMembri = (...membri: string[]) => famigliaSchema.safeParse({ ...famiglia, membri });

  it('porta le email in minuscolo e senza spazi', () => {
    expect(conMembri(' Anna@Example.com ', 'bruno@example.com').data).toEqual(famiglia);
  });

  it.each([
    ['la stessa persona, anche con maiuscole diverse', ['anna@example.com', 'ANNA@example.com']],
    ['un solo membro', ['anna@example.com']],
    ['tre membri', ['anna@example.com', 'bruno@example.com', 'carlo@example.com']],
    ['email non valida', ['anna@example.com', 'bruno']],
  ])('rifiuta: %s', (_caso, membri) => {
    expect(conMembri(...membri).success).toBe(false);
  });

  it('accetta i nomi dei membri e mostra l’email se il nome manca', () => {
    const esito = famigliaSchema.parse({ ...famiglia, nomi: { 'anna@example.com': ' Anna ' } });
    expect(nomeMembro(esito, 'anna@example.com')).toBe('Anna');
    expect(nomeMembro(esito, 'bruno@example.com')).toBe('bruno@example.com');
  });

  it.each([
    ['nome di un estraneo', { 'carlo@example.com': 'Carlo' }],
    ['nome vuoto', { 'anna@example.com': ' ' }],
  ])('rifiuta: %s', (_caso, nomi) => {
    expect(famigliaSchema.safeParse({ ...famiglia, nomi }).success).toBe(false);
  });
});

it('ha categorie iniziali valide e senza id ripetuti', () => {
  expect(CATEGORIE_INIZIALI).toHaveLength(11);
  expect(new Set(CATEGORIE_INIZIALI.map((c) => c.id)).size).toBe(11);
  for (const categoria of CATEGORIE_INIZIALI) categoriaSchema.parse(categoria);
});
