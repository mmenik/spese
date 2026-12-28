import { IonContent, IonHeader, IonPage, IonSpinner, IonTitle, IonToolbar } from '@ionic/react';
import { useUtente } from '../hooks/useUtente';
import { Accesso } from './Accesso';
import { Home } from './Home';

export function PaginaPrincipale() {
  const utente = useUtente();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Spese</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {utente === undefined && <IonSpinner aria-label="Caricamento" />}
        {utente === null && <Accesso />}
        {utente && <Home key={utente.uid} utente={utente} />}
      </IonContent>
    </IonPage>
  );
}
