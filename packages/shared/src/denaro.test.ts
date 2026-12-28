import { describe, expect, it } from 'vitest';
import { altroMembro, formattaImporto, leggiImporto, ripartisciAMeta } from './denaro';

const membri = ['anna', 'bruno'] as const;

describe('ripartisciAMeta', () => {
  it('divide in parti uguali un importo pari', () => {
    expect(ripartisciAMeta(1000, membri, 'anna')).toEqual({ anna: 500, bruno: 500 });
  });

  it.each(['anna', 'bruno'])('lascia il centesimo di resto a chi ha pagato (%s)', (pagatoDa) => {
    const quote = ripartisciAMeta(1001, membri, pagatoDa);
    expect(quote[pagatoDa]).toBe(501);
    expect(quote[altroMembro(membri, pagatoDa)]).toBe(500);
  });

  it('gestisce un solo centesimo', () => {
    expect(ripartisciAMeta(1, membri, 'bruno')).toEqual({ anna: 0, bruno: 1 });
  });

  it.each([0, -100, 10.5, Number.NaN])('rifiuta un importo non valido: %s', (importo) => {
    expect(() => ripartisciAMeta(importo, membri, 'anna')).toThrow();
  });

  it('rifiuta chi non fa parte della famiglia', () => {
    expect(() => ripartisciAMeta(1000, membri, 'carlo')).toThrow();
  });
});

describe('formattaImporto', () => {
  it.each([
    [5, '0,05 €'],
    [123456, '1.234,56 €'],
    [-1050, '-10,50 €'],
  ])('%i centesimi -> %s', (cent, atteso) => {
    expect(formattaImporto(cent).replace(/\s/g, ' ')).toBe(atteso);
  });
});

describe('leggiImporto', () => {
  it.each([
    ['12', 1200],
    ['12,5', 1250],
    ['12,50', 1250],
    ['12.50', 1250],
    ['0,05', 5],
    ['1.234', 123400],
    ['1.234,56', 123456],
    ['1234,56', 123456],
    [' € 12,50 ', 1250],
    ['0', 0],
  ])('legge %s', (testo, atteso) => {
    expect(leggiImporto(testo)).toBe(atteso);
  });

  it.each(['', 'abc', '-5', '12,345', '1,234.56', '12,', '1.23,4', '99999999999999999'])(
    'rifiuta «%s»',
    (testo) => {
      expect(leggiImporto(testo)).toBeNull();
    },
  );
});
