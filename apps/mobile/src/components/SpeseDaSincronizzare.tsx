import { IonItem, IonLabel, IonList, IonListHeader, IonNote, IonText } from '@ionic/react';
import { osservaSpeseDaSincronizzare, type ConStato } from '@spese/firebase';
import { formattaData, formattaImporto, type Spesa } from '@spese/shared';
import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { useCategorie } from '../hooks/useCategorie';
import { IconaCategoria } from './IconaCategoria';

/** Il componente va rimontato (`key={famigliaId}`) se cambia la famiglia. */
export function SpeseDaSincronizzare({ famigliaId }: { famigliaId: string }) {
  const { categorie } = useCategorie(famigliaId);
  const [spese, setSpese] = useState<ConStato<Spesa>[]>([]);
  const [errore, setErrore] = useState<Error | null>(null);
  useEffect(
    () => osservaSpeseDaSincronizzare(db, famigliaId, { onDati: setSpese, onErrore: setErrore }),
    [famigliaId],
  );

  if (errore) {
    return (
      <p role="alert">
        <IonText color="danger">
          Impossibile controllare le spese da sincronizzare: {errore.message}
        </IonText>
      </p>
    );
  }
  if (spese.length === 0) return null;

  return (
    <IonList>
      <IonListHeader>
        <IonLabel>Da sincronizzare ({spese.length})</IonLabel>
      </IonListHeader>
      {spese.map((spesa) => (
        <IonItem key={spesa.id}>
          <IconaCategoria categoria={categorie?.find(({ id }) => id === spesa.categoriaId)} />
          <IonLabel>
            {spesa.descrizione}
            <p>{formattaData(spesa.data)}</p>
          </IonLabel>
          <IonNote slot="end">{formattaImporto(spesa.importoCent)}</IonNote>
        </IonItem>
      ))}
    </IonList>
  );
}
