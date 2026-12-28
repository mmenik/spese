import type { FirebaseOptions } from 'firebase/app';
import { z } from 'zod';

const valore = z.string().trim().min(1);

const variabiliReali = z.object({
  VITE_FIREBASE_API_KEY: valore,
  VITE_FIREBASE_AUTH_DOMAIN: valore,
  VITE_FIREBASE_PROJECT_ID: valore,
  VITE_FIREBASE_APP_ID: valore,
  VITE_FIREBASE_MESSAGING_SENDER_ID: valore,
});

export interface Configurazione {
  opzioni: FirebaseOptions;
  usaEmulatori: boolean;
}

/**
 * Ricava la configurazione dalle variabili d'ambiente di Vite.
 * Il progetto reale si usa solo con `VITE_USE_EMULATORS=false` esplicito:
 * in ogni altro caso si va sugli emulatori, con il progetto `demo-spese`.
 */
export function leggiConfigurazione(variabili: Record<string, unknown>): Configurazione {
  if (variabili.VITE_USE_EMULATORS !== 'false') {
    return {
      usaEmulatori: true,
      opzioni: { apiKey: 'demo', authDomain: 'localhost', projectId: 'demo-spese' },
    };
  }

  const esito = variabiliReali.safeParse(variabili);
  if (!esito.success) {
    const mancanti = esito.error.issues.map((problema) => problema.path.join('.'));
    throw new Error(`Configurazione Firebase incompleta: ${mancanti.join(', ')}`);
  }
  return {
    usaEmulatori: false,
    opzioni: {
      apiKey: esito.data.VITE_FIREBASE_API_KEY,
      authDomain: esito.data.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: esito.data.VITE_FIREBASE_PROJECT_ID,
      appId: esito.data.VITE_FIREBASE_APP_ID,
      messagingSenderId: esito.data.VITE_FIREBASE_MESSAGING_SENDER_ID,
    },
  };
}
