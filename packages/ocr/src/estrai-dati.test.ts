import { describe, expect, it } from 'vitest';
import { estraiDati } from './estrai-dati';

// Documenti inventati: le partite IVA hanno solo la cifra di controllo corretta.
const OGGI = '2026-12-31';
const estrai = (...righe: string[]) => estraiDati(righe.join('\n'), OGGI);
const alta = <T>(valore: T) => ({ valore, affidabilita: 'alta' });
const bassa = <T>(valore: T) => ({ valore, affidabilita: 'bassa' });

describe('documenti completi', () => {
  it('legge uno scontrino', () => {
    expect(
      estrai(
        'Alimentari Esempio S.r.l.',
        'Via Inventata 1',
        'P.IVA 12345678903',
        'DOCUMENTO COMMERCIALE',
        'di vendita o prestazione',
        'DESCRIZIONE   IVA   Prezzo(€)',
        'PANE          4%    2,50',
        'DETERSIVO     22%   10,00',
        'SUBTOTALE     12,50',
        'TOTALE COMPLESSIVO  12,50',
        'DI CUI IVA  1,90',
        'Pagamento contante  20,00',
        'Resto  7,50',
        'Importo pagato  12,50',
        '28-12-2026 10:31',
        'DOCUMENTO N. 0012-0034',
      ),
    ).toEqual({
      totaleCent: alta(1250),
      data: alta('2026-12-28'),
      ivaCent: alta(190),
      partitaIva: alta('12345678903'),
      fornitore: bassa('Alimentari Esempio S.r.l.'),
    });
  });

  it('legge una fattura, segnalando la partita IVA ambigua', () => {
    expect(
      estrai(
        'Idraulica Esempio',
        'Partita IVA: IT 12345678903',
        'Fattura n. 7 Data 01/12/2026',
        'Cliente: Prova P. IVA 98765432103',
        'Totale imponibile 1.000,00',
        'Totale IVA 22% 220,00',
        'Totale documento € 1.220,00',
        'Scadenza 15/12/2026',
      ),
    ).toEqual({
      totaleCent: alta(122000),
      data: alta('2026-12-01'),
      ivaCent: alta(22000),
      partitaIva: bassa('12345678903'),
      fornitore: bassa('Idraulica Esempio'),
    });
  });

  it('non inventa nulla da un testo vuoto o illeggibile', () => {
    expect(estrai('')).toEqual({});
    expect(estrai('~~ .. 12', '|| 99,9 %')).toEqual({});
  });
});

describe('totale', () => {
  it.each([
    ['TOTALE 12.50', 1250],
    ['TOTALE EURO 12 , 50', 1250],
    ['TOTALE € 1.234,56', 123456],
    ['T0TALE 8,00', 800],
    ['FOTALE COMPLESSIVO € 11,92', 1192],
    ['TOT ALE 8,00', 800],
    ['TOTALE (IVA INCLUSA) 8,00', 800],
    ['IMPORTO PAGATO 8,00', 800],
  ])('legge «%s»', (riga, atteso) => {
    expect(estrai(riga).totaleCent).toEqual(alta(atteso));
  });

  it.each([
    'SUBTOTALE 12,50',
    'SUB TOTALE 12,50',
    'TOTALE RESTO 7,50',
    'TOTALE CONTANTE 20,00',
    'TOTALE IVA 2,25',
    'TOTALE SCONTI 3,00',
    'TOTALE 0,00',
    'TOTALE -5,00',
    'TOTALE 12',
    'PANE 2,50',
  ])('ignora «%s»', (riga) => {
    expect(estrai(riga).totaleCent).toBeUndefined();
  });

  it('segnala i valori discordi, preferendo il totale complessivo', () => {
    expect(estrai('TOTALE COMPLESSIVO 12,50', 'TOTALE 72,50').totaleCent).toEqual(bassa(1250));
  });

  it('segnala uno spazio che può aver spezzato la cifra', () => {
    expect(estrai('TOTALE 1 2,50').totaleCent?.affidabilita).toBe('bassa');
  });

  it('accetta l’importo da solo sulla riga dopo, segnalandolo', () => {
    expect(estrai('TOTALE COMPLESSIVO', '€ 12,50').totaleCent).toEqual(bassa(1250));
    expect(estrai('TOTALE COMPLESSIVO', 'RESTO 7,50').totaleCent).toBeUndefined();
    expect(estrai('TOTALE 12,5', '7,50').totaleCent).toBeUndefined();
  });
});

describe('data', () => {
  it.each([
    ['28/12/2026', '2026-12-28'],
    ['28-12-26', '2026-12-28'],
    ['5.1.2026', '2026-01-05'],
    ['28 / 12 / 2026', '2026-12-28'],
    ['31/12/2026', '2026-12-31'],
  ])('legge %s', (testo, atteso) => {
    expect(estrai(testo).data).toEqual(alta(atteso));
  });

  it.each(['31/02/2026', '01/01/2027', '12/13/2026', '28/12-2026', 'SCADENZA 01/12/2026'])(
    'scarta «%s»',
    (testo) => {
      expect(estrai(testo).data).toBeUndefined();
    },
  );

  it('preferisce la data accanto all’ora e segnala quelle ambigue', () => {
    expect(estrai('PROMO 01/12/2026', '28/12/2026 10:31').data).toEqual(alta('2026-12-28'));
    expect(estrai('01/12/2026', '28/12/2026').data).toEqual(bassa('2026-12-01'));
  });

  it('segnala una data di oltre un anno fa', () => {
    expect(estrai('28/12/2016').data).toEqual(bassa('2016-12-28'));
  });
});

describe('IVA', () => {
  it('scarta un valore non minore del totale', () => {
    expect(estrai('TOTALE 10,00', 'DI CUI IVA 10,00').ivaCent).toBeUndefined();
  });

  it('legge «DI CUL IVA», come l’OCR può leggere la I', () => {
    expect(estrai('TOTALE 12,20', 'DI CUL IVA 2,20').ivaCent).toEqual(alta(220));
  });

  it('segnala un’aliquota impossibile o un totale mancante', () => {
    expect(estrai('TOTALE 10,00', 'DI CUI IVA 5,00').ivaCent).toEqual(bassa(500));
    expect(estrai('DI CUI IVA 1,80').ivaCent).toEqual(bassa(180));
  });

  it('non scambia l’aliquota per l’importo', () => {
    expect(estrai('TOTALE 12,20', 'DI CUI IVA 22,00% 2,20').ivaCent).toEqual(alta(220));
  });
});

describe('partita IVA', () => {
  it('tollera gli spazi dopo l’etichetta', () => {
    expect(estrai('P.IVA 123 4567 8903').partitaIva).toEqual(alta('12345678903'));
  });

  it('scarta la cifra di controllo errata', () => {
    expect(estrai('P.IVA 12345678901').partitaIva).toBeUndefined();
  });

  it('segnala quella senza etichetta', () => {
    expect(estrai('CF 12345678903').partitaIva).toEqual(bassa('12345678903'));
  });
});

describe('fornitore', () => {
  it('salta le righe che non sono un nome', () => {
    expect(estrai('*** 123 ***', 'DOCUMENTO COMMERCIALE', 'Bar Esempio').fornitore).toEqual(
      bassa('Bar Esempio'),
    );
    expect(estrai('Via Inventata 1', 'TEL 000 000').fornitore).toBeUndefined();
  });
});
