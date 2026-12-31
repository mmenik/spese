import {
  formattaData,
  importoPerModulo,
  moduloSpesaVuoto,
  type ValoriModuloSpesa,
} from '@spese/shared';
import type { CampoEstratto, DatiEstratti } from './estrai-dati';

/** Campo del modulo -> perché l'utente lo deve guardare. */
export type AvvisiModuloSpesa = Partial<Record<keyof ValoriModuloSpesa, string>>;

const DA_CONTROLLARE = 'Controlla: la lettura è incerta';
const NON_LETTO = 'Non letto: scrivilo tu';

/**
 * Precompila il modulo con quanto letto dal documento. Ciò che manca resta vuoto, data
 * compresa; categoria e fonte le sceglie sempre l'utente.
 */
export function moduloDaScansione(
  persona: string,
  estratti: DatiEstratti,
): { valori: ValoriModuloSpesa; avvisi: AvvisiModuloSpesa } {
  const { totaleCent, data, ivaCent, partitaIva, fornitore } = estratti;
  const valori: ValoriModuloSpesa = {
    ...moduloSpesaVuoto(persona),
    importo: totaleCent ? importoPerModulo(totaleCent.valore) : '',
    data: data ? formattaData(data.valore) : '',
    descrizione: fornitore?.valore ?? '',
    fornitore: fornitore?.valore ?? '',
    partitaIva: partitaIva?.valore ?? '',
    iva: ivaCent ? importoPerModulo(ivaCent.valore) : '',
  };

  const avvisi: AvvisiModuloSpesa = {};
  const segnala = (campo: keyof ValoriModuloSpesa, letto?: CampoEstratto<unknown>) => {
    if (letto?.affidabilita === 'bassa') avvisi[campo] = DA_CONTROLLARE;
  };
  segnala('importo', totaleCent);
  segnala('data', data);
  segnala('descrizione', fornitore);
  segnala('fornitore', fornitore);
  segnala('partitaIva', partitaIva);
  segnala('iva', ivaCent);
  // Solo i campi senza i quali non si salva: gli altri possono mancare.
  if (!totaleCent) avvisi.importo = NON_LETTO;
  if (!data) avvisi.data = NON_LETTO;

  return { valori, avvisi };
}
