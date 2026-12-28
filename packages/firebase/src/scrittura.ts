import {
  collection,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';

type Raccolta = 'spese' | 'pareggi' | 'categorie';

/**
 * Esito di una scrittura. Il dato è subito nella cache locale; `conferma` si
 * risolve solo quando il server lo accetta, quindi **offline resta in sospeso**:
 * non attenderla per aggiornare l'interfaccia, ma gestiscine sempre il rifiuto.
 */
export interface Scrittura {
  id: string;
  conferma: Promise<void>;
}

export const percorso = (db: Firestore, famigliaId: string, raccolta: Raccolta) =>
  collection(db, 'famiglie', famigliaId, raccolta);

export function crea(
  db: Firestore,
  famigliaId: string,
  raccolta: Raccolta,
  dati: DocumentData,
): Scrittura {
  const riferimento = doc(percorso(db, famigliaId, raccolta));
  return { id: riferimento.id, conferma: setDoc(riferimento, dati) };
}

export function modifica(
  db: Firestore,
  famigliaId: string,
  raccolta: Raccolta,
  id: string,
  dati: DocumentData,
): Scrittura {
  return { id, conferma: updateDoc(doc(percorso(db, famigliaId, raccolta), id), dati) };
}

export function elimina(
  db: Firestore,
  famigliaId: string,
  raccolta: Raccolta,
  id: string,
): Scrittura {
  return { id, conferma: deleteDoc(doc(percorso(db, famigliaId, raccolta), id)) };
}
