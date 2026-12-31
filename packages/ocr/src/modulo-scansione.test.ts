import { componiSpesa } from '@spese/shared';
import { describe, expect, it } from 'vitest';
import { moduloDaScansione } from './modulo-scansione';

const alta = <T>(valore: T) => ({ valore, affidabilita: 'alta' as const });
const bassa = <T>(valore: T) => ({ valore, affidabilita: 'bassa' as const });

describe('moduloDaScansione', () => {
  it('precompila i campi letti e segnala solo quelli incerti', () => {
    const { valori, avvisi } = moduloDaScansione('uno', {
      totaleCent: alta(1205),
      data: alta('2026-12-28'),
      fornitore: bassa('Bottega di prova'),
      luogo: bassa('Borgo Inventato'),
    });

    expect(valori).toMatchObject({
      importo: '12,05',
      data: '28/12/2026',
      descrizione: 'Bottega di prova, Borgo Inventato',
      categoriaId: '',
      fonte: '',
      pagatoDa: 'uno',
    });
    expect(Object.keys(avvisi).sort()).toEqual(['descrizione']);
  });

  it('non inventa nulla se il documento non si legge', () => {
    const { valori, avvisi } = moduloDaScansione('uno', {});

    expect(valori).toMatchObject({ importo: '', data: '', descrizione: '' });
    expect(Object.keys(avvisi).sort()).toEqual(['data', 'importo']);
  });

  it('completato dall’utente dà una spesa da scansione', () => {
    const { valori } = moduloDaScansione('uno', {
      totaleCent: alta(1000),
      data: alta('2026-12-28'),
    });
    const esito = componiSpesa(
      { ...valori, descrizione: 'Pane', categoriaId: 'casa', fonte: 'contoComune' },
      ['uno', 'due'],
      'scansione',
    );

    expect(esito).toMatchObject({ valido: true, dati: { origine: 'scansione' } });
  });
});
