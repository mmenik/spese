import { IonButton, IonNote, IonText } from '@ionic/react';
import { messaggioErroreAccesso } from '@spese/firebase';
import { useState } from 'react';
import { accedi } from '../accesso';
import { auth } from '../firebase';

interface Errore {
  messaggio: string;
  /** Testo originale: serve a capire gli errori di configurazione, visibili solo sul telefono. */
  dettaglio: string | null;
}

export function Accesso() {
  const [errore, setErrore] = useState<Errore | null>(null);
  const [inCorso, setInCorso] = useState(false);

  function avvia() {
    setErrore(null);
    setInCorso(true);
    accedi(auth)
      .catch((causa: unknown) => {
        const messaggio = messaggioErroreAccesso(causa);
        if (messaggio) {
          setErrore({ messaggio, dettaglio: causa instanceof Error ? causa.message : null });
        }
      })
      .finally(() => setInCorso(false));
  }

  return (
    <>
      <p>Accedi per inserire le spese condivise.</p>
      {errore && (
        <p role="alert">
          <IonText color="danger">{errore.messaggio}</IonText>
          {errore.dettaglio && (
            <>
              <br />
              <IonNote>{errore.dettaglio}</IonNote>
            </>
          )}
        </p>
      )}
      <IonButton expand="block" disabled={inCorso} onClick={avvia}>
        Accedi con Google
      </IonButton>
    </>
  );
}
