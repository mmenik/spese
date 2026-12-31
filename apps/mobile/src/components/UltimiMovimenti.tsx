import {
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSpinner,
  IonText,
} from '@ionic/react';
import { osservaSpese, type Istantanea } from '@spese/firebase';
import {
  formattaData,
  formattaImporto,
  nomeMembro,
  ultimaSettimana,
  type Famiglia,
  type Spesa,
} from '@spese/shared';
import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { useCategorie } from '../hooks/useCategorie';
import { useOggi } from '../hooks/useOggi';
import { IconaCategoria } from './IconaCategoria';

interface Proprieta {
  email: string;
  famiglia: Famiglia;
}

/**
 * Spese di entrambi i membri negli ultimi 7 giorni, in sola lettura: si modificano dalla web app.
 * Il componente va rimontato (`key={famigliaId}`) se cambia la famiglia.
 */
export function UltimiMovimenti({ email, famiglia }: Proprieta) {
  const famigliaId = famiglia.id;
  const oggi = useOggi();
  const { categorie } = useCategorie(famigliaId);
  const [spese, setSpese] = useState<Istantanea<Spesa> | null>(null);
  const [errore, setErrore] = useState<Error | null>(null);
  useEffect(
    () =>
      osservaSpese(db, famigliaId, ultimaSettimana(oggi), {
        onDati: (dati) => {
          setSpese(dati);
          setErrore(null);
        },
        onErrore: setErrore,
      }),
    [famigliaId, oggi],
  );

  if (errore) {
    return (
      <p role="alert">
        <IonText color="danger">Impossibile leggere gli ultimi movimenti: {errore.message}</IonText>
      </p>
    );
  }
  if (!spese) return <IonSpinner aria-label="Caricamento degli ultimi movimenti" />;

  const { elementi, dallaCache } = spese;
  return (
    <IonList>
      <IonListHeader>
        <IonLabel>Ultimi 7 giorni</IonLabel>
      </IonListHeader>
      {dallaCache && (
        <IonItem lines="none">
          <IonNote>Dati salvati sul dispositivo: potrebbero non essere aggiornati.</IonNote>
        </IonItem>
      )}
      {elementi.length === 0 && (
        <IonItem lines="none">
          <IonLabel>Nessuna spesa.</IonLabel>
        </IonItem>
      )}
      {elementi.map((spesa) => {
        const categoria = categorie?.find(({ id }) => id === spesa.categoriaId);
        const fonte = spesa.fonte === 'contoComune' ? 'conto comune' : 'soldi personali';
        return (
          <IonItem key={spesa.id}>
            <IconaCategoria categoria={categoria} />
            <IonLabel className="ion-text-wrap">
              {spesa.descrizione}
              <p>{[formattaData(spesa.data), categoria?.nome].filter(Boolean).join(' · ')}</p>
              <p>
                Pagato da {spesa.pagatoDa === email ? 'te' : nomeMembro(famiglia, spesa.pagatoDa)},{' '}
                {fonte}
              </p>
              {spesa.daSincronizzare && <p>Da sincronizzare</p>}
            </IonLabel>
            <IonNote slot="end">{formattaImporto(spesa.importoCent)}</IonNote>
          </IonItem>
        );
      })}
    </IonList>
  );
}
