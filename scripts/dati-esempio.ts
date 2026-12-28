import { ripartisciAMeta, type DatiPareggio, type DatiSpesa, type Fonte } from '@spese/shared';

// Dati inventati per gli emulatori: niente persone, negozi o spese reali.

export const PERSONE = [
  { chiave: 'uno', nome: 'Partner Uno', email: 'uno@example.com' },
  { chiave: 'due', nome: 'Partner Due', email: 'due@example.com' },
] as const;

export const NOME_FAMIGLIA = 'Famiglia di esempio';

type Chi = 'uno' | 'due';
type Voce = [
  giorniFa: number,
  importoCent: number,
  descrizione: string,
  categoriaId: string,
  chi: Chi,
  fonte: Fonte,
];

const voci: Voce[] = [
  [0, 4235, 'Spesa settimanale', 'spesa-alimentare', 'uno', 'contoComune'],
  [2, 2851, 'Cena fuori', 'ristoranti-bar', 'due', 'personale'],
  [5, 6000, 'Carburante', 'trasporti', 'uno', 'personale'],
  [9, 8740, 'Bolletta della luce', 'bollette', 'due', 'contoComune'],
  [13, 1590, 'Farmacia', 'salute', 'due', 'personale'],
  [20, 3999, 'Regalo di compleanno', 'regali', 'uno', 'personale'],
  [28, 75000, 'Affitto', 'casa', 'uno', 'contoComune'],
  [35, 5320, 'Spesa settimanale', 'spesa-alimentare', 'due', 'personale'],
  [47, 2400, 'Cinema', 'tempo-libero', 'uno', 'personale'],
  [58, 18900, 'Treno e albergo', 'viaggi', 'due', 'personale'],
  [66, 4990, 'Maglione', 'abbigliamento', 'uno', 'personale'],
  [80, 1250, 'Ferramenta', 'altro', 'due', 'contoComune'],
];

/** Il giorno `AAAA-MM-GG` che precede `oggi` di `giorni` giorni. */
function prima(oggi: string, giorni: number): string {
  const istante = new Date(`${oggi}T00:00:00Z`);
  istante.setUTCDate(istante.getUTCDate() - giorni);
  return istante.toISOString().slice(0, 10);
}

/** Spese e pareggi degli ultimi tre mesi, fino a `oggi` compreso. */
export function datiDiEsempio(
  uid: Record<Chi, string>,
  oggi: string,
): { spese: DatiSpesa[]; pareggi: DatiPareggio[] } {
  const membri = [uid.uno, uid.due] as const;

  const spese: DatiSpesa[] = voci.map(
    ([giorniFa, importoCent, descrizione, categoriaId, chi, fonte]) => ({
      data: prima(oggi, giorniFa),
      importoCent,
      descrizione,
      categoriaId,
      pagatoDa: uid[chi],
      fonte,
      quote: ripartisciAMeta(importoCent, membri, uid[chi]),
      origine: 'manuale',
    }),
  );

  // Una spesa da scansione, con tutti i campi facoltativi e una ripartizione diversa da 50/50.
  spese.push({
    data: prima(oggi, 3),
    importoCent: 12200,
    descrizione: 'Piccolo elettrodomestico',
    categoriaId: 'casa',
    pagatoDa: uid.uno,
    fonte: 'personale',
    quote: { [uid.uno]: 8540, [uid.due]: 3660 },
    origine: 'scansione',
    fornitore: 'Negozio Esempio',
    partitaIva: '12345678903',
    ivaCent: 2200,
  });

  const pareggi: DatiPareggio[] = [
    {
      daUid: uid.due,
      aUid: uid.uno,
      importoCent: 2000,
      data: prima(oggi, 30),
      nota: 'Bonifico di esempio',
    },
  ];

  return { spese, pareggi };
}
