import {
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';

export interface Utente {
  uid: string;
  nome: string | null;
  /** In minuscolo, come tra i membri di una famiglia. */
  email: string | null;
}

/** Chiama `onUtente` appena lo stato di accesso è noto e poi a ogni cambio. */
export function osservaUtente(auth: Auth, onUtente: (utente: Utente | null) => void): () => void {
  return onAuthStateChanged(auth, (utente) => {
    onUtente(
      utente && {
        uid: utente.uid,
        nome: utente.displayName,
        email: utente.email?.toLowerCase() ?? null,
      },
    );
  });
}

/**
 * Login Google con popup, solo per il browser: nella WebView di Android non è affidabile.
 * Va chiamata direttamente dal clic, altrimenti il browser blocca il popup.
 */
export async function accediConPopupGoogle(auth: Auth): Promise<void> {
  const fornitore = new GoogleAuthProvider();
  // Fa scegliere l'account anche quando il browser ne ha già uno attivo.
  fornitore.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, fornitore, browserPopupRedirectResolver);
}

/** Completa il login fatto con l'SDK nativo, così anche Firestore risulta autenticato. */
export async function accediConIdTokenGoogle(auth: Auth, idToken: string): Promise<void> {
  await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
}

export function esci(auth: Auth): Promise<void> {
  return signOut(auth);
}

/** Messaggio da mostrare per un accesso fallito; `null` se l'utente ha solo annullato. */
export function messaggioErroreAccesso(errore: unknown): string | null {
  const codice =
    typeof errore === 'object' && errore !== null && 'code' in errore ? errore.code : undefined;
  switch (codice) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
    case 'SIGN_IN_CANCELED': // login nativo su Android
      return null;
    case 'CREDENTIAL_NOT_AVAILABLE':
      return 'Google non ha fornito l’accesso: controlla che sul telefono ci sia un account Google.';
    case 'auth/popup-blocked':
      return 'Il browser ha bloccato la finestra di accesso: consenti i popup e riprova.';
    case 'auth/network-request-failed':
      return 'Rete non disponibile: per il primo accesso serve la connessione.';
    case 'auth/unauthorized-domain':
      return 'Questo indirizzo non è tra i domini autorizzati del progetto Firebase.';
    default:
      return typeof codice === 'string'
        ? `Accesso non riuscito (${codice}).`
        : 'Accesso non riuscito.';
  }
}
