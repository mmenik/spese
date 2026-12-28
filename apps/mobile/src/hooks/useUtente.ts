import { osservaUtente, type Utente } from '@spese/firebase';
import { useEffect, useState } from 'react';
import { auth } from '../firebase';

/** `undefined` finché non si sa se c'è un accesso attivo. */
export function useUtente(): Utente | null | undefined {
  const [utente, setUtente] = useState<Utente | null>();
  useEffect(() => osservaUtente(auth, setUtente), []);
  return utente;
}
