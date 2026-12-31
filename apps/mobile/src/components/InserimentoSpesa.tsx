import { IonButton, IonProgressBar, IonSpinner, IonText, IonToast } from '@ionic/react';
import { creaSpesa } from '@spese/firebase';
import { formattaImporto, moduloSpesaVuoto, type DatiSpesa, type Famiglia } from '@spese/shared';
import { useState } from 'react';
import { db } from '../firebase';
import { useCategorie } from '../hooks/useCategorie';
import { useScansione } from '../hooks/useScansione';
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
  const { stato: scansione, avvia, annulla } = useScansione(email);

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
    annulla();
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
      {(scansione.fase === 'ferma' || scansione.fase === 'scelta') && (
        <>
          {scansione.fase === 'ferma' && scansione.errore && (
            <p role="alert">
              <IonText color="danger">{scansione.errore}</IonText>
            </p>
          )}
          <IonButton
            expand="block"
            disabled={scansione.fase === 'scelta'}
            onClick={() => void avvia('fotocamera')}
          >
            Fotografa un documento
          </IonButton>
          <IonButton
            expand="block"
            fill="outline"
            disabled={scansione.fase === 'scelta'}
            onClick={() => void avvia('galleria')}
          >
            Scegli dalla galleria
          </IonButton>
          <p>Oppure inserisci la spesa a mano.</p>
          <ModuloSpesa
            key={numero}
            membri={famiglia.membri}
            categorie={attive}
            iniziali={moduloSpesaVuoto(email)}
            origine="manuale"
            onSalva={salva}
          />
        </>
      )}
      {scansione.fase === 'lettura' && (
        <>
          <p role="status">Lettura del documento in corso…</p>
          <IonProgressBar value={scansione.avanzamento} />
          <IonButton expand="block" fill="outline" onClick={annulla}>
            Annulla
          </IonButton>
        </>
      )}
      {scansione.fase === 'convalida' && (
        <>
          <p>Controlla i dati letti, completa quelli mancanti e salva.</p>
          <img
            src={scansione.foto}
            alt="Documento fotografato"
            style={{ display: 'block', maxWidth: '100%', maxHeight: '40vh', margin: '0 auto' }}
          />
          <ModuloSpesa
            key={scansione.foto}
            membri={famiglia.membri}
            categorie={attive}
            iniziali={scansione.valori}
            avvisi={scansione.avvisi}
            origine="scansione"
            onSalva={salva}
          />
          <IonButton expand="block" fill="outline" onClick={annulla}>
            Annulla
          </IonButton>
        </>
      )}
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
