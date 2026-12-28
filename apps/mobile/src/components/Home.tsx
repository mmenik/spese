import { IonButton, IonSpinner, IonText } from '@ionic/react';
import type { Utente } from '@spese/firebase';
import { disconnetti } from '../accesso';
import { auth } from '../firebase';
import { useFamiglia } from '../hooks/useFamiglia';

export function Home({ utente }: { utente: Utente }) {
  const { famiglia, errore } = useFamiglia(utente.uid);

  return (
    <>
      <p>Accesso effettuato come {utente.nome ?? utente.email ?? utente.uid}.</p>

      {errore && (
        <p role="alert">
          <IonText color="danger">Impossibile leggere i dati: {errore.message}</IonText>
        </p>
      )}
      {!errore && famiglia === undefined && <IonSpinner aria-label="Caricamento" />}
      {famiglia === null && (
        <p>
          Questo account non fa parte di nessuna famiglia. Va aggiunto dalla console Firebase con
          questo identificativo: <code>{utente.uid}</code>
        </p>
      )}
      {famiglia && <p>Famiglia: {famiglia.nome}</p>}

      <IonButton expand="block" fill="outline" onClick={() => void disconnetti(auth)}>
        Esci
      </IonButton>
    </>
  );
}
