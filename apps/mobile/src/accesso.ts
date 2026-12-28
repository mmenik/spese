import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { Capacitor } from '@capacitor/core';
import { accediConIdTokenGoogle, accediConPopupGoogle, esci } from '@spese/firebase';
import type { Auth } from 'firebase/auth';

/** Su Android usa il login nativo; nel browser, per lo sviluppo, il popup. */
export async function accedi(auth: Auth): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    await accediConPopupGoogle(auth);
    return;
  }
  const { credential } = await FirebaseAuthentication.signInWithGoogle();
  if (!credential?.idToken) {
    throw new Error('Google non ha restituito il token di accesso.');
  }
  await accediConIdTokenGoogle(auth, credential.idToken);
}

export async function disconnetti(auth: Auth): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    // Azzera anche l'account scelto nel Credential Manager di Android.
    await FirebaseAuthentication.signOut();
  }
  await esci(auth);
}
