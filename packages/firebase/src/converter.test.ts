import { Timestamp, deleteField } from 'firebase/firestore';
import { describe, expect, it } from 'vitest';
import { inSpesa, perCreazione, perModifica } from './converter';

const documento = {
  data: '2026-12-28',
  importoCent: 1000,
  descrizione: 'Spesa di prova',
  categoriaId: 'altro',
  pagatoDa: 'anna',
  fonte: 'personale',
  quote: { anna: 500, bruno: 500 },
  origine: 'manuale',
  creatoDa: 'anna',
  creatoIl: Timestamp.fromMillis(1000),
  modificatoIl: Timestamp.fromMillis(2000),
};

describe('inSpesa', () => {
  it("aggiunge l'id e converte i timestamp", () => {
    expect(inSpesa('s1', documento)).toEqual({
      ...documento,
      id: 's1',
      creatoIl: new Date(1000),
      modificatoIl: new Date(2000),
    });
  });

  it('rifiuta un documento non valido', () => {
    expect(() => inSpesa('s1', { ...documento, importoCent: 10.5 })).toThrow();
    expect(() => inSpesa('s1', { ...documento, creatoIl: null })).toThrow();
  });
});

it('omette i campi senza valore in creazione', () => {
  expect(perCreazione({ a: 0, b: '', c: undefined })).toEqual({ a: 0, b: '' });
});

it('rimuove i campi facoltativi senza valore in modifica', () => {
  const dati = perModifica({ a: 1, b: undefined, c: 3 }, ['b', 'c', 'd']);
  expect(Object.keys(dati).sort()).toEqual(['a', 'b', 'c', 'd']);
  expect(deleteField().isEqual(dati.b)).toBe(true);
  expect(deleteField().isEqual(dati.d)).toBe(true);
  expect(dati.c).toBe(3);
});
