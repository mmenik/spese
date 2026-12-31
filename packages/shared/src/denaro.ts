import { z } from 'zod';

/** Importo in centesimi interi, maggiore di zero. */
export const importoCentSchema = z.int().positive();

/** Quote di una spesa: email -> centesimi. */
export type Quote = Record<string, number>;

/**
 * Ripartizione predefinita 50/50. Se l'importo non è divisibile,
 * il centesimo di resto resta a carico di chi ha pagato.
 */
export function ripartisciAMeta(
  importoCent: number,
  membri: readonly [string, string],
  pagatoDa: string,
): Quote {
  importoCentSchema.parse(importoCent);
  const altro = altroMembro(membri, pagatoDa);
  const quotaAltro = Math.floor(importoCent / 2);
  return { [pagatoDa]: importoCent - quotaAltro, [altro]: quotaAltro };
}

/** Restituisce l'altro partner; lancia un errore se `persona` non è un membro. */
export function altroMembro(membri: readonly [string, string], persona: string): string {
  if (persona === membri[0]) return membri[1];
  if (persona === membri[1]) return membri[0];
  throw new Error('La persona indicata non fa parte della famiglia');
}

const formatoEuro = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  useGrouping: 'always',
});

/** Solo per la visualizzazione: i calcoli si fanno sempre in centesimi. */
export function formattaImporto(importoCent: number): string {
  return formatoEuro.format(importoCent / 100);
}

/**
 * Legge un importo scritto a mano, in centesimi. La virgola è il separatore
 * decimale e i punti le migliaia; un punto solo, seguito da una o due cifre,
 * vale come decimale (tastiere che non hanno la virgola).
 * Restituisce `null` se il testo non è un importo; non ammette valori negativi.
 */
export function leggiImporto(testo: string): number | null {
  const pulito = testo.replace(/[\s€]/g, '');
  const parti =
    /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(pulito) ?? /^(\d+)\.(\d{1,2})$/.exec(pulito);
  if (!parti) return null;
  const [, intero = '', decimali = ''] = parti;
  const centesimi = Number(intero.replaceAll('.', '')) * 100 + Number(decimali.padEnd(2, '0'));
  return Number.isSafeInteger(centesimi) ? centesimi : null;
}

/** Importo come lo scriverebbe l'utente, per precompilare un campo: `1250` -> `12,50`. */
export function importoPerModulo(importoCent: number): string {
  return `${Math.floor(importoCent / 100)},${String(importoCent % 100).padStart(2, '0')}`;
}
