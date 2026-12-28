import {
  CATEGORIE_INIZIALI,
  datiCategoriaSchema,
  type Categoria,
  type DatiCategoria,
} from '@spese/shared';
import {
  doc,
  orderBy,
  query,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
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

/**
 * Scrive le categorie di partenza, con id fissi. Sovrascrive quelle con lo stesso id:
 * usarla solo se il server conferma che la famiglia non ne ha.
 */
export function creaCategorieIniziali(db: Firestore, famigliaId: string): Promise<void> {
  const gruppo = writeBatch(db);
  for (const { id, ...dati } of CATEGORIE_INIZIALI) {
    gruppo.set(doc(percorso(db, famigliaId, 'categorie'), id), dati);
  }
  return gruppo.commit();
}

/** Aggiorna insieme l'ordine di più categorie (vedi `spostaCategoria`). */
export function salvaOrdineCategorie(
  db: Firestore,
  famigliaId: string,
  modifiche: readonly Pick<Categoria, 'id' | 'ordine'>[],
): Promise<void> {
  const gruppo = writeBatch(db);
  for (const { id, ordine } of modifiche) {
    gruppo.update(doc(percorso(db, famigliaId, 'categorie'), id), { ordine });
  }
  return gruppo.commit();
}
