import {
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonText,
} from '@ionic/react';
import {
  componiSpesa,
  iconaCategoria,
  mascheraData,
  type Categoria,
  type DatiSpesa,
  type ErroriModuloSpesa,
  type Origine,
  type ValoriModuloSpesa,
} from '@spese/shared';
import type { AvvisiModuloSpesa } from '@spese/ocr';
import { useState, type FormEvent } from 'react';

interface Proprieta {
  membri: readonly [string, string];
  categorie: readonly Categoria[];
  /**
   * Vuoto per l'inserimento manuale, precompilato per la convalida di una scansione.
   * `pagatoDa` è sempre chi sta usando l'app: l'app mobile è personale e non lo fa cambiare.
   */
  iniziali: ValoriModuloSpesa;
  origine: Origine;
  /** Campi da far guardare con attenzione; l'avviso sparisce quando l'utente li modifica. */
  avvisi?: AvvisiModuloSpesa;
  onSalva: (dati: DatiSpesa) => void;
}

function Avviso({ testo }: { testo: string | undefined }) {
  if (!testo) return null;
  return (
    <IonNote>
      <p className="ion-padding-start">{testo}</p>
    </IonNote>
  );
}

function Errore({ testo }: { testo: string | undefined }) {
  if (!testo) return null;
  return (
    <IonText color="danger">
      <p role="alert" className="ion-padding-start">
        {testo}
      </p>
    </IonText>
  );
}

export function ModuloSpesa(proprieta: Proprieta) {
  const { membri, categorie, iniziali, origine, onSalva } = proprieta;
  const [valori, setValori] = useState(iniziali);
  const [avvisi, setAvvisi] = useState(proprieta.avvisi ?? {});
  const [errori, setErrori] = useState<ErroriModuloSpesa>({});

  function imposta<K extends keyof ValoriModuloSpesa>(campo: K, valore: ValoriModuloSpesa[K]) {
    setValori((precedenti) => ({ ...precedenti, [campo]: valore }));
    setErrori((precedenti) => ({ ...precedenti, [campo]: undefined }));
    // Ionic segnala un input anche quando il valore non cambia.
    if (valore !== valori[campo]) {
      setAvvisi((precedenti) => ({ ...precedenti, [campo]: undefined }));
    }
  }

  const evidenzia = (campo: keyof ValoriModuloSpesa) => (avvisi[campo] ? 'warning' : undefined);

  function invia(evento: FormEvent) {
    evento.preventDefault();
    const esito = componiSpesa(valori, membri, origine);
    if (esito.valido) onSalva(esito.dati);
    else setErrori(esito.errori);
  }

  return (
    <form onSubmit={invia} noValidate>
      <IonList>
        <IonItem color={evidenzia('importo')}>
          <IonInput
            label="Importo (€)"
            labelPlacement="stacked"
            inputmode="decimal"
            placeholder="0,00"
            value={valori.importo}
            onIonInput={(e) => imposta('importo', e.detail.value ?? '')}
          />
        </IonItem>
        <Avviso testo={avvisi.importo} />
        <Errore testo={errori.importo} />
        <IonItem color={evidenzia('data')}>
          <IonInput
            label="Data"
            labelPlacement="stacked"
            inputmode="numeric"
            placeholder="gg/mm/aaaa"
            value={valori.data}
            onIonInput={(e) => imposta('data', mascheraData(e.detail.value ?? ''))}
          />
        </IonItem>
        <Avviso testo={avvisi.data} />
        <Errore testo={errori.data} />
        <IonItem color={evidenzia('descrizione')}>
          <IonInput
            label="Descrizione"
            labelPlacement="stacked"
            autocapitalize="sentences"
            value={valori.descrizione}
            onIonInput={(e) => imposta('descrizione', e.detail.value ?? '')}
          />
        </IonItem>
        <Avviso testo={avvisi.descrizione} />
        <Errore testo={errori.descrizione} />
        <IonItem>
          <IonSelect
            label="Categoria"
            labelPlacement="stacked"
            placeholder="Scegli"
            cancelText="Annulla"
            value={valori.categoriaId}
            onIonChange={(e) => imposta('categoriaId', String(e.detail.value ?? ''))}
          >
            {categorie.map((categoria) => (
              <IonSelectOption key={categoria.id} value={categoria.id}>
                {iconaCategoria(categoria)} {categoria.nome}
              </IonSelectOption>
            ))}
          </IonSelect>
        </IonItem>
        <Errore testo={errori.categoriaId} />

        <IonItem lines="none">
          <IonLabel>Pagata con</IonLabel>
        </IonItem>
        <IonSegment
          value={valori.fonte}
          onIonChange={(e) => {
            const fonte = e.detail.value;
            if (fonte === 'contoComune' || fonte === 'personale') imposta('fonte', fonte);
          }}
        >
          <IonSegmentButton value="contoComune">Conto comune</IonSegmentButton>
          <IonSegmentButton value="personale">Soldi personali</IonSegmentButton>
        </IonSegment>
        <Errore testo={errori.fonte} />

        {valori.fonte === 'personale' && (
          <>
            <IonItem>
              <IonInput
                label="Quota dell'altra persona (€)"
                labelPlacement="stacked"
                inputmode="decimal"
                placeholder="Metà"
                value={valori.quotaAltro}
                onIonInput={(e) => imposta('quotaAltro', e.detail.value ?? '')}
              />
            </IonItem>
            <Errore testo={errori.quotaAltro} />
          </>
        )}

        {origine === 'scansione' && (
          <>
            <IonItem color={evidenzia('fornitore')}>
              <IonInput
                label="Fornitore (facoltativo)"
                labelPlacement="stacked"
                autocapitalize="words"
                value={valori.fornitore}
                onIonInput={(e) => imposta('fornitore', e.detail.value ?? '')}
              />
            </IonItem>
            <Avviso testo={avvisi.fornitore} />
            <Errore testo={errori.fornitore} />
            <IonItem color={evidenzia('partitaIva')}>
              <IonInput
                label="Partita IVA (facoltativa)"
                labelPlacement="stacked"
                inputmode="numeric"
                value={valori.partitaIva}
                onIonInput={(e) => imposta('partitaIva', e.detail.value ?? '')}
              />
            </IonItem>
            <Avviso testo={avvisi.partitaIva} />
            <Errore testo={errori.partitaIva} />
            <IonItem color={evidenzia('iva')}>
              <IonInput
                label="Di cui IVA (€, facoltativa)"
                labelPlacement="stacked"
                inputmode="decimal"
                value={valori.iva}
                onIonInput={(e) => imposta('iva', e.detail.value ?? '')}
              />
            </IonItem>
            <Avviso testo={avvisi.iva} />
            <Errore testo={errori.iva} />
          </>
        )}
      </IonList>

      {Object.values(errori).some(Boolean) && (
        <IonNote color="danger">Controlla i campi segnalati.</IonNote>
      )}
      <IonButton type="submit" expand="block">
        Salva spesa
      </IonButton>
    </form>
  );
}
