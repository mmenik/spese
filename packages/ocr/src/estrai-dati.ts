import { dataDiCalendario, dataSchema, leggiImporto, partitaIvaValida } from '@spese/shared';

/** `bassa`: valore da far controllare con attenzione all'utente. */
export type Affidabilita = 'alta' | 'bassa';

export interface CampoEstratto<T> {
  valore: T;
  affidabilita: Affidabilita;
}

/** Ogni campo manca se il testo non lo contiene in modo riconoscibile: non si inventa nulla. */
export interface DatiEstratti {
  totaleCent?: CampoEstratto<number>;
  /** Giorno di calendario `AAAA-MM-GG`. */
  data?: CampoEstratto<string>;
  ivaCent?: CampoEstratto<number>;
  partitaIva?: CampoEstratto<string>;
  fornitore?: CampoEstratto<string>;
}

/** Legge i dati di uno scontrino, ricevuta o fattura dal testo riconosciuto dall'OCR. */
export function estraiDati(testo: string, oggi = dataDiCalendario()): DatiEstratti {
  const originali = testo
    .split(/\r?\n/)
    .map((riga) => riga.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const righe = originali.map((riga) => riga.toUpperCase());

  const totaleCent = cercaTotale(righe);
  const data = cercaData(righe, oggi);
  const ivaCent = cercaIva(righe, totaleCent);
  const partitaIva = cercaPartitaIva(righe);
  const fornitore = cercaFornitore(originali);
  return {
    ...(totaleCent && { totaleCent }),
    ...(data && { data }),
    ...(ivaCent && { ivaCent }),
    ...(partitaIva && { partitaIva }),
    ...(fornitore && { fornitore }),
  };
}

const campo = <T>(valore: T, certo: boolean): CampoEstratto<T> => ({
  valore,
  affidabilita: certo ? 'alta' : 'bassa',
});

const tuttiUguali = (valori: readonly unknown[]) => new Set(valori).size === 1;

// Importi

interface Importo {
  cent: number;
  certo: boolean;
}

// Due decimali obbligatori, con virgola o punto ed eventuali spazi spuri intorno.
// Esclude percentuali, importi negativi e pezzi di date o di numeri più lunghi.
const IMPORTO =
  /(?<![\d.,]|- ?)(\d{1,3}(?:\.\d{3})+|\d+) ?[.,] ?(\d{2})(?!\d| ?%| ?-(?!\d)|[.,/]\d)/g;

function leggiImporti(riga: string): Importo[] {
  return [...riga.matchAll(IMPORTO)].flatMap((trovato) => {
    const cent = leggiImporto(`${trovato[1]},${trovato[2]}`);
    if (cent === null) return [];
    // «1 2,50» può essere 12,50 con uno spazio di troppo: non si può sapere.
    return [{ cent, certo: !/\d $/.test(riga.slice(0, trovato.index)) }];
  });
}

/** L'ultimo importo della riga: nelle tabelle il totale è nell'ultima colonna. */
function importoDellaRiga(riga: string): Importo | undefined {
  const importi = leggiImporti(riga);
  const ultimo = importi.at(-1);
  return ultimo && { cent: ultimo.cent, certo: ultimo.certo && importi.length === 1 };
}

/** Importo sulla riga dell'etichetta o, se l'OCR le ha separate, da solo su quella dopo. */
function importoVicino(righe: readonly string[], indice: number): Importo | undefined {
  const stessaRiga = importoDellaRiga(righe[indice] ?? '');
  if (stessaRiga) return stessaRiga;
  // Se sulla riga ci sono altre cifre, l'importo c'era ma è illeggibile: non si cerca altrove.
  if (/\d/.test(righe[indice] ?? '')) return undefined;
  const successiva = righe[indice + 1] ?? '';
  if (!/^(?:€|EURO?)? ?[\d., ]+(?:€|EURO?)?$/.test(successiva)) return undefined;
  const importo = importoDellaRiga(successiva);
  return importo && { ...importo, certo: false };
}

// Totale

// L'OCR confonde O con 0, L con I o 1, T con F, e a volte spezza la parola.
const TOTALE = '[TF] ?[O0] ?T ?A ?[LI1] ?E';
const IVA_INCLUSA = /\bI\.?V\.?A\.? ?(?:INCL|COMPR)/;
const NON_TOTALE =
  /\bSUB|\bRESTO\b|\bCONTANT[EI]\b|\bSCONT|\bIMPONIBILE\b|\bPUNTI\b|\bARTICOLI\b|\bPEZZI\b|\bRISPARMI/;

/** In ordine di preferenza. */
const ETICHETTE_TOTALE = [
  new RegExp(
    `\\b${TOTALE} (?:COMPLESSIVO|DOCUMENTO|FATTURA|DA PAGARE|A PAGARE)|\\bNETTO A PAGARE\\b`,
  ),
  new RegExp(`\\b${TOTALE}\\b`),
  /\bIMPORTO PAGATO\b/,
];

function cercaTotale(righe: readonly string[]): CampoEstratto<number> | undefined {
  const gruppi: Importo[][] = ETICHETTE_TOTALE.map(() => []);
  righe.forEach((riga, indice) => {
    if (NON_TOTALE.test(riga) || (/\bI\.?V\.?A\b/.test(riga) && !IVA_INCLUSA.test(riga))) return;
    const gruppo = gruppi[ETICHETTE_TOTALE.findIndex((etichetta) => etichetta.test(riga))];
    const importo = gruppo && importoVicino(righe, indice);
    if (importo && importo.cent > 0) gruppo.push(importo);
  });

  const scelto = gruppi.find((gruppo) => gruppo.length > 0)?.at(-1);
  if (!scelto) return undefined;
  const concordi = tuttiUguali(gruppi.flat().map(({ cent }) => cent));
  return campo(scelto.cent, scelto.certo && concordi);
}

// IVA

const ETICHETTA_IVA = new RegExp(`\\b(?:DI CU[IL]|${TOTALE}|TOT\\.?|IMPORTO) I\\.?V\\.?A\\b`);

function cercaIva(
  righe: readonly string[],
  totale: CampoEstratto<number> | undefined,
): CampoEstratto<number> | undefined {
  const importi = righe.flatMap((riga, indice) => {
    if (!ETICHETTA_IVA.test(riga) || IVA_INCLUSA.test(riga)) return [];
    const importo = importoVicino(righe, indice);
    return importo && (!totale || importo.cent < totale.valore) ? [importo] : [];
  });
  const scelto = importi.at(-1);
  if (!scelto) return undefined;
  // L'aliquota massima è il 22%: oltre (salvo arrotondamenti) uno dei due importi è letto male.
  const plausibile =
    totale?.affidabilita === 'alta' && scelto.cent <= Math.ceil((totale.valore * 22) / 122) + 1;
  return campo(
    scelto.cent,
    scelto.certo && plausibile && tuttiUguali(importi.map(({ cent }) => cent)),
  );
}

// Data

const DATA = /(?<![\d/.-])(\d{1,2}) ?([/.-]) ?(\d{1,2}) ?\2 ?(\d{4}|\d{2})(?!\d|[/.-]\d)/g;
const NON_DATA_DOCUMENTO = /\bSCAD|\bNASCITA\b|\bNAT[OA]\b|\bVALID|\bTEL\b|\bFAX\b/;
/** Accanto alla data di emissione ci sono di solito l'ora o la parola «data». */
const DATA_DOCUMENTO = /\bDATA\b|\b\d{1,2}:\d{2}\b/;

function cercaData(righe: readonly string[], oggi: string): CampoEstratto<string> | undefined {
  const trovate = righe.flatMap((riga) => {
    if (NON_DATA_DOCUMENTO.test(riga)) return [];
    return [...riga.matchAll(DATA)].flatMap(([, giorno = '', , mese = '', anno = '']) => {
      const valore = [
        anno.length === 2 ? `20${anno}` : anno,
        mese.padStart(2, '0'),
        giorno.padStart(2, '0'),
      ].join('-');
      // Il confronto tra stringhe `AAAA-MM-GG` segue l'ordine del calendario.
      const possibile = dataSchema.safeParse(valore).success && valore <= oggi;
      return possibile ? [{ valore, indicata: DATA_DOCUMENTO.test(riga) }] : [];
    });
  });
  const indicate = trovate.filter(({ indicata }) => indicata);
  const candidate = (indicate.length > 0 ? indicate : trovate).map(({ valore }) => valore);
  const [prima] = candidate;
  if (!prima) return undefined;
  // Un documento di oltre un anno fa è più probabilmente un anno letto male.
  const recente = prima >= `${Number(oggi.slice(0, 4)) - 1}${oggi.slice(4)}`;
  return campo(prima, recente && tuttiUguali(candidate));
}

// Partita IVA

const PARTITA_IVA_INDICATA =
  /\b(?:PARTITA I\.?V\.?A|P\.? ?I\.?V\.?A|P\.I)\b[^\d]{0,8}((?:\d ?){10}\d)(?! ?\d)/g;
const UNDICI_CIFRE = /(?<!\d)\d{11}(?!\d)/g;

function cercaPartitaIva(righe: readonly string[]): CampoEstratto<string> | undefined {
  const indicate = righe
    .flatMap((riga) => [...riga.matchAll(PARTITA_IVA_INDICATA)])
    .map(([, cifre = '']) => cifre.replaceAll(' ', ''))
    .filter(partitaIvaValida);
  // In una fattura c'è anche quella del cliente, di solito dopo quella del fornitore.
  if (indicate[0]) return campo(indicate[0], tuttiUguali(indicate));

  // Senza etichetta un altro codice può superare per caso il controllo.
  const altra = righe
    .flatMap((riga) => riga.match(UNDICI_CIFRE) ?? [])
    .find((cifre) => partitaIvaValida(cifre));
  return altra ? campo(altra, false) : undefined;
}

// Fornitore

const NON_FORNITORE =
  /\bDOCUMENTO\b|\bCOMMERCIALE\b|\bSCONTRINO\b|\bRICEVUTA\b|\bFATTURA\b|\bVENDITA\b|\bPRESTAZIONE\b|\bI\.?V\.?A\b|\bP\.I\b|\bC\.?F\b|\bTEL\b|\bEURO?\b|\bDATA\b|\bDESCRIZIONE\b|\bBENVENUT|^(?:VIA|VIALE|PIAZZA|CORSO|LARGO|STRADA)\b|WWW\.|@/;

/** L'intestazione è nelle prime righe; nulla la identifica con certezza. */
function cercaFornitore(righe: readonly string[]): CampoEstratto<string> | undefined {
  const riga = righe.slice(0, 5).find((candidata) => {
    const lettere = candidata.match(/\p{L}/gu)?.length ?? 0;
    const caratteri = candidata.replaceAll(' ', '').length;
    return (
      lettere >= 3 && lettere / caratteri >= 0.7 && !NON_FORNITORE.test(candidata.toUpperCase())
    );
  });
  return riga ? campo(riga, false) : undefined;
}
