import { osservaFamiglie } from '@spese/firebase';
import type { Famiglia } from '@spese/shared';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

export interface StatoFamiglie {
  /** `undefined` durante il caricamento. Di norma una sola; vuoto se non ce n'è nessuna. */
  famiglie: Famiglia[] | undefined;
  errore: Error | null;
}

/** Il componente che lo usa va rimontato (`key={uid}`) se cambia l'utente. */
export function useFamiglie(email: string): StatoFamiglie {
  const [stato, setStato] = useState<StatoFamiglie>({ famiglie: undefined, errore: null });
  useEffect(
    () =>
      osservaFamiglie(db, email, {
        onDati: (famiglie) => setStato({ famiglie, errore: null }),
        onErrore: (errore) => setStato({ famiglie: undefined, errore }),
      }),
    [email],
  );
  return stato;
}
