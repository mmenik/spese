import { altroMembro } from './denaro';
import type { Pareggio, Spesa } from './schemi';

/** Chi deve quanto a chi. `null` quando i conti sono in pari. */
export type Saldo = { creditore: string; debitore: string; importoCent: number } | null;

type SpesaPerSaldo = Pick<Spesa, 'fonte' | 'pagatoDa' | 'quote'>;
type PareggioPerSaldo = Pick<Pareggio, 'daUid' | 'aUid' | 'importoCent'>;

/**
 * Calcola il saldo tra i due partner.
 * - Le spese dal conto comune non contano.
 * - Per una spesa personale, l'altro partner deve la propria quota a chi ha pagato.
 * - Un pareggio riduce il debito di chi lo versa.
 */
export function calcolaSaldo(
  membri: readonly [string, string],
  spese: Iterable<SpesaPerSaldo>,
  pareggi: Iterable<PareggioPerSaldo>,
): Saldo {
  const [primo, secondo] = membri;
  // Positivo: il primo membro è in credito. Negativo: è in debito.
  let creditoPrimo = 0;

  for (const spesa of spese) {
    if (spesa.fonte === 'contoComune') continue;
    const quotaAltro = spesa.quote[altroMembro(membri, spesa.pagatoDa)];
    if (quotaAltro === undefined) {
      throw new Error("Nella spesa manca la quota dell'altro partner");
    }
    creditoPrimo += spesa.pagatoDa === primo ? quotaAltro : -quotaAltro;
  }

  for (const pareggio of pareggi) {
    if (altroMembro(membri, pareggio.daUid) !== pareggio.aUid) {
      throw new Error('Il pareggio non è tra i due partner');
    }
    creditoPrimo += pareggio.daUid === primo ? pareggio.importoCent : -pareggio.importoCent;
  }

  if (creditoPrimo === 0) return null;
  return creditoPrimo > 0
    ? { creditore: primo, debitore: secondo, importoCent: creditoPrimo }
    : { creditore: secondo, debitore: primo, importoCent: -creditoPrimo };
}
