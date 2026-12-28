import { datiPareggioSchema, type DatiPareggio, type Pareggio } from '@spese/shared';
import { orderBy, query, type Firestore, type Unsubscribe } from 'firebase/firestore';
import { inPareggio, perCreazione, perModifica } from './converter';
import { osserva, type Istantanea, type Osservatore } from './osserva';
import { crea, elimina, modifica, percorso, type Scrittura } from './scrittura';

/** Ascolta tutti i pareggi, dal più recente: servono tutti per il saldo. */
export function osservaPareggi(
  db: Firestore,
  famigliaId: string,
  osservatore: Osservatore<Istantanea<Pareggio>>,
): Unsubscribe {
  const richiesta = query(percorso(db, famigliaId, 'pareggi'), orderBy('data', 'desc'));
  return osserva(richiesta, inPareggio, osservatore);
}

/** Lancia un errore se i dati non sono validi. */
export const creaPareggio = (db: Firestore, famigliaId: string, dati: DatiPareggio): Scrittura =>
  crea(db, famigliaId, 'pareggi', perCreazione(datiPareggioSchema.parse(dati)));

export const modificaPareggio = (
  db: Firestore,
  famigliaId: string,
  pareggioId: string,
  dati: DatiPareggio,
): Scrittura =>
  modifica(
    db,
    famigliaId,
    'pareggi',
    pareggioId,
    perModifica(datiPareggioSchema.parse(dati), ['nota']),
  );

export const eliminaPareggio = (db: Firestore, famigliaId: string, pareggioId: string): Scrittura =>
  elimina(db, famigliaId, 'pareggi', pareggioId);
