import { z } from 'zod';

/** Verifica formato (11 cifre) e cifra di controllo di una partita IVA italiana. */
export function partitaIvaValida(valore: string): boolean {
  if (!/^\d{11}$/.test(valore) || valore === '00000000000') return false;
  let somma = 0;
  for (let i = 0; i < 11; i++) {
    const cifra = Number(valore[i]);
    const doppio = cifra * 2;
    somma += i % 2 === 0 ? cifra : doppio > 9 ? doppio - 9 : doppio;
  }
  return somma % 10 === 0;
}

export const partitaIvaSchema = z
  .string()
  .refine(partitaIvaValida, { error: 'Partita IVA non valida' });
