import { describe, expect, it } from 'vitest';
import { calcolaSaldo } from './saldo';

const membri = ['anna', 'bruno'] as const;
const personale = (pagatoDa: string, anna: number, bruno: number) => ({
  fonte: 'personale' as const,
  pagatoDa,
  quote: { anna, bruno },
});
const pareggio = (daUid: string, aUid: string, importoCent: number) => ({
  daUid,
  aUid,
  importoCent,
});

describe('calcolaSaldo', () => {
  it('è in pari senza movimenti', () => {
    expect(calcolaSaldo(membri, [], [])).toBeNull();
  });

  it('ignora le spese dal conto comune', () => {
    const spesa = { ...personale('anna', 5000, 5000), fonte: 'contoComune' as const };
    expect(calcolaSaldo(membri, [spesa], [])).toBeNull();
  });

  it("addebita all'altro partner la sua quota", () => {
    expect(calcolaSaldo(membri, [personale('anna', 501, 500)], [])).toEqual({
      creditore: 'anna',
      debitore: 'bruno',
      importoCent: 500,
    });
    expect(calcolaSaldo(membri, [personale('bruno', 500, 501)], [])).toEqual({
      creditore: 'bruno',
      debitore: 'anna',
      importoCent: 500,
    });
  });

  it('rispetta una ripartizione diversa dal 50/50', () => {
    expect(calcolaSaldo(membri, [personale('anna', 0, 3000)], [])?.importoCent).toBe(3000);
    expect(calcolaSaldo(membri, [personale('anna', 3000, 0)], [])).toBeNull();
  });

  it('compensa le spese dei due partner', () => {
    const spese = [personale('anna', 2000, 2000), personale('bruno', 3500, 3500)];
    expect(calcolaSaldo(membri, spese, [])).toEqual({
      creditore: 'bruno',
      debitore: 'anna',
      importoCent: 1500,
    });
  });

  it('riduce, azzera o ribalta il debito con un pareggio', () => {
    const spese = [personale('anna', 2000, 2000)];
    expect(calcolaSaldo(membri, spese, [pareggio('bruno', 'anna', 500)])?.importoCent).toBe(1500);
    expect(calcolaSaldo(membri, spese, [pareggio('bruno', 'anna', 2000)])).toBeNull();
    expect(calcolaSaldo(membri, spese, [pareggio('bruno', 'anna', 2500)])).toEqual({
      creditore: 'bruno',
      debitore: 'anna',
      importoCent: 500,
    });
  });

  it("non dipende dall'ordine dei membri", () => {
    const spese = [personale('anna', 2000, 2000)];
    expect(calcolaSaldo(['bruno', 'anna'], spese, [])).toEqual(calcolaSaldo(membri, spese, []));
  });

  it('rifiuta dati che non riguardano i due partner', () => {
    expect(() => calcolaSaldo(membri, [personale('carlo', 1, 1)], [])).toThrow();
    expect(() => calcolaSaldo(membri, [], [pareggio('anna', 'carlo', 100)])).toThrow();
    expect(() => calcolaSaldo(membri, [], [pareggio('anna', 'anna', 100)])).toThrow();
  });
});
