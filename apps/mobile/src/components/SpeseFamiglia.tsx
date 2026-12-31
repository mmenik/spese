import { IonSpinner, IonText } from '@ionic/react';
import { nomeMembro } from '@spese/shared';
import { useFamiglie } from '../hooks/useFamiglie';
import { InserimentoSpesa } from './InserimentoSpesa';
import { UltimiMovimenti } from './UltimiMovimenti';

/** Le famiglie si creano e si modificano solo dalla web app. */
export function SpeseFamiglia({ uid, email }: { uid: string; email: string }) {
  const { famiglie, errore } = useFamiglie(email);

  if (errore) {
    return (
      <p role="alert">
        <IonText color="danger">Impossibile leggere i dati: {errore.message}</IonText>
      </p>
    );
  }
  if (!famiglie) return <IonSpinner aria-label="Caricamento" />;

  const [famiglia, ...altre] = famiglie;
  if (!famiglia) {
    return (
      <p>
        {email} non fa parte di nessuna famiglia: creala dalla web app, oppure chiedi all&apos;altra
        persona di aggiungere questo indirizzo.
      </p>
    );
  }
  // Sceglierne una a caso potrebbe far finire le spese in quella sbagliata.
  if (altre.length > 0) {
    return (
      <p role="alert">
        <IonText color="danger">
          {email} risulta in più famiglie: dalla web app elimina quelle che non servono.
        </IonText>
      </p>
    );
  }

  return (
    <>
      <p>Ciao {nomeMembro(famiglia, email)}.</p>
      <p>
        Famiglia: {famiglia.nome} (
        {famiglia.membri.map((membro) => nomeMembro(famiglia, membro)).join(', ')}).
      </p>
      <InserimentoSpesa key={famiglia.id} uid={uid} email={email} famiglia={famiglia} />
      <UltimiMovimenti key={`movimenti-${famiglia.id}`} email={email} famiglia={famiglia} />
    </>
  );
}
