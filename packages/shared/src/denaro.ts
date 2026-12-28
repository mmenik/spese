import { z } from 'zod';

/** Importo in centesimi interi, maggiore di zero. */
export const importoCentSchema = z.int().positive();

/** Quote di una spesa: uid -> centesimi. */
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

/** Restituisce l'altro partner; lancia un errore se `uid` non è un membro. */
export function altroMembro(membri: readonly [string, string], uid: string): string {
  if (uid === membri[0]) return membri[1];
  if (uid === membri[1]) return membri[0];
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
