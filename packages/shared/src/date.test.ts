import { describe, expect, it } from 'vitest';
import {
  dataDiCalendario,
  dataSchema,
  formattaData,
  leggiData,
  mascheraData,
  ultimaSettimana,
} from './date';

describe('dataSchema', () => {
  it.each(['2026-12-28', '2028-02-29'])('accetta %s', (data) => {
    expect(dataSchema.safeParse(data).success).toBe(true);
  });

  it.each(['2026-02-29', '2026-13-01', '28/12/2026', '2026-1-5', '2026-12-28T10:00:00Z', ''])(
    'rifiuta "%s"',
    (data) => {
      expect(dataSchema.safeParse(data).success).toBe(false);
    },
  );
});

describe('dataDiCalendario', () => {
  it('usa il giorno locale anche vicino alla mezzanotte', () => {
    expect(dataDiCalendario(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
    expect(dataDiCalendario(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('ultimaSettimana', () => {
  it.each([
    ['2026-12-30', '2026-12-24'],
    ['2027-01-03', '2026-12-28'],
    ['2028-03-01', '2028-02-24'],
    ['2026-03-30', '2026-03-24'],
  ])('al %s parte dal %s', (oggi, dal) => {
    expect(ultimaSettimana(oggi)).toEqual({ dal, al: oggi });
  });
});

describe('formattaData', () => {
  it('mostra la data in formato italiano', () => {
    expect(formattaData('2026-01-05')).toBe('05/01/2026');
  });
});

describe('leggiData', () => {
  it.each(['28/12/2026', ' 28/12/2026 '])('legge "%s"', (testo) => {
    expect(leggiData(testo)).toBe('2026-12-28');
  });

  it('accetta giorno e mese di una cifra', () => {
    expect(leggiData('5/1/2026')).toBe('2026-01-05');
  });

  it.each(['29/02/2026', '12/28/2026', '28/12/26', '2026-12-28', ''])('rifiuta "%s"', (testo) => {
    expect(leggiData(testo)).toBeNull();
  });
});

describe('mascheraData', () => {
  it.each([
    ['2', '2'],
    ['281', '28/1'],
    ['28122026', '28/12/2026'],
    ['28/12/20261', '28/12/2026'],
    ['28/', '28'],
  ])('"%s" diventa "%s"', (testo, atteso) => {
    expect(mascheraData(testo)).toBe(atteso);
  });
});
