import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import type { Configurazione } from './configurazione';

export interface ServiziFirebase {
  auth: Auth;
  db: Firestore;
}

/** Da chiamare una sola volta, all'avvio dell'app. */
export function inizializzaFirebase({ opzioni, usaEmulatori }: Configurazione): ServiziFirebase {
  const app = initializeApp(opzioni);

  // `initializeAuth` e non `getAuth`: quest'ultimo carica anche il gestore dei popup,
  // che nella WebView di Android non serve. Chi usa il popup lo passa al login.
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  });

  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });

  if (usaEmulatori) {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, 'localhost', 8080);
  }
  return { auth, db };
}
