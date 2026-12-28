import {
  categoriaSchema,
  famigliaSchema,
  pareggioSchema,
  spesaSchema,
  type Categoria,
  type Famiglia,
  type Pareggio,
  type Spesa,
} from '@spese/shared';
import { Timestamp, deleteField, type DocumentData } from 'firebase/firestore';

// Da Firestore: tutto ciò che si legge passa dagli schemi Zod.

const inData = (valore: unknown) => (valore instanceof Timestamp ? valore.toDate() : valore);

export const inFamiglia = (id: string, dati: DocumentData): Famiglia =>
  famigliaSchema.parse({ ...dati, id });

export const inSpesa = (id: string, dati: DocumentData): Spesa =>
  spesaSchema.parse({
    ...dati,
    id,
    creatoIl: inData(dati.creatoIl),
    modificatoIl: inData(dati.modificatoIl),
  });

export const inPareggio = (id: string, dati: DocumentData): Pareggio =>
  pareggioSchema.parse({ ...dati, id });

export const inCategoria = (id: string, dati: DocumentData): Categoria =>
  categoriaSchema.parse({ ...dati, id });

// Verso Firestore: un campo facoltativo assente non si scrive (le regole rifiutano `null`).

/** Per un documento nuovo: omette i campi senza valore. */
export function perCreazione(dati: object): DocumentData {
  return Object.fromEntries(Object.entries(dati).filter(([, valore]) => valore !== undefined));
}

/** Per una modifica: i campi facoltativi senza valore vengono rimossi dal documento. */
export function perModifica(dati: object, facoltativi: readonly string[]): DocumentData {
  const presenti = perCreazione(dati);
  const assenti = facoltativi.filter((campo) => !(campo in presenti));
  return { ...presenti, ...Object.fromEntries(assenti.map((campo) => [campo, deleteField()])) };
}
