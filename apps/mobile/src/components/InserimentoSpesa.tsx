import { IonSpinner, IonText, IonToast } from '@ionic/react';
import { creaSpesa } from '@spese/firebase';
import { formattaImporto, moduloSpesaVuoto, type DatiSpesa, type Famiglia } from '@spese/shared';
import { useState } from 'react';
import { db } from '../firebase';
import { useCategorie } from '../hooks/useCategorie';
import { ModuloSpesa } from './ModuloSpesa';
import { SpeseDaSincronizzare } from './SpeseDaSincronizzare';

interface Proprieta {
  uid: string;
  email: string;
  famiglia: Famiglia;
}

export function InserimentoSpesa({ uid, email, famiglia }: Proprieta) {
  const { categorie, errore } = useCategorie(famiglia.id);
  // Cambiare chiave svuota il modulo dopo il salvataggio.
  const [numero, setNumero] = useState(0);
  const [salvata, setSalvata] = useState<string | null>(null);
  const [rifiuto, setRifiuto] = useState<string | null>(null);

  function salva(dati: DatiSpesa) {
    const riepilogo = `${dati.descrizione}, ${formattaImporto(dati.importoCent)}`;
    setRifiuto(null);
    // Offline la conferma resta in sospeso: non si attende, si gestisce solo il rifiuto.
    creaSpesa(db, famiglia.id, uid, dati).conferma.catch((causa: unknown) => {
      const motivo = causa instanceof Error ? causa.message : String(causa);
      setSalvata(null);
      setRifiuto(`La spesa «${riepilogo}» non è stata salvata: ${motivo}`);
    });
    setSalvata(`Spesa salvata: ${riepilogo}`);
    setNumero((n) => n + 1);
  }

  if (errore) {
    return (
      <p role="alert">
        <IonText color="danger">Impossibile leggere le categorie: {errore.message}</IonText>
      </p>
    );
  }
  if (!categorie) return <IonSpinner aria-label="Caricamento" />;
  const attive = categorie.filter((categoria) => categoria.attiva);
  if (attive.length === 0) return <p>Non ci sono categorie attive: creale dalla web app.</p>;

  return (
    <>
      {rifiuto && (
        <p role="alert">
          <IonText color="danger">{rifiuto}</IonText>
        </p>
      )}
      <ModuloSpesa
        key={numero}
        membri={famiglia.membri}
        categorie={attive}
        iniziali={moduloSpesaVuoto(email)}
        origine="manuale"
        onSalva={salva}
      />
      <SpeseDaSincronizzare famigliaId={famiglia.id} />
      <IonToast
        isOpen={salvata !== null}
        message={salvata ?? ''}
        duration={2500}
        onDidDismiss={() => setSalvata(null)}
      />
    </>
  );
}
