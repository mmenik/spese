import { datiFamigliaSchema, type DatiFamiglia, type Famiglia } from '@spese/shared';
import {
  collection,
  doc,
  getDocsFromServer,
  limit,
  query,
  runTransaction,
  where,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import { inFamiglia } from './converter';
import { osserva, type Osservatore } from './osserva';
import { percorso } from './scrittura';

/**
 * Ascolta le famiglie di cui fa parte una persona. Di norma è una sola, ma le regole non
 * possono garantirlo: chiunque può indicare un'email altrui creando la propria famiglia.
 * Se sono più di una **non sceglierne una a caso**, va deciso dall'utente.
 * Offline e senza dati in cache non chiama `onDati`: non si può ancora sapere.
 */
export function osservaFamiglie(
  db: Firestore,
  email: string,
  { onDati, onErrore }: Osservatore<Famiglia[]>,
): Unsubscribe {
  // Il filtro su `membri` è richiesto dalle regole di sicurezza.
  const richiesta = query(
    collection(db, 'famiglie'),
    where('membri', 'array-contains', email),
    limit(10),
  );
  return osserva(richiesta, inFamiglia, {
    onDati: ({ elementi, dallaCache }) => {
      if (elementi.length === 0 && dallaCache) return;
      onDati(elementi.map(({ id, nome, membri, nomi }) => ({ id, nome, membri, nomi })));
    },
    onErrore,
  });
}

// Le scritture su una famiglia sono transazioni: richiedono la rete e compaiono negli
// ascolti solo dopo la conferma del server. Altrimenti si aprirebbero le categorie di una
// famiglia che il server non conosce ancora, e le regole negherebbero l'accesso.

/** Restituisce l'id della nuova famiglia. */
export async function creaFamiglia(db: Firestore, dati: DatiFamiglia): Promise<string> {
  const validi = datiFamigliaSchema.parse(dati);
  const riferimento = doc(collection(db, 'famiglie'));
  await runTransaction(db, async (transazione) => {
    transazione.set(riferimento, validi);
  });
  return riferimento.id;
}

/** I membri si possono cambiare solo finché non ci sono spese o pareggi, che li citano. */
export async function modificaFamiglia(
  db: Firestore,
  attuale: Famiglia,
  dati: DatiFamiglia,
): Promise<void> {
  const validi = datiFamigliaSchema.parse(dati);
  const stessiMembri = validi.membri.every((email) => attuale.membri.includes(email));
  if (!stessiMembri) await richiediSenzaMovimenti(db, attuale.id);
  // A parità di membri non si riscrivono, per non annullare un cambio fatto dal partner.
  const { membri, ...senzaMembri } = validi;
  const modifiche = stessiMembri ? senzaMembri : { ...senzaMembri, membri };
  await runTransaction(db, async (transazione) => {
    transazione.update(doc(db, 'famiglie', attuale.id), modifiche);
  });
}

/** Elimina la famiglia con le sue categorie, solo se non ci sono spese o pareggi. */
export async function eliminaFamiglia(db: Firestore, famigliaId: string): Promise<void> {
  await richiediSenzaMovimenti(db, famigliaId);
  const categorie = await getDocsFromServer(percorso(db, famigliaId, 'categorie'));
  await runTransaction(db, async (transazione) => {
    for (const categoria of categorie.docs) transazione.delete(categoria.ref);
    transazione.delete(doc(db, 'famiglie', famigliaId));
  });
}

export class FamigliaConMovimentiError extends Error {
  constructor() {
    super('La famiglia ha già spese o pareggi: non si può eliminare né cambiarne i membri.');
    this.name = 'FamigliaConMovimentiError';
  }
}

async function richiediSenzaMovimenti(db: Firestore, famigliaId: string): Promise<void> {
  const trovati = await Promise.all(
    (['spese', 'pareggi'] as const).map((raccolta) =>
      getDocsFromServer(query(percorso(db, famigliaId, raccolta), limit(1))),
    ),
  );
  if (trovati.some((risultato) => !risultato.empty)) throw new FamigliaConMovimentiError();
}

/** Messaggio da mostrare quando una modifica alla famiglia non riesce. */
export function messaggioErroreFamiglia(errore: unknown): string {
  if (errore instanceof FamigliaConMovimentiError) return errore.message;
  const codice =
    typeof errore === 'object' && errore !== null && 'code' in errore ? errore.code : undefined;
  if (codice === 'unavailable') return 'Rete non disponibile: riprova quando sei in linea.';
  if (codice === 'permission-denied') return 'Non hai i permessi per questa operazione.';
  return errore instanceof Error ? errore.message : String(errore);
}
