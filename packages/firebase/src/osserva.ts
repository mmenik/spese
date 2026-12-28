import {
  onSnapshot,
  type DocumentData,
  type FirestoreError,
  type ListenSource,
  type Query,
  type Unsubscribe,
} from 'firebase/firestore';

/** `daSincronizzare` è vero finché il server non ha confermato la scrittura. */
export type ConStato<T> = T & { daSincronizzare: boolean };

export interface Istantanea<T> {
  elementi: ConStato<T>[];
  /** Vero se i dati arrivano dalla cache locale e potrebbero non essere aggiornati. */
  dallaCache: boolean;
}

export interface Osservatore<T> {
  onDati: (dati: T) => void;
  /** Accesso negato, oppure un documento che non rispetta lo schema. */
  onErrore: (errore: FirestoreError | Error) => void;
}

/**
 * Ascolta una query. Se un documento non è valido segnala un errore invece di
 * scartarlo: un elenco incompleto darebbe un saldo sbagliato senza avvisare.
 */
export function osserva<T extends object>(
  richiesta: Query,
  converti: (id: string, dati: DocumentData) => T,
  { onDati, onErrore }: Osservatore<Istantanea<T>>,
  source: ListenSource = 'default',
): Unsubscribe {
  return onSnapshot(
    richiesta,
    { includeMetadataChanges: true, source },
    (risultato) => {
      let elementi: ConStato<T>[];
      try {
        elementi = risultato.docs.map((documento) => ({
          // Offline l'ora del server non c'è ancora: si usa la stima locale.
          ...converti(documento.id, documento.data({ serverTimestamps: 'estimate' })),
          daSincronizzare: documento.metadata.hasPendingWrites,
        }));
      } catch (errore) {
        onErrore(errore instanceof Error ? errore : new Error(String(errore)));
        return;
      }
      onDati({ elementi, dallaCache: risultato.metadata.fromCache });
    },
    onErrore,
  );
}
