import { describe, expect, it } from 'vitest';
import { componiSpesa, moduloSpesaVuoto, type ValoriModuloSpesa } from './modulo-spesa';

const membri = ['uno', 'due'] as const;
const compilato: ValoriModuloSpesa = {
  ...moduloSpesaVuoto('uno', '2026-12-28'),
  importo: '10,01',
  descrizione: '  Pane  ',
  categoriaId: 'casa',
  fonte: 'personale',
};

const componi = (modifiche: Partial<ValoriModuloSpesa> = {}) =>
  componiSpesa({ ...compilato, ...modifiche }, membri, 'manuale');

describe('componiSpesa', () => {
  it('include fornitore, partita IVA e IVA solo se indicati', () => {
    expect(
      componi({ fornitore: ' Bottega ', partitaIva: '123 456 789 03', iva: '1,80' }),
    ).toMatchObject({
      valido: true,
      dati: { fornitore: 'Bottega', partitaIva: '12345678903', ivaCent: 180 },
    });
  });

  it('rifiuta una partita IVA sbagliata e un’IVA non minore dell’importo', () => {
    expect(componi({ partitaIva: '12345678900', iva: '10,01' })).toMatchObject({
      valido: false,
      errori: { partitaIva: expect.any(String), iva: expect.any(String) },
    });
  });

  it('ripartisce a metà e lascia il resto a chi ha pagato', () => {
    expect(componi()).toEqual({
      valido: true,
      dati: {
        data: '2026-12-28',
        importoCent: 1001,
        descrizione: 'Pane',
        categoriaId: 'casa',
        pagatoDa: 'uno',
        fonte: 'personale',
        quote: { uno: 501, due: 500 },
        origine: 'manuale',
      },
    });
  });

  it('usa la quota scritta per chi non ha pagato', () => {
    expect(componi({ pagatoDa: 'due', quotaAltro: '3' })).toMatchObject({
      dati: { quote: { due: 701, uno: 300 } },
    });
  });

  it.each(['0', '10,01'])('accetta la quota limite %s', (quotaAltro) => {
    expect(componi({ quotaAltro }).valido).toBe(true);
  });

  it('con il conto comune ignora la quota scritta a mano', () => {
    expect(componi({ fonte: 'contoComune', quotaAltro: '999' })).toMatchObject({
      dati: { quote: { uno: 501, due: 500 } },
    });
  });

  it.each(['10,02', '-1', 'abc'])('rifiuta la quota %s', (quotaAltro) => {
    expect(componi({ quotaAltro })).toMatchObject({
      valido: false,
      errori: { quotaAltro: expect.any(String) },
    });
  });

  it('segnala tutti i campi mancanti di un modulo vuoto', () => {
    const esito = componiSpesa({ ...moduloSpesaVuoto('uno'), data: '' }, membri, 'manuale');
    expect(esito.valido ? [] : Object.keys(esito.errori).sort()).toEqual([
      'categoriaId',
      'data',
      'descrizione',
      'fonte',
      'importo',
    ]);
  });

  it.each(['31/02/2026', '2026-12-28'])('rifiuta la data %s', (data) => {
    expect(componi({ data })).toMatchObject({
      valido: false,
      errori: { data: expect.any(String) },
    });
  });

  it('rifiuta un importo pari a zero', () => {
    expect(componi({ importo: '0,00' })).toMatchObject({ valido: false });
  });
});
