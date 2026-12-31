import { IonButton, IonText } from '@ionic/react';
import type { Utente } from '@spese/firebase';
import { disconnetti } from '../accesso';
import { auth } from '../firebase';
import { SpeseFamiglia } from './SpeseFamiglia';

export function Home({ utente }: { utente: Utente }) {
  return (
    <>
      {utente.email ? (
        <SpeseFamiglia uid={utente.uid} email={utente.email} />
      ) : (
        <p role="alert">
          <IonText color="danger">
            Questo account non ha un&apos;email: serve per far parte di una famiglia.
          </IonText>
        </p>
      )}

      <IonButton expand="block" fill="outline" onClick={() => void disconnetti(auth)}>
        Esci
      </IonButton>
    </>
  );
}
