import { z } from 'zod';

/** Giorno di calendario `AAAA-MM-GG`, senza fuso orario. Rifiuta le date impossibili. */
export const dataSchema = z.iso.date();

/** Giorno di calendario nel fuso del dispositivo (non in UTC). */
export function dataDiCalendario(istante: Date = new Date()): string {
  const anno = String(istante.getFullYear()).padStart(4, '0');
  const mese = String(istante.getMonth() + 1).padStart(2, '0');
  const giorno = String(istante.getDate()).padStart(2, '0');
  return `${anno}-${mese}-${giorno}`;
}

/** Gli ultimi 7 giorni, `oggi` compreso. Estremi `AAAA-MM-GG` inclusi. */
export function ultimaSettimana(oggi: string): { dal: string; al: string } {
  const inizio = new Date(`${dataSchema.parse(oggi)}T00:00:00Z`);
  inizio.setUTCDate(inizio.getUTCDate() - 6);
  return { dal: inizio.toISOString().slice(0, 10), al: oggi };
}

// La stringa viene letta e mostrata in UTC, così il giorno non cambia con il fuso.
const formatoData = new Intl.DateTimeFormat('it-IT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

/** `2026-12-28` -> `28/12/2026`. */
export function formattaData(data: string): string {
  return formatoData.format(new Date(`${dataSchema.parse(data)}T00:00:00Z`));
}

/** `28/12/2026` (anche `28/1/2026`) -> `2026-12-28`; `null` se non è una data possibile. */
export function leggiData(testo: string): string | null {
  const trovata = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(testo.trim());
  if (!trovata) return null;
  const [, giorno = '', mese = '', anno = ''] = trovata;
  const data = `${anno}-${mese.padStart(2, '0')}-${giorno.padStart(2, '0')}`;
  return dataSchema.safeParse(data).success ? data : null;
}

/** Inserisce le barre mentre si scrive: la tastiera numerica di Android non le ha. */
export function mascheraData(testo: string): string {
  const cifre = testo.replace(/\D/g, '').slice(0, 8);
  return [cifre.slice(0, 2), cifre.slice(2, 4), cifre.slice(4)].filter(Boolean).join('/');
}
