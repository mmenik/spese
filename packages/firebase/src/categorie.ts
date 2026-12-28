import { datiCategoriaSchema, type Categoria, type DatiCategoria } from '@spese/shared';
import { orderBy, query, type Firestore, type Unsubscribe } from 'firebase/firestore';
import { inCategoria } from './converter';
import { osserva, type Istantanea, type Osservatore } from './osserva';
import { crea, modifica, percorso, type Scrittura } from './scrittura';

/** Ascolta tutte le categorie, anche disattivate: servono per le spese già registrate. */
export function osservaCategorie(
  db: Firestore,
  famigliaId: string,
  osservatore: Osservatore<Istantanea<Categoria>>,
): Unsubscribe {
  const richiesta = query(percorso(db, famigliaId, 'categorie'), orderBy('ordine'));
  return osserva(richiesta, inCategoria, osservatore);
}

/** Lancia un errore se i dati non sono validi. */
export const creaCategoria = (db: Firestore, famigliaId: string, dati: DatiCategoria): Scrittura =>
  crea(db, famigliaId, 'categorie', datiCategoriaSchema.parse(dati));

/** Una categoria non si elimina: si disattiva con `attiva: false`. */
export const modificaCategoria = (
  db: Firestore,
  famigliaId: string,
  categoriaId: string,
  dati: DatiCategoria,
): Scrittura => modifica(db, famigliaId, 'categorie', categoriaId, datiCategoriaSchema.parse(dati));
