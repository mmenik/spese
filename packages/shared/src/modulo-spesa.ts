import { dataDiCalendario, formattaData, leggiData } from './date';
import { altroMembro, leggiImporto, ripartisciAMeta } from './denaro';
import { partitaIvaValida } from './partita-iva';
import { datiSpesaSchema, type DatiSpesa, type Fonte, type Origine } from './schemi';

/** Ciò che l'utente vede e modifica nel modulo di una spesa. */
export interface ValoriModuloSpesa {
  /** Come la scrive l'utente: `GG/MM/AAAA`. */
  data: string;
  importo: string;
  descrizione: string;
  categoriaId: string;
  /** Vuota finché l'utente non sceglie: cambia il saldo, quindi non si presume. */
  fonte: Fonte | '';
  pagatoDa: string;
  /** Quota di chi non ha pagato. Vuota: metà dell'importo. */
  quotaAltro: string;
  /** Facoltativi: li mostra solo la convalida di una scansione. */
  fornitore: string;
  partitaIva: string;
  iva: string;
}

export type ErroriModuloSpesa = Partial<Record<keyof ValoriModuloSpesa, string>>;

export type EsitoModuloSpesa =
  { valido: true; dati: DatiSpesa } | { valido: false; errori: ErroriModuloSpesa };

export function moduloSpesaVuoto(persona: string, oggi = dataDiCalendario()): ValoriModuloSpesa {
  return {
    data: formattaData(oggi),
    importo: '',
    descrizione: '',
    categoriaId: '',
    fonte: '',
    pagatoDa: persona,
    quotaAltro: '',
    fornitore: '',
    partitaIva: '',
    iva: '',
  };
}

export function componiSpesa(
  valori: ValoriModuloSpesa,
  membri: readonly [string, string],
  origine: Origine,
): EsitoModuloSpesa {
  const errori: ErroriModuloSpesa = {};
  const { categoriaId, fonte, pagatoDa } = valori;
  const descrizione = valori.descrizione.trim();
  const importoCent = leggiImporto(valori.importo);
  const data = leggiData(valori.data);

  if (!importoCent) errori.importo = 'Scrivi un importo maggiore di zero, ad esempio 12,50';
  if (!data) errori.data = 'Scrivi la data come giorno/mese/anno, ad esempio 28/12/2026';
  if (!descrizione) errori.descrizione = 'Scrivi una descrizione';
  if (!categoriaId) errori.categoriaId = 'Scegli una categoria';
  if (!fonte) errori.fonte = 'Scegli con che cosa è stata pagata';

  // Con il conto comune la spesa è già ripartita: la quota scritta a mano non vale.
  const testoQuota = fonte === 'personale' ? valori.quotaAltro.trim() : '';
  const quotaAltro = testoQuota ? leggiImporto(testoQuota) : null;
  if (testoQuota && (quotaAltro === null || (importoCent && quotaAltro > importoCent))) {
    errori.quotaAltro = "La quota deve essere compresa tra zero e l'importo";
  }

  const fornitore = valori.fornitore.trim();
  const partitaIva = valori.partitaIva.replaceAll(' ', '');
  if (partitaIva && !partitaIvaValida(partitaIva)) {
    errori.partitaIva = 'La partita IVA non è valida: correggila o lasciala vuota';
  }
  const testoIva = valori.iva.trim();
  const ivaCent = testoIva ? leggiImporto(testoIva) : null;
  if (testoIva && (ivaCent === null || (importoCent && ivaCent >= importoCent))) {
    errori.iva = "L'IVA deve essere minore dell'importo";
  }

  if (!importoCent || !fonte || Object.keys(errori).length > 0) return { valido: false, errori };

  const quote =
    quotaAltro === null
      ? ripartisciAMeta(importoCent, membri, pagatoDa)
      : { [pagatoDa]: importoCent - quotaAltro, [altroMembro(membri, pagatoDa)]: quotaAltro };

  const dati = datiSpesaSchema.parse({
    data,
    importoCent,
    descrizione,
    categoriaId,
    pagatoDa,
    fonte,
    quote,
    origine,
    ...(fornitore && { fornitore }),
    ...(partitaIva && { partitaIva }),
    ...(ivaCent !== null && { ivaCent }),
  });
  return { valido: true, dati };
}
