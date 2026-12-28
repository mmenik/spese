import { osservaCategorie } from '@spese/firebase';
import type { Categoria } from '@spese/shared';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

export interface StatoCategorie {
  /** `undefined` durante il caricamento. */
  categorie: Categoria[] | undefined;
  errore: Error | null;
}

/** Il componente che lo usa va rimontato (`key={famigliaId}`) se cambia la famiglia. */
export function useCategorie(famigliaId: string): StatoCategorie {
  const [stato, setStato] = useState<StatoCategorie>({ categorie: undefined, errore: null });
  useEffect(
    () =>
      osservaCategorie(db, famigliaId, {
        onDati: ({ elementi }) => setStato({ categorie: elementi, errore: null }),
        onErrore: (errore) => setStato({ categorie: undefined, errore }),
      }),
    [famigliaId],
  );
  return stato;
}
