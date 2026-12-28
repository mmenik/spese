import { osservaCategorie, type ConStato, type Istantanea } from '@spese/firebase';
import type { Categoria } from '@spese/shared';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

export interface StatoCategorie {
  /** `undefined` durante il caricamento. */
  categorie: ConStato<Categoria>[] | undefined;
  /** Vero se l'elenco viene dalla cache e potrebbe non essere aggiornato. */
  dallaCache: boolean;
  errore: Error | null;
}

const INIZIALE: StatoCategorie = { categorie: undefined, dallaCache: true, errore: null };

export function useCategorie(famigliaId: string): StatoCategorie {
  const [stato, setStato] = useState(INIZIALE);
  useEffect(
    () =>
      osservaCategorie(db, famigliaId, {
        onDati: ({ elementi, dallaCache }: Istantanea<Categoria>) =>
          setStato({ categorie: elementi, dallaCache, errore: null }),
        onErrore: (errore) => setStato({ ...INIZIALE, errore }),
      }),
    [famigliaId],
  );
  return stato;
}
