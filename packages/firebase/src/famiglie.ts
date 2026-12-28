import type { Famiglia } from '@spese/shared';
import {
  collection,
  limit,
  query,
  where,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import { inFamiglia } from './converter';
import { osserva, type Osservatore } from './osserva';

/**
 * Ascolta la famiglia dell'utente; `null` se non fa parte di nessuna.
 * Offline e senza dati in cache non chiama `onDati`: non si può ancora sapere.
 */
export function osservaFamiglia(
  db: Firestore,
  uid: string,
  { onDati, onErrore }: Osservatore<Famiglia | null>,
): Unsubscribe {
  // Il filtro su `membri` è richiesto dalle regole di sicurezza.
  const richiesta = query(
    collection(db, 'famiglie'),
    where('membri', 'array-contains', uid),
    limit(1),
  );
  return osserva(richiesta, inFamiglia, {
    onDati: ({ elementi: [trovata], dallaCache }) => {
      if (trovata) {
        const { id, nome, membri } = trovata;
        onDati({ id, nome, membri });
      } else if (!dallaCache) {
        onDati(null);
      }
    },
    onErrore,
  });
}
