import { datiSpesaSchema, type DatiSpesa, type Spesa } from '@spese/shared';
import {
  orderBy,
  query,
  serverTimestamp,
  where,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import { inSpesa, perCreazione, perModifica } from './converter';
import { osserva, type Istantanea, type Osservatore } from './osserva';
import { crea, elimina, modifica, percorso, type Scrittura } from './scrittura';

/** Giorni `AAAA-MM-GG`, estremi compresi. */
export interface Periodo {
  dal: string;
  al: string;
}

/** Ascolta le spese di un periodo, dalla più recente. */
export function osservaSpese(
  db: Firestore,
  famigliaId: string,
  { dal, al }: Periodo,
  { onDati, onErrore }: Osservatore<Istantanea<Spesa>>,
): Unsubscribe {
  const richiesta = query(
    percorso(db, famigliaId, 'spese'),
    where('data', '>=', dal),
    where('data', '<=', al),
    orderBy('data', 'desc'),
  );
  return osserva(richiesta, inSpesa, {
    onDati: ({ elementi, dallaCache }) => {
      // A parità di giorno l'ordine si decide qui, senza un indice composto.
      elementi.sort(
        (a, b) => b.data.localeCompare(a.data) || b.creatoIl.getTime() - a.creatoIl.getTime(),
      );
      onDati({ elementi, dallaCache });
    },
    onErrore,
  });
}

/**
 * Ascolta tutte le spese da fonte personale, le sole che contano per `calcolaSaldo`.
 * Non è limitata a un periodo: usarla solo dove si mostra il saldo.
 */
export function osservaSpesePersonali(
  db: Firestore,
  famigliaId: string,
  osservatore: Osservatore<Istantanea<Spesa>>,
): Unsubscribe {
  const richiesta = query(percorso(db, famigliaId, 'spese'), where('fonte', '==', 'personale'));
  return osserva(richiesta, inSpesa, osservatore);
}

/** Lancia un errore se i dati non sono validi. */
export function creaSpesa(
  db: Firestore,
  famigliaId: string,
  uid: string,
  dati: DatiSpesa,
): Scrittura {
  return crea(db, famigliaId, 'spese', {
    ...perCreazione(datiSpesaSchema.parse(dati)),
    creatoDa: uid,
    creatoIl: serverTimestamp(),
    modificatoIl: serverTimestamp(),
  });
}

/** Sostituisce tutti i dati della spesa; autore e data di creazione non cambiano. */
export function modificaSpesa(
  db: Firestore,
  famigliaId: string,
  spesaId: string,
  dati: DatiSpesa,
): Scrittura {
  return modifica(db, famigliaId, 'spese', spesaId, {
    ...perModifica(datiSpesaSchema.parse(dati), ['fornitore', 'partitaIva', 'ivaCent']),
    modificatoIl: serverTimestamp(),
  });
}

export const eliminaSpesa = (db: Firestore, famigliaId: string, spesaId: string): Scrittura =>
  elimina(db, famigliaId, 'spese', spesaId);
