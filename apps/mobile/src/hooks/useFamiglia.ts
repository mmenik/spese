import { osservaFamiglia } from '@spese/firebase';
import type { Famiglia } from '@spese/shared';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

export interface StatoFamiglia {
  /** `undefined` durante il caricamento, `null` se l'utente non ha una famiglia. */
  famiglia: Famiglia | null | undefined;
  errore: Error | null;
}

/** Il componente che lo usa va rimontato (`key={uid}`) se cambia l'utente. */
export function useFamiglia(uid: string): StatoFamiglia {
  const [stato, setStato] = useState<StatoFamiglia>({ famiglia: undefined, errore: null });
  useEffect(
    () =>
      osservaFamiglia(db, uid, {
        onDati: (famiglia) => setStato({ famiglia, errore: null }),
        onErrore: (errore) => setStato({ famiglia: undefined, errore }),
      }),
    [uid],
  );
  return stato;
}
