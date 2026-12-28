import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { creaPareggio, creaSpesa } from '@spese/firebase';
import { CATEGORIE_INIZIALI, dataDiCalendario } from '@spese/shared';
import { doc, setDoc, type Firestore } from 'firebase/firestore';
import { datiDiEsempio, NOME_FAMIGLIA, PERSONE } from './dati-esempio';

// Carica i dati di esempio negli emulatori: `npm run seed`, con `npm run emulators` avviato.
// Progetto e indirizzi sono fissi: lo script non può raggiungere un progetto reale.
const PROGETTO = 'demo-spese';
const AUTH = 'http://127.0.0.1:9099';
const FIRESTORE = { host: '127.0.0.1', port: 8080 };

async function chiamaAuth(percorso: string, richiesta: RequestInit): Promise<unknown> {
  const risposta = await fetch(`${AUTH}/${percorso}`, richiesta).catch((causa: unknown) => {
    throw new Error('Emulatore Auth non raggiungibile: avvia prima `npm run emulators`.', {
      cause: causa,
    });
  });
  if (!risposta.ok) throw new Error(`Emulatore Auth: ${await risposta.text()}`);
  return risposta.json();
}

/** Crea un account Google finto, selezionabile nel popup di accesso dell'emulatore. */
async function creaAccount({ chiave, nome, email }: (typeof PERSONE)[number]): Promise<string> {
  const token = JSON.stringify({ sub: chiave, email, email_verified: true, name: nome });
  const esito = await chiamaAuth(
    'identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=demo',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestUri: 'http://localhost',
        postBody: new URLSearchParams({ id_token: token, providerId: 'google.com' }).toString(),
        returnSecureToken: true,
      }),
    },
  );
  if (
    typeof esito === 'object' &&
    esito &&
    'localId' in esito &&
    typeof esito.localId === 'string'
  ) {
    return esito.localId;
  }
  throw new Error("L'emulatore Auth non ha restituito l'identificativo dell'account");
}

// Si riparte da zero: ciò che c'era negli emulatori viene cancellato.
await chiamaAuth(`emulator/v1/projects/${PROGETTO}/accounts`, { method: 'DELETE' });
const uid = { uno: await creaAccount(PERSONE[0]), due: await creaAccount(PERSONE[1]) };

const ambiente = await initializeTestEnvironment({
  projectId: PROGETTO,
  firestore: { ...FIRESTORE, rules: readFileSync('firestore.rules', 'utf8') },
});
try {
  await ambiente.clearFirestore();

  // La famiglia non si può creare dal client: serve scavalcare le regole.
  await ambiente.withSecurityRulesDisabled(async (contesto) => {
    await setDoc(doc(contesto.firestore(), 'famiglie/esempio'), {
      nome: NOME_FAMIGLIA,
      membri: [uid.uno, uid.due],
    });
  });

  // Tutto il resto passa dalle regole, come se lo scrivesse un membro.
  // La libreria di test dichiara il vecchio tipo `compat`, ma l'istanza funziona con l'SDK modulare.
  const db = ambiente.authenticatedContext(uid.uno).firestore() as unknown as Firestore;

  // Id fissi per le categorie, quindi non `creaCategoria`.
  for (const { id, ...categoria } of CATEGORIE_INIZIALI) {
    await setDoc(doc(db, 'famiglie/esempio/categorie', id), categoria);
  }

  const { spese, pareggi } = datiDiEsempio(uid, dataDiCalendario());
  for (const spesa of spese) await creaSpesa(db, 'esempio', uid.uno, spesa).conferma;
  for (const pareggio of pareggi) await creaPareggio(db, 'esempio', pareggio).conferma;

  console.log(
    `Caricati ${CATEGORIE_INIZIALI.length} categorie, ${spese.length} spese e ${pareggi.length} pareggi.`,
  );
  console.log(`Accedi con: ${PERSONE.map((persona) => persona.email).join(' oppure ')}`);
} finally {
  await ambiente.cleanup();
}
