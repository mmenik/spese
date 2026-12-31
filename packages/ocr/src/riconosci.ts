import { createWorker, OEM } from 'tesseract.js';
import { preparaImmagine } from './immagine';

/**
 * Indirizzi dei file di Tesseract inclusi nell'app. Vanno sempre indicati: i valori
 * predefiniti della libreria scaricano da una CDN e offline non funzionerebbero.
 */
export interface FileOcr {
  /** `worker.min.js` di `tesseract.js`. */
  workerPath: string;
  /** Cartella con i file `tesseract-core-*-lstm.wasm.js`. */
  corePath: string;
  /** Cartella con `ita.traineddata`, non compresso. */
  langPath: string;
}

/**
 * Riconosce il testo di un documento fotografato, sul dispositivo.
 * L'immagine resta in memoria: non viene salvata né inviata.
 * `onAvanzamento` riceve la frazione (0-1) del riconoscimento.
 */
export async function riconosciTesto(
  immagine: Blob,
  file: FileOcr,
  onAvanzamento?: (frazione: number) => void,
): Promise<string> {
  const tela = await preparaImmagine(immagine);

  // Se non riesce a caricare la lingua, `createWorker` non si risolve mai:
  // l'errore arriva solo a `errorHandler`.
  let fallisci: (errore: Error) => void;
  const guasto = new Promise<never>((_, rifiuta) => (fallisci = rifiuta));
  const worker = await Promise.race([
    createWorker('ita', OEM.LSTM_ONLY, {
      ...file,
      workerBlobURL: false,
      gzip: false,
      // Il file è già nell'app: inutile copiarlo anche in IndexedDB.
      cacheMethod: 'none',
      logger: ({ status, progress }) => {
        if (status === 'recognizing text') onAvanzamento?.(progress);
      },
      errorHandler: (errore: unknown) => fallisci(new Error(String(errore))),
    }),
    guasto,
  ]);
  try {
    // `rotateAuto` raddrizza i documenti fotografati leggermente storti.
    const { data } = await Promise.race([worker.recognize(tela, { rotateAuto: true }), guasto]);
    return data.text;
  } finally {
    await worker.terminate();
  }
}
